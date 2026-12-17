"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireStaff } from "@/lib/auth";
import { admin } from "@/lib/supabase/admin";
import { resolveOperator } from "@/lib/pin";
import { log } from "@/lib/audit";
import { MAX_MONTHS } from "@/lib/config";

const opt = z.string().optional();
const loanSchema = z.object({
  borrower_name: z.string().min(3), id_number: z.string().min(4), phone: z.string().min(8),
  email: z.string().email().or(z.literal("")), address: z.string().min(3), profession: opt,
  relative_name: opt, relative_relation: opt, relative_phone: opt,
  start_date: z.string().min(8), months: z.coerce.number().int().min(1).max(MAX_MONTHS),
});

export async function addComputer(fd: FormData) {
  const { profile } = await requireStaff();
  const ram = Number(fd.get("ram_gb"));
  const { error } = await admin().from("computers").insert({
    tag: String(fd.get("tag")).trim(), model: String(fd.get("model")).trim(), serial: String(fd.get("serial") || ""),
    cpu: String(fd.get("cpu") || ""), ram_gb: ram > 0 ? ram : null, storage: String(fd.get("storage") || ""),
    accessories: String(fd.get("accessories") || "Chargeur"), defects: String(fd.get("defects") || ""),
  });
  if (error) redirect("/admin/parc?e=tag");
  await log(profile.full_name, "ordinateur_ajoute", String(fd.get("tag")));
  revalidatePath("/admin/parc");
}

export async function setStatus(fd: FormData) {
  const { profile } = await requireStaff();
  const id = String(fd.get("id")); const status = String(fd.get("status"));
  const db = admin();
  const { data: c } = await db.from("computers").select("status,tag").eq("id", id).single();
  if (!c || c.status === "emprunte" || status === "emprunte") return; // les prêts passent par le guichet et les retours
  await db.from("computers").update({ status }).eq("id", id);
  await log(profile.full_name, "statut_modifie", c.tag, { status });
  revalidatePath("/admin", "layout");
}

export async function createLoan(fd: FormData) {
  const { profile } = await requireStaff();
  const cid = String(fd.get("computer_id")); const rid = String(fd.get("request_id") || "");
  function back(e: string): never { redirect(`/admin/guichet?computer=${cid}${rid ? `&request=${rid}` : ""}&e=${e}`); }

  let operator = "";
  try { operator = await resolveOperator(profile, fd); } catch { back("pin"); }
  const p = loanSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) back("champs");

  const db = admin();
  const { data: c } = await db.from("computers").select("status,tag").eq("id", cid).single();
  if (!c || c.status !== "disponible") back("indispo");

  const d = p.data;
  const due = new Date(d.start_date); due.setMonth(due.getMonth() + d.months);
  const ref = `EMP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const { data: loan, error } = await db.from("loans").insert({
    ref, computer_id: cid, request_id: rid || null, operator,
    borrower_name: d.borrower_name, id_number: d.id_number, phone: d.phone, email: d.email, address: d.address,
    profession: d.profession, relative_name: d.relative_name, relative_relation: d.relative_relation, relative_phone: d.relative_phone,
    start_date: d.start_date, due_date: due.toISOString().slice(0, 10),
  }).select("id").single();
  if (error || !loan) back("erreur");

  await db.from("computers").update({ status: "emprunte" }).eq("id", cid);
  if (rid) await db.from("requests").update({ status: "honoree" }).eq("id", rid);
  await log(operator, "emprunt_cree", ref, { ordinateur: c.tag });
  revalidatePath("/admin", "layout");
  redirect(`/admin/contrats/${loan.id}`);
}

export async function uploadSignature(fd: FormData): Promise<{ error: string } | { ok: true }> {
  const { profile } = await requireStaff();
  const id = String(fd.get("loan_id")); const sig = fd.get("signature"); const scan = fd.get("scan");
  if (!(sig instanceof File) || sig.size === 0 || !sig.type.startsWith("image/")) return { error: "Ajoutez le scan de la signature (image)." };
  const db = admin();
  const ext = (f: File) => (f.type === "application/pdf" ? "pdf" : "jpg");

  const sp = `loans/${id}/signature.${ext(sig)}`;
  const up = await db.storage.from("contracts").upload(sp, sig, { upsert: true, contentType: sig.type });
  if (up.error) return { error: "Échec du téléversement de la signature." };

  let scp: string | null = null;
  if (scan instanceof File && scan.size > 0) {
    scp = `loans/${id}/scan.${ext(scan)}`;
    const r = await db.storage.from("contracts").upload(scp, scan, { upsert: true, contentType: scan.type });
    if (r.error) return { error: "Échec du téléversement du contrat scanné." };
  }
  await db.from("loans").update({ signature_path: sp, scan_path: scp, finalized: true }).eq("id", id);
  await log(profile.full_name, "contrat_signe", id);
  revalidatePath(`/admin/contrats/${id}`);
  return { ok: true };
}

export async function returnLoan(fd: FormData) {
  const { profile } = await requireStaff();
  let operator = "";
  try { operator = await resolveOperator(profile, fd); } catch { redirect("/admin/emprunts?e=pin"); }
  const id = String(fd.get("loan_id")); const notes = String(fd.get("notes") || "");
  const broken = fd.get("broken") === "on";
  const db = admin();
  const { data: loan } = await db.from("loans").select("computer_id,ref").eq("id", id).single();
  if (!loan) redirect("/admin/emprunts");
  await db.from("loans").update({ returned_at: new Date().toISOString(), return_notes: notes }).eq("id", id);
  const upd: Record<string, string> = { status: broken ? "defaillant" : "disponible" };
  if (notes) upd.defects = notes;
  await db.from("computers").update(upd).eq("id", loan.computer_id);
  await log(operator, "retour_enregistre", loan.ref, { defaillant: broken });
  revalidatePath("/admin", "layout");
  redirect("/admin/emprunts");
}

export async function logout() {
  const { supabaseServer } = await import("@/lib/supabase/server");
  await (await supabaseServer()).auth.signOut();
  redirect("/login");
}
