import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { admin } from "@/lib/supabase/admin";
import { fmtDateTime, wa } from "@/lib/format";
import { cancelRequest, promoteRequest } from "../actions2";

const Docs = ({ paths }: { paths: string[] }) => (
  <>{(paths ?? []).map((p, i) => <a key={p} className="btn btn-sm" target="_blank" href={`/admin/doc?path=${encodeURIComponent(p)}`}>Pièce {i + 1}</a>)}</>
);

export default async function Demandes({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  await requireStaff();
  const { e } = await searchParams;
  const db = admin();
  await db.from("requests").update({ status: "expiree" }).eq("status", "confirmee").lt("expires_at", new Date().toISOString());
  const { data } = await db.from("requests").select("*").order("created_at", { ascending: false }).limit(150);
  const all = data ?? [];
  const by = (s: string) => all.filter((r: any) => r.status === s);
  const { data: slots } = await db.rpc("available_slots");

  return (
    <>
      <div className="head rise"><div><h1>Demandes</h1><p>{slots ?? 0} place(s) libre(s) en ce moment</p></div></div>
      {e === "aucun" && <p className="err">Aucun ordinateur libre : impossible de réserver pour l'instant.</p>}

      <section className="glass rise" style={{ ["--i" as any]: 1 }}>
        <h2>Confirmées ({by("confirmee").length})</h2>
        <div className="list">
          {by("confirmee").length === 0 && <p className="mut item">Aucune.</p>}
          {by("confirmee").map((q: any) => (
            <div className="item" key={q.id}>
              <div><b>{q.full_name}</b> <span className="mut">· {q.ref} · {q.phone}</span><br /><span className="note">À venir avant le {fmtDateTime(q.expires_at)}</span></div>
              <div className="pills">
                <Docs paths={q.doc_paths} />
                <a className="btn btn-sm" target="_blank" href={wa(q.phone, `Bonjour ${q.full_name}, rappel : votre ordinateur L'envol vous attend avant le ${fmtDateTime(q.expires_at)}. Pensez à votre CIP ou carte biométrique.`)}>Rappel WhatsApp</a>
                <Link className="btn btn-sm btn-yellow" href={`/admin/guichet?request=${q.id}`}>Remettre un ordi</Link>
                <form action={cancelRequest}><input type="hidden" name="id" value={q.id} /><button className="btn btn-sm">Annuler</button></form>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="glass rise" style={{ ["--i" as any]: 2 }}>
        <h2>Liste d'attente ({by("liste_attente").length})</h2>
        <div className="list">
          {by("liste_attente").length === 0 && <p className="mut item">Personne en attente.</p>}
          {by("liste_attente").map((q: any) => (
            <div className="item" key={q.id}>
              <div><b>{q.full_name}</b> <span className="mut">· {q.ref} · {q.phone}</span><br /><span className="note">Demandée le {fmtDateTime(q.created_at)} · {q.months} mois</span></div>
              <div className="pills">
                <Docs paths={q.doc_paths} />
                <form action={promoteRequest}><input type="hidden" name="id" value={q.id} /><button className="btn btn-sm btn-yellow">Réserver et prévenir</button></form>
                <form action={cancelRequest}><input type="hidden" name="id" value={q.id} /><button className="btn btn-sm">Retirer</button></form>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="glass rise" style={{ ["--i" as any]: 3 }}>
        <h2>Expirées, annulées, honorées</h2>
        <div className="list">
          {all.filter((r: any) => ["expiree", "annulee", "honoree"].includes(r.status)).slice(0, 30).map((q: any) => (
            <div className="item" key={q.id}><span><b>{q.full_name}</b> <span className="mut">· {q.ref}</span></span><span className="badge b-grey">{q.status}</span></div>
          ))}
        </div>
      </section>
    </>
  );
}
