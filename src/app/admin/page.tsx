import Link from "next/link";
import CountUp from "@/components/CountUp";
import { requireStaff } from "@/lib/auth";
import { admin } from "@/lib/supabase/admin";
import { fmtDateTime, wa } from "@/lib/format";

export default async function Dashboard() {
  const { profile } = await requireStaff();
  const db = admin();
  await db.from("requests").update({ status: "expiree" }).eq("status", "confirmee").lt("expires_at", new Date().toISOString());
  const [c, l, r] = await Promise.all([
    db.from("computers").select("status"),
    db.from("loans").select("due_date").is("returned_at", null),
    db.from("requests").select("*").eq("status", "confirmee").order("expires_at"),
  ]);
  const comps = c.data ?? [], loans = l.data ?? [], reqs = r.data ?? [];
  const n = (s: string) => comps.filter((x: any) => x.status === s).length;
  const today = new Date().toISOString().slice(0, 10);
  const late = loans.filter((x: any) => x.due_date < today).length;
  const dueToday = loans.filter((x: any) => x.due_date === today).length;
  const total = comps.length;
  const pct = total ? Math.round((n("emprunte") / total) * 100) : 0;
  const kpis: [string, number, string?][] = [
    ["Ordinateurs au total", total], ["Disponibles", n("disponible")], ["Empruntés", n("emprunte")], ["Défaillants", n("defaillant"), "red"],
  ];

  return (
    <>
      <section className="glass hero rise" style={{ ["--i" as any]: 0 }}>
        <div>
          <h1>Bonjour, {profile.full_name.split(" ")[0]}</h1>
          <p>{n("emprunte")} ordinateur(s) sorti(s), {dueToday} retour(s) attendu(s) aujourd'hui, {late} retard(s).</p>
          <div className="pills">
            <Link href="/admin/guichet" className="btn">Nouvel emprunt</Link>
            <Link href="/admin/emprunts" className="btn" style={{ background: "transparent", color: "#fff", border: "1px solid rgba(255,255,255,.6)" }}>Voir les retours</Link>
          </div>
        </div>
        <div className="ring" aria-label={`Taux d'utilisation ${pct} %`}>
          <svg viewBox="0 0 100 100"><circle className="bg" cx="50" cy="50" r="44" /><circle className="fg" cx="50" cy="50" r="44" style={{ strokeDashoffset: 277 * (1 - pct / 100) }} /></svg>
          <span>{pct} %</span>
        </div>
      </section>

      <section className="grid4">
        {kpis.map(([label, v, tone], i) => (
          <div key={label} className={`glass kpi rise ${tone ?? ""}`} style={{ ["--i" as any]: i + 1 }}>
            <b><CountUp to={v} /></b><span>{label}</span>
          </div>
        ))}
      </section>

      <section className="glass rise" style={{ ["--i" as any]: 5 }}>
        <h2>Demandes à honorer ({reqs.length})</h2>
        <div className="list">
          {reqs.length === 0 && <p className="mut item">Aucune demande en attente.</p>}
          {reqs.map((q: any) => (
            <div className="item" key={q.id}>
              <div><b>{q.full_name}</b> <span className="mut">· {q.ref} · {q.months} mois</span><br /><span className="note">À venir avant le {fmtDateTime(q.expires_at)}</span></div>
              <div className="pills">
                <a className="btn btn-sm" target="_blank" href={wa(q.phone, `Bonjour ${q.full_name}, rappel : votre ordinateur L'envol vous attend avant le ${fmtDateTime(q.expires_at)}. Pensez à votre CIP ou carte biométrique.`)}>Rappel WhatsApp</a>
                {(q.doc_paths ?? []).map((p: string, i: number) => <a key={p} className="btn btn-sm" target="_blank" href={`/admin/doc?path=${encodeURIComponent(p)}`}>Pièce {i + 1}</a>)}
                <Link className="btn btn-sm btn-yellow" href={`/admin/guichet?request=${q.id}`}>Remettre un ordi</Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
