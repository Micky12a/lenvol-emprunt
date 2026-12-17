import { requireStaff } from "@/lib/auth";
import { admin } from "@/lib/supabase/admin";

// Ouvre une pièce d'identité via un lien temporaire (réservé aux comptes connectés)
export async function GET(req: Request) {
  await requireStaff();
  const path = new URL(req.url).searchParams.get("path") ?? "";
  if (!path.startsWith("requests/") || path.includes("..")) return new Response("Introuvable", { status: 404 });
  const { data } = await admin().storage.from("documents").createSignedUrl(path, 300);
  if (!data?.signedUrl) return new Response("Introuvable", { status: 404 });
  return Response.redirect(data.signedUrl, 302);
}
