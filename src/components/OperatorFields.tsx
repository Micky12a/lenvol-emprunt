import { admin } from "@/lib/supabase/admin";

// Compte « guichet » : l'employé choisit son nom et saisit son PIN. Les autres comptes n'ont rien à saisir.
export default async function OperatorFields({ role }: { role: string }) {
  if (role !== "guichet") return null;
  const { data: staff } = await admin().from("staff").select("id,full_name").eq("active", true).order("full_name");
  return (
    <div className="row">
      <label className="field">Votre nom
        <select name="staff_id" required>
          {(staff ?? []).map((s: any) => <option key={s.id} value={s.id}>{s.full_name}</option>)}
        </select>
      </label>
      <label className="field">Votre code PIN
        <input name="pin" type="password" inputMode="numeric" required pattern="\d{4,6}" autoComplete="off" />
      </label>
    </div>
  );
}
