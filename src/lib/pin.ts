import { scryptSync, timingSafeEqual, randomBytes } from "crypto";
import { admin } from "@/lib/supabase/admin";
import type { Profile } from "@/lib/auth";

export function verifyPin(pin: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  return timingSafeEqual(scryptSync(pin, salt, 32), Buffer.from(hash, "hex"));
}

// Secrétaire et patrons : leur nom suffit. Compte « guichet » : nom + PIN de l'employé.
export async function resolveOperator(profile: Profile, fd: FormData): Promise<string> {
  if (profile.role !== "guichet") return profile.full_name;
  const id = String(fd.get("staff_id") || "");
  const pin = String(fd.get("pin") || "");
  const { data: s } = await admin().from("staff").select("*").eq("id", id).eq("active", true).single();
  if (!s || !verifyPin(pin, s.pin_hash)) throw new Error("PIN");
  return s.full_name as string;
}

export function hashPin(pin: string) {
  const salt = randomBytes(8).toString("hex");
  return salt + ":" + scryptSync(pin, salt, 32).toString("hex");
}
