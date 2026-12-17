import { admin } from "@/lib/supabase/admin";

export const SETTING_DEFAULTS = { reservation_hours: "24", org_name: "L'envol", org_address: "", org_phone: "", default_copies: "2" };
export type Settings = typeof SETTING_DEFAULTS;

export async function getSettings(): Promise<Settings> {
  const { data } = await admin().from("settings").select("key,value");
  return { ...SETTING_DEFAULTS, ...Object.fromEntries((data ?? []).map((r: any) => [r.key, r.value])) };
}
