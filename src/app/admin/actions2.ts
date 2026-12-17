"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin, requireStaff } from "@/lib/auth";
import { admin } from "@/lib/supabase/admin";
import { resolveOperator, hashPin } from "@/lib/pin";
import { log } from "@/lib/audit";
import { sendMail } from "@/lib/mail";
import { fmtDateTime } from "@/lib/format";
import { getSettings, SETTING_DEFAULTS } from "@/lib/settings";
import { RESERVATION_HOURS } from "@/lib/config";

export async function promoteRequest(fd: FormData) {
  const { profile } = await requireStaff();
  const db = admin();
  const id = String(fd.get("id"));
  const { data: slots } = await db.rpc("available_slots");
  if (!slots) redirect("/admin/demandes?e=aucun");
  const { data: r } = await db.from("requests").select("*").eq("id", id).single();
  if (!r) redirect("/admin/demandes");
  const hours = Number((await getSettings()).reservation_hours) || RESERVATION_HOURS;
  const expires = new Date(Date.now() + hours * 3600e3);
  await db.from("requests").update({ status: "confirmee", expires_at: expires.toISOString() }).eq("id", id);
  await sendMail(r.email, "Un ordinateur est disponible pour vous",
    `<p>Bonjour ${r.full_name},</p><p>Un ordinateur vient de se libérer (demande <b>${r.ref}</b>). Présentez-vous <b>avant le ${fmtDateTime(expires)}</b> avec l'original de votre CIP ou carte biométrique.</p>`);
  await log(profile.full_name, "demande_reservee", r.ref);
  revalidatePath("/admin", "layout");
  redirect("/admin/demandes");
}

export async function cancelRequest(fd: FormData) {
  const { profile } = await requireStaff();
  const id = String(fd.get("id"));
  await admin().from("requests").update({ status: "annulee" }).eq("id", id);
  await log(profile.full_name, "demande_annulee", id);
  revalidatePath("/admin", "layout");
}

export async function extendLoan(fd: FormData) {
  const { profile } = await requireStaff();
  let operator = "";
  try { operator = await resolveOperator(profile, fd); } catch { redirect("/admin/emprunts?e=pin"); }
  const id = String(fd.get("loan_id"));
  const months = Math.min(6, Math.max(1, Number(fd.get("months")) || 1));
  const db = admin();
  const { data: loan } = await db.from("loans").select("ref,due_date,returned_at").eq("id", id).single();
  if (!loan || loan.returned_at) redirect("/admin/emprunts");
  const nd = new Date(loan.due_date); nd.setMonth(nd.getMonth() + months);
  const newDue = nd.toISOString().slice(0, 10);
  const { data: ext } = await db.from("loan_extensions").insert({ loan_id: id, old_due: loan.due_date, new_due: newDue, months, operator }).select("id").single();
  if (!ext) redirect("/admin/emprunts");
  await db.from("loans").update({ due_date: newDue }).eq("id", id);
  await log(operator, "emprunt_prolonge", loan.ref, { months, newDue });
  revalidatePath("/admin", "layout");
  redirect(`/admin/avenants/${ext.id}`);
}

export async function importComputers(fd: FormData) {
  const { profile } = await requireStaff();
  const file = fd.get("file");
  if (!(file instanceof File) || file.size === 0) redirect("/admin/parc?imp=0");
  const text = (await file.text()).replace(/^\uFEFF/, "");
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) redirect("/admin/parc?imp=0");
  const sep = (lines[0].match(/;/g)?.length ?? 0) >= (lines[0].match(/,/g)?.length ?? 0) ? ";" : ",";
  const head = lines[0].split(sep).map((h) => h.trim().toLowerCase());
  const rows = lines.slice(1).map((l) => {
    const cells = l.split(sep); const o: Record<string, string> = {};
    head.forEach((h, i) => (o[h] = (cells[i] ?? "").trim()));
    return o;
  }).filter((o) => o.tag && o.model).map((o) => ({
    tag: o.tag, model: o.model, serial: o.serial || null, cpu: o.cpu || null, ram_gb: parseInt(o.ram_gb) || null,
    storage: o.storage || null, accessories: o.accessories || "Chargeur", defects: o.defects || null,
  }));
  const { data } = await admin().from("computers").upsert(rows, { onConflict: "tag", ignoreDuplicates: true }).select("id");
  await log(profile.full_name, "import_parc", undefined, { lignes: rows.length, ajoutes: data?.length ?? 0 });
  revalidatePath("/admin/parc");
  redirect(`/admin/parc?imp=${data?.length ?? 0}`);
}

export async function saveSettings(fd: FormData) {
  const { profile } = await requireAdmin();
  const rows = (Object.keys(SETTING_DEFAULTS) as (keyof typeof SETTING_DEFAULTS)[]).map((key) => ({ key, value: String(fd.get(key) ?? SETTING_DEFAULTS[key]) }));
  await admin().from("settings").upsert(rows);
  await log(profile.full_name, "parametres_modifies");
  revalidatePath("/admin", "layout");
  redirect("/admin/parametres?ok=1");
}

export async function createAccount(fd: FormData) {
  const { profile } = await requireAdmin();
  const email = String(fd.get("email")).trim(); const password = String(fd.get("password"));
  const role = String(fd.get("role")); const name = String(fd.get("full_name")).trim();
  if (!["admin", "secretaire", "guichet"].includes(role) || password.length < 8 || !name) redirect("/admin/utilisateurs?e=champs");
  const db = admin();
  const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !data.user) redirect("/admin/utilisateurs?e=compte");
  const r = await db.from("profiles").insert({ id: data.user.id, full_name: name, role });
  if (r.error) redirect("/admin/utilisateurs?e=compte");
  await log(profile.full_name, "compte_cree", email, { role });
  revalidatePath("/admin/utilisateurs");
}

export async function toggleProfile(fd: FormData) {
  const { profile } = await requireAdmin();
  const id = String(fd.get("id"));
  if (id === profile.id) return;
  await admin().from("profiles").update({ active: fd.get("active") === "1" }).eq("id", id);
  revalidatePath("/admin/utilisateurs");
}

export async function addStaff(fd: FormData) {
  const { profile } = await requireAdmin();
  const name = String(fd.get("full_name")).trim(); const pin = String(fd.get("pin"));
  if (!name || !/^\d{4,6}$/.test(pin)) redirect("/admin/utilisateurs?e=pin");
  await admin().from("staff").insert({ full_name: name, pin_hash: hashPin(pin) });
  await log(profile.full_name, "employe_ajoute", name);
  revalidatePath("/admin/utilisateurs");
}

export async function toggleStaff(fd: FormData) {
  await requireAdmin();
  await admin().from("staff").update({ active: fd.get("active") === "1" }).eq("id", String(fd.get("id")));
  revalidatePath("/admin/utilisateurs");
}
