import { requireAdmin } from "@/lib/auth";
import { admin } from "@/lib/supabase/admin";
import { addStaff, createAccount, toggleProfile, toggleStaff } from "../actions2";

const ERR: Record<string, string> = { champs: "Nom, rôle et mot de passe (8 caractères minimum) sont requis.", compte: "Création impossible : cet e-mail existe peut-être déjà.", pin: "Nom requis et PIN de 4 à 6 chiffres." };

export default async function Utilisateurs({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const { profile } = await requireAdmin();
  const { e } = await searchParams;
  const db = admin();
  const [{ data: profiles }, { data: staff }] = await Promise.all([
    db.from("profiles").select("*").order("full_name"),
    db.from("staff").select("id,full_name,active").order("full_name"),
  ]);
  const Toggle = ({ action, id, active }: { action: any; id: string; active: boolean }) => (
    <form action={action}><input type="hidden" name="id" value={id} /><input type="hidden" name="active" value={active ? "0" : "1"} />
      <button className="btn btn-sm">{active ? "Désactiver" : "Réactiver"}</button></form>
  );
  return (
    <>
      <div className="head rise"><div><h1>Utilisateurs</h1><p>Comptes de connexion et employés du guichet</p></div></div>
      {e && <p className="err" role="alert">{ERR[e]}</p>}

      <section className="glass rise" style={{ ["--i" as any]: 1 }}>
        <h2>Comptes de connexion</h2>
        <div className="list">{(profiles ?? []).map((p: any) => (
          <div className="item" key={p.id}>
            <span><b>{p.full_name}</b> <span className="badge b-grey">{p.role}</span> {!p.active && <span className="badge b-red">désactivé</span>}</span>
            {p.id !== profile.id && <Toggle action={toggleProfile} id={p.id} active={p.active} />}
          </div>
        ))}</div>
        <form action={createAccount} className="stack" style={{ marginTop: 14 }}>
          <div className="row">
            <label className="field">Nom<input name="full_name" required /></label>
            <label className="field">E-mail<input name="email" type="email" required /></label>
            <label className="field">Mot de passe<input name="password" type="password" minLength={8} required autoComplete="new-password" /></label>
            <label className="field">Rôle<select name="role"><option value="secretaire">Secrétaire</option><option value="admin">Admin (patron)</option><option value="guichet">Guichet (compte commun)</option></select></label>
          </div>
          <button className="btn btn-red" style={{ alignSelf: "flex-start" }}>Créer le compte</button>
        </form>
      </section>

      <section className="glass rise" style={{ ["--i" as any]: 2 }}>
        <h2>Employés du guichet (nom + PIN)</h2>
        <div className="list">{(staff ?? []).map((s: any) => (
          <div className="item" key={s.id}><span><b>{s.full_name}</b> {!s.active && <span className="badge b-red">désactivé</span>}</span><Toggle action={toggleStaff} id={s.id} active={s.active} /></div>
        ))}</div>
        <form action={addStaff} className="row" style={{ marginTop: 14, alignItems: "end" }}>
          <label className="field">Nom<input name="full_name" required /></label>
          <label className="field">PIN (4 à 6 chiffres)<input name="pin" inputMode="numeric" pattern="\d{4,6}" required autoComplete="off" /></label>
          <button className="btn btn-red">Ajouter</button>
        </form>
      </section>
    </>
  );
}
