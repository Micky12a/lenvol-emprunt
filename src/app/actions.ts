"use server";
import { z } from "zod";
import { admin } from "@/lib/supabase/admin";
import { sendMail } from "@/lib/mail";
import { fmtDateTime } from "@/lib/format";
import { MAX_MONTHS, RESERVATION_HOURS } from "@/lib/config";
import { getSettings } from "@/lib/settings";

const schema = z.object({
  full_name: z.string().min(3), phone: z.string().min(8), email: z.string().email(),
  address: z.string().min(3), profession: z.string().min(2), purpose: z.string().min(3),
  start_date: z.string().min(8), months: z.coerce.number().int().min(1).max(MAX_MONTHS),
  relative_name: z.string().optional(), relative_relation: z.string().optional(), relative_phone: z.string().optional(),
});

export async function submitRequest(fd: FormData): Promise<{ error: string } | { ref: string; ok: boolean; until: string | null }> {
  const p = schema.safeParse(Object.fromEntries(fd));
  const files = fd.getAll("docs").filter((f): f is File => f instanceof File && f.size > 0).slice(0, 3);
  if (!p.success || files.length === 0) return { error: "Vérifiez les champs et ajoutez votre pièce d'identité." };

  const db = admin();
  const { data: slots } = await db.rpc("available_slots");
  const ok = (slots ?? 0) > 0;
  const id = crypto.randomUUID();
  const ref = "ENV-" + Math.random().toString(36).slice(2, 8).toUpperCase();
  const paths: string[] = [];
  for (const f of files) {
    const path = `requests/${id}/${Date.now()}-${f.name.replace(/[^\w.-]/g, "_")}`;
    const { error } = await db.storage.from("documents").upload(path, f, { contentType: f.type });
    if (!error) paths.push(path);
  }
  if (paths.length === 0) return { error: "Le téléversement de la pièce a échoué. Réessayez avec un fichier plus léger." };

  const hours = Number((await getSettings()).reservation_hours) || RESERVATION_HOURS;
  const expires = new Date(Date.now() + hours * 3600e3);
  const { error } = await db.from("requests").insert({
    id, ref, ...p.data, doc_paths: paths,
    status: ok ? "confirmee" : "liste_attente", expires_at: ok ? expires.toISOString() : null,
  });
  if (error) return { error: "Une erreur est survenue. Réessayez dans un instant." };

  const html = ok
    ? `<p>Bonjour ${p.data.full_name},</p><p>Un ordinateur est disponible pour vous (demande <b>${ref}</b>).</p>
       <p>Présentez-vous à L'envol <b>avant le ${fmtDateTime(expires)}</b>, passé ce délai la réservation est annulée.</p>
       <p>À apporter : l'original de votre <b>CIP ou carte biométrique</b>.</p>`
    : `<p>Bonjour ${p.data.full_name},</p><p>Aucun ordinateur n'est disponible pour le moment. Votre demande <b>${ref}</b> est sur liste d'attente, nous vous écrirons dès qu'un ordinateur se libère.</p>`;
  await sendMail(p.data.email, ok ? "Votre ordinateur vous attend" : "Votre demande est sur liste d'attente", html);
  return { ref, ok, until: ok ? expires.toISOString() : null };
}
