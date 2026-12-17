import { fmtDate } from "@/lib/format";

export default function AvenantSheet({ ext, loan, label, org }: { ext: any; loan: any; label: string; org: { name: string } }) {
  const c = loan.computers ?? {};
  return (
    <div className="sheet">
      <h2>AVENANT DE PROLONGATION</h2>
      <p style={{ textAlign: "center", fontSize: "9pt" }}>au contrat N° {loan.ref} · {label}</p>
      <table><tbody>
        <tr><td><b>Prêteur</b></td><td>{org.name}</td></tr>
        <tr><td><b>Emprunteur</b></td><td>{loan.borrower_name} · pièce n° {loan.id_number}</td></tr>
        <tr><td><b>Matériel</b></td><td>{c.model} · étiquette {c.tag}</td></tr>
        <tr><td><b>Ancienne date de retour</b></td><td>{fmtDate(ext.old_due)}</td></tr>
        <tr><td><b>Nouvelle date de retour</b></td><td>{fmtDate(ext.new_due)} (prolongation de {ext.months} mois)</td></tr>
      </tbody></table>
      <p>Les autres conditions du contrat restent inchangées.</p>
      <div className="sign"><div>Signature de l'emprunteur</div><div>Pour {org.name} ({ext.operator})</div></div>
    </div>
  );
}
