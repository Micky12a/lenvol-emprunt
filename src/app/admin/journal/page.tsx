import { requireAdmin } from "@/lib/auth";
import { admin } from "@/lib/supabase/admin";
import { fmtDateTime } from "@/lib/format";

export default async function Journal() {
  await requireAdmin();
  const { data } = await admin().from("audit_log").select("*").order("at", { ascending: false }).limit(200);
  return (
    <>
      <div className="head rise"><div><h1>Journal d'activité</h1><p>200 dernières actions</p></div></div>
      <section className="glass rise scroll" style={{ ["--i" as any]: 1 }}>
        <table className="t">
          <thead><tr><th>Date</th><th>Qui</th><th>Action</th><th>Concerne</th><th>Détail</th></tr></thead>
          <tbody>{(data ?? []).map((r: any) => (
            <tr key={r.id}><td>{fmtDateTime(r.at)}</td><td>{r.actor}</td><td>{r.action}</td><td>{r.target}</td><td className="note">{r.detail ? JSON.stringify(r.detail) : ""}</td></tr>
          ))}</tbody>
        </table>
      </section>
    </>
  );
}
