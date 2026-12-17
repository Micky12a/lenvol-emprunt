import { requireStaff } from "@/lib/auth";
import { admin } from "@/lib/supabase/admin";
import { getSettings } from "@/lib/settings";
import AvenantSheet from "@/components/AvenantSheet";
import PrintButton from "@/components/PrintButton";

export default async function Avenant({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff();
  const { id } = await params;
  const db = admin();
  const { data: ext } = await db.from("loan_extensions").select("*").eq("id", id).single();
  if (!ext) return <p className="err">Avenant introuvable.</p>;
  const [{ data: loan }, s] = await Promise.all([db.from("loans").select("*, computers(*)").eq("id", ext.loan_id).single(), getSettings()]);
  const org = { name: s.org_name };
  return (
    <>
      <div className="head no-print"><div><h1>Avenant · {loan.ref}</h1><p>Prolongation de {ext.months} mois</p></div><PrintButton /></div>
      <div className="pair">
        <AvenantSheet ext={ext} loan={loan} label="Exemplaire de l'emprunteur" org={org} />
        <div className="cut" />
        <AvenantSheet ext={ext} loan={loan} label="Exemplaire de l'entreprise" org={org} />
      </div>
    </>
  );
}
