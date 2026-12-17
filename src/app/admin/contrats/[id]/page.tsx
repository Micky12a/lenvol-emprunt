import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { admin } from "@/lib/supabase/admin";
import { getSettings } from "@/lib/settings";
import { fmtDate } from "@/lib/format";
import ContractSheet from "@/components/ContractSheet";
import PrintButton from "@/components/PrintButton";
import SignatureForm from "@/components/SignatureForm";

export default async function Contrat({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ copies?: string }> }) {
  await requireStaff();
  const { id } = await params;
  const { copies } = await searchParams;
  const db = admin();
  const [{ data: loan }, s, { data: exts }] = await Promise.all([
    db.from("loans").select("*, computers(*)").eq("id", id).single(),
    getSettings(),
    db.from("loan_extensions").select("id,new_due,months").eq("loan_id", id).order("created_at"),
  ]);
  if (!loan) return <p className="err">Contrat introuvable.</p>;
  const two = (copies ?? s.default_copies) !== "1";
  const org = { name: s.org_name, address: s.org_address, phone: s.org_phone };

  const sign = async (p?: string | null) => (p ? (await db.storage.from("contracts").createSignedUrl(p, 3600)).data?.signedUrl ?? null : null);
  const [sigUrl, scanUrl] = await Promise.all([sign(loan.signature_path), sign(loan.scan_path)]);

  return (
    <>
      <div className="head no-print">
        <div><h1>Contrat {loan.ref}</h1><p>{loan.finalized ? "Emprunt finalisé" : "En attente de la signature"}</p></div>
        <div className="pills">
          <Link className="btn" href={`?copies=${two ? 1 : 2}`}>{two ? "1 exemplaire par page" : "2 exemplaires par page"}</Link>
          {scanUrl && <a className="btn" href={scanUrl} target="_blank">Contrat scanné</a>}
          <PrintButton />
        </div>
      </div>
      {(exts ?? []).length > 0 && (
        <p className="no-print note">Avenants : {(exts ?? []).map((x: any) => <Link key={x.id} href={`/admin/avenants/${x.id}`} style={{ marginRight: 10 }}>+{x.months} mois (jusqu'au {fmtDate(x.new_due)})</Link>)}</p>
      )}
      {!loan.finalized && <SignatureForm loanId={loan.id} />}
      {two ? (
        <div className="pair">
          <ContractSheet loan={loan} label="Exemplaire de l'emprunteur" sigUrl={sigUrl} org={org} />
          <div className="cut" />
          <ContractSheet loan={loan} label="Exemplaire de l'entreprise" sigUrl={sigUrl} org={org} />
        </div>
      ) : (
        <ContractSheet loan={loan} label="Exemplaire" sigUrl={sigUrl} org={org} />
      )}
    </>
  );
}
