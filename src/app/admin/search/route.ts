import { requireStaff } from "@/lib/auth";
import { admin } from "@/lib/supabase/admin";

export async function GET(req: Request) {
  await requireStaff();
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim().replace(/[%,()*]/g, "");
  if (q.length < 2) return Response.json([]);
  const db = admin(); const like = `%${q}%`;
  const [c, l] = await Promise.all([
    db.from("computers").select("tag,model").or(`tag.ilike.${like},model.ilike.${like},serial.ilike.${like}`).limit(5),
    db.from("loans").select("id,ref,borrower_name").or(`borrower_name.ilike.${like},ref.ilike.${like},id_number.ilike.${like},phone.ilike.${like}`).limit(6),
  ]);
  return Response.json([
    ...(c.data ?? []).map((x: any) => ({ label: `${x.tag} · ${x.model}`, href: `/admin/parc?q=${encodeURIComponent(x.tag)}` })),
    ...(l.data ?? []).map((x: any) => ({ label: `${x.borrower_name} · ${x.ref}`, href: `/admin/contrats/${x.id}` })),
  ]);
}
