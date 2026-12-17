import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { admin } from "@/lib/supabase/admin";

export type Profile = { id: string; full_name: string; role: "admin" | "secretaire" | "guichet"; active: boolean };

export async function requireAdmin() {
  const r = await requireStaff();
  if (r.profile.role !== "admin") redirect("/admin");
  return r;
}

export async function requireStaff(): Promise<{ profile: Profile }> {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await admin().from("profiles").select("*").eq("id", user.id).single();
  if (!profile || !profile.active) redirect("/login?e=acces");
  return { profile: profile as Profile };
}
