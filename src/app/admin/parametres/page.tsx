import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { saveSettings } from "../actions2";

export default async function Parametres({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  await requireAdmin();
  const { ok } = await searchParams;
  const s = await getSettings();
  return (
    <>
      <div className="head rise"><div><h1>Paramètres</h1></div></div>
      <form action={saveSettings} className="glass rise stack" style={{ ["--i" as any]: 1 }}>
        {ok && <p className="badge b-ok" style={{ alignSelf: "flex-start" }}>Enregistré</p>}
        <div className="row">
          <label className="field">Nom de l'entreprise (contrats)<input name="org_name" defaultValue={s.org_name} required /></label>
          <label className="field">Adresse (contrats)<input name="org_address" defaultValue={s.org_address} /></label>
          <label className="field">Téléphone (contrats)<input name="org_phone" defaultValue={s.org_phone} /></label>
          <label className="field">Validité d'une réservation (heures)<input name="reservation_hours" type="number" min="1" max="168" defaultValue={s.reservation_hours} required /></label>
          <label className="field">Impression par défaut
            <select name="default_copies" defaultValue={s.default_copies}><option value="2">2 exemplaires par page</option><option value="1">1 exemplaire par page</option></select>
          </label>
        </div>
        <button className="btn btn-red" style={{ alignSelf: "flex-start" }}>Enregistrer</button>
      </form>
    </>
  );
}
