import { fmtDate } from "@/lib/format";

// TEXTE PROVISOIRE : à remplacer par le contrat officiel de l'entreprise (mêmes champs dynamiques)
export default function ContractSheet({ loan, label, sigUrl, org }: { loan: any; label: string; sigUrl?: string | null; org: { name: string; address: string; phone: string } }) {
  const c = loan.computers ?? {};
  return (
    <div className="sheet">
      <h2>CONTRAT DE PRÊT DE MATÉRIEL INFORMATIQUE</h2>
      <p style={{ textAlign: "center", fontSize: "9pt" }}>N° {loan.ref} · {label}</p>
      <table><tbody>
        <tr><td><b>Prêteur</b></td><td>{org.name}{org.address ? ` · ${org.address}` : ""}{org.phone ? ` · ${org.phone}` : ""}</td></tr>
        <tr><td><b>Emprunteur</b></td><td>{loan.borrower_name} · pièce n° {loan.id_number}</td></tr>
        <tr><td><b>Contact</b></td><td>{loan.phone}{loan.address ? ` · ${loan.address}` : ""}{loan.profession ? ` · ${loan.profession}` : ""}</td></tr>
        {loan.relative_name && <tr><td><b>Proche</b></td><td>{loan.relative_name} ({loan.relative_relation}) · {loan.relative_phone}</td></tr>}
        <tr><td><b>Matériel</b></td><td>{c.model} · étiquette {c.tag}{c.serial ? ` · série ${c.serial}` : ""}{c.cpu ? ` · ${c.cpu}` : ""}{c.ram_gb ? ` · ${c.ram_gb} Go RAM` : ""}{c.storage ? ` · ${c.storage}` : ""}</td></tr>
        <tr><td><b>Accessoires</b></td><td>{c.accessories || "—"}</td></tr>
        <tr><td><b>État constaté</b></td><td>{c.defects || "Aucun défaut signalé"}</td></tr>
        <tr><td><b>Durée</b></td><td>du {fmtDate(loan.start_date)} au {fmtDate(loan.due_date)}</td></tr>
      </tbody></table>
      <p>Le prêt est gratuit. L'emprunteur prend soin du matériel, le restitue à la date prévue dans l'état où il l'a reçu, et répond de toute perte ou dégradation. Le prêt est limité à 6 mois, renouvelable.</p>
      <div className="sign">
        <div>Signature de l'emprunteur{sigUrl && <img src={sigUrl} alt="Signature de l'emprunteur" />}</div>
        <div>Pour {org.name} ({loan.operator})</div>
      </div>
    </div>
  );
}
