import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { admin } from "@/lib/supabase/admin";
import OperatorFields from "@/components/OperatorFields";
import { fmtDate, wa } from "@/lib/format";
import { returnLoan } from "../actions";
import { extendLoan } from "../actions2";

export default async function Emprunts({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const { profile } = await requireStaff();
  const { e } = await searchParams;
  const { data } = await admin().from("loans").select("*, computers(tag,model)").order("created_at", { ascending: false }).limit(80);
  const loans = data ?? [];
  const today = new Date().toISOString().slice(0, 10);
  const open = loans.filter((x: any) => !x.returned_at);
  const done = loans.filter((x: any) => x.returned_at);

  return (
    <>
      <div className="head rise"><div><h1>Emprunts et contrats</h1><p>{open.length} en cours</p></div></div>
      {e === "pin" && <p className="err">Nom ou code PIN incorrect.</p>}
      <section className="glass rise" style={{ ["--i" as any]: 1 }}>
        <h2>En cours</h2>
        <div className="list">
          {open.length === 0 && <p className="mut item">Aucun emprunt en cours.</p>}
          {open.map((l: any) => {
            const late = l.due_date < today;
            return (
              <div key={l.id} className="item">
                <div>
                  <b>{l.borrower_name}</b> <span className="mut">· {l.computers?.tag} · {l.ref}</span><br />
                  <span className="note">Retour prévu le {fmtDate(l.due_date)}</span>{" "}
                  {late && <span className="badge b-red">En retard</span>}{" "}
                  {!l.finalized && <span className="badge b-y">Signature manquante</span>}
                </div>
                <div className="pills">
                  <Link className="btn btn-sm" href={`/admin/contrats/${l.id}`}>Contrat</Link>
                  {late && <a className="btn btn-sm" target="_blank" href={wa(l.phone, `Bonjour ${l.borrower_name}, l'ordinateur L'envol devait être rendu le ${fmtDate(l.due_date)}. Merci de le rapporter rapidement.`)}>Relance WhatsApp</a>}
                  <details>
                    <summary className="btn btn-sm">Prolonger</summary>
                    <form action={extendLoan} className="stack" style={{ marginTop: 10, minWidth: 260 }}>
                      <input type="hidden" name="loan_id" value={l.id} />
                      <label className="field">Prolonger de
                        <select name="months">{[1, 2, 3, 4, 5, 6].map((m) => <option key={m} value={m}>{m} mois</option>)}</select>
                      </label>
                      <OperatorFields role={profile.role} />
                      <button className="btn btn-red btn-sm" style={{ alignSelf: "flex-start" }}>Générer l'avenant</button>
                    </form>
                  </details>
                  <details>
                    <summary className="btn btn-sm btn-yellow">Retour</summary>
                    <form action={returnLoan} className="stack" style={{ marginTop: 10, minWidth: 260 }}>
                      <input type="hidden" name="loan_id" value={l.id} />
                      <label className="field">État à la restitution, nouveaux défauts<textarea name="notes" rows={2} /></label>
                      <label><input type="checkbox" name="broken" style={{ width: "auto" }} /> Ordinateur défaillant</label>
                      <OperatorFields role={profile.role} />
                      <button className="btn btn-red btn-sm" style={{ alignSelf: "flex-start" }}>Enregistrer le retour</button>
                    </form>
                  </details>
                </div>
              </div>
            );
          })}
        </div>
      </section>
      <section className="glass rise" style={{ ["--i" as any]: 2 }}>
        <h2>Archives des contrats</h2>
        <div className="list">
          {done.length === 0 && <p className="mut item">Aucun emprunt terminé.</p>}
          {done.map((l: any) => (
            <div key={l.id} className="item">
              <span><b>{l.borrower_name}</b> <span className="mut">· {l.ref} · rendu le {fmtDate(l.returned_at)}</span></span>
              <Link className="btn btn-sm" href={`/admin/contrats/${l.id}`}>Revoir / réimprimer</Link>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
