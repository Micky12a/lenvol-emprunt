import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { admin } from "@/lib/supabase/admin";
import { fmtDate } from "@/lib/format";

export default async function Emprunteurs() {
  await requireStaff();
  const { data } = await admin().from("loans").select("id,ref,borrower_name,id_number,phone,start_date,returned_at,computers(tag)").order("start_date", { ascending: false });
  const groups = new Map<string, any[]>();
  for (const l of data ?? []) groups.set((l as any).id_number, [...(groups.get((l as any).id_number) ?? []), l]);
  const list = [...groups.values()];
  return (
    <>
      <div className="head rise"><div><h1>Emprunteurs</h1><p>{list.length} personne(s)</p></div></div>
      <section className="glass rise list" style={{ ["--i" as any]: 1 }}>
        {list.length === 0 && <p className="mut item">Aucun emprunteur pour le moment.</p>}
        {list.map((ls) => (
          <details key={ls[0].id_number} className="item" style={{ display: "block" }}>
            <summary><b>{ls[0].borrower_name}</b> <span className="mut">· {ls[0].phone} · {ls.length} emprunt(s) · pièce {ls[0].id_number}</span></summary>
            <div className="list" style={{ marginTop: 8 }}>
              {ls.map((l: any) => (
                <div className="item" key={l.id}>
                  <span>{l.ref} · {l.computers?.tag} · {fmtDate(l.start_date)} {l.returned_at ? "· rendu" : <span className="badge b-y">en cours</span>}</span>
                  <Link className="btn btn-sm" href={`/admin/contrats/${l.id}`}>Contrat</Link>
                </div>
              ))}
            </div>
          </details>
        ))}
      </section>
    </>
  );
}
