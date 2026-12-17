import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { admin } from "@/lib/supabase/admin";
import OperatorFields from "@/components/OperatorFields";
import { createLoan } from "../actions";

const ERR: Record<string, string> = {
  pin: "Nom ou code PIN incorrect.", champs: "Vérifiez les champs du formulaire.", indispo: "Cet ordinateur n'est plus disponible.", erreur: "Une erreur est survenue, réessayez.",
};

export default async function Guichet({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { profile } = await requireStaff();
  const { computer, request, e } = await searchParams;
  const db = admin();
  const today = new Date().toISOString().slice(0, 10);

  if (!computer) {
    const { data } = await db.from("computers").select("*").eq("status", "disponible").order("tag");
    return (
      <>
        <div className="head rise"><div><h1>Guichet</h1><p>Choisissez l'ordinateur à remettre.</p></div></div>
        <section className="cards">
          {(data ?? []).length === 0 && <p className="glass">Aucun ordinateur disponible.</p>}
          {(data ?? []).map((c: any, i: number) => (
            <Link key={c.id} href={`/admin/guichet?computer=${c.id}${request ? `&request=${request}` : ""}`} className="glass rise stack" style={{ ["--i" as any]: i, textDecoration: "none" }}>
              <h2>{c.tag}</h2><p><b>{c.model}</b><br /><span className="mut">{[c.cpu, c.ram_gb && `${c.ram_gb} Go`, c.storage].filter(Boolean).join(" · ")}</span></p>
              {c.defects && <p className="note">Défauts : {c.defects}</p>}
            </Link>
          ))}
        </section>
      </>
    );
  }

  const [{ data: c }, { data: r }] = await Promise.all([
    db.from("computers").select("*").eq("id", computer).single(),
    request ? db.from("requests").select("*").eq("id", request).single() : Promise.resolve({ data: null }),
  ]);
  if (!c) return <p className="err">Ordinateur introuvable.</p>;

  return (
    <>
      <div className="head rise"><div><h1>Nouvel emprunt</h1><p>{c.tag} · {c.model}</p></div></div>
      <section className="glass rise stack" style={{ ["--i" as any]: 1 }}>
        <h2>Caractéristiques</h2>
        <p>{[c.cpu, c.ram_gb && `${c.ram_gb} Go de RAM`, c.storage].filter(Boolean).join(" · ") || "—"} · Accessoires : {c.accessories || "—"}</p>
        <p className={c.defects ? "err" : "note"}>{c.defects ? `Défauts à signaler à l'emprunteur : ${c.defects}` : "Aucun défaut signalé."}</p>
      </section>

      <form action={createLoan} className="glass rise stack" style={{ ["--i" as any]: 2 }}>
        <input type="hidden" name="computer_id" value={c.id} />
        <input type="hidden" name="request_id" value={r?.id ?? ""} />
        <h2>Emprunteur</h2>
        {e && <p className="err" role="alert">{ERR[e] ?? ERR.erreur}</p>}
        <div className="row">
          <label className="field">Nom et prénoms<input name="borrower_name" required defaultValue={r?.full_name} /></label>
          <label className="field">N° CIP ou carte biométrique<input name="id_number" required /></label>
          <label className="field">Téléphone<input name="phone" required defaultValue={r?.phone} /></label>
          <label className="field">E-mail<input name="email" type="email" defaultValue={r?.email} /></label>
          <label className="field">Adresse<input name="address" required defaultValue={r?.address} /></label>
          <label className="field">Profession ou établissement<input name="profession" defaultValue={r?.profession} /></label>
          <label className="field">Début<input name="start_date" type="date" required defaultValue={today} /></label>
          <label className="field">Durée
            <select name="months" defaultValue={String(r?.months ?? 1)}>{[1, 2, 3, 4, 5, 6].map((m) => <option key={m} value={m}>{m} mois</option>)}</select>
          </label>
        </div>
        <h2>Personne proche (facultatif)</h2>
        <div className="row">
          <label className="field">Lien<input name="relative_relation" defaultValue={r?.relative_relation} /></label>
          <label className="field">Nom<input name="relative_name" defaultValue={r?.relative_name} /></label>
          <label className="field">Téléphone<input name="relative_phone" defaultValue={r?.relative_phone} /></label>
        </div>
        <OperatorFields role={profile.role} />
        <button className="btn btn-red" style={{ alignSelf: "flex-start" }}>Soumettre et générer le contrat</button>
      </form>
    </>
  );
}
