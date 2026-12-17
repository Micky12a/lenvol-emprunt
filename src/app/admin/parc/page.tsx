import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { admin } from "@/lib/supabase/admin";
import { STATUS_CLASS, STATUS_LABEL } from "@/lib/config";
import { addComputer, setStatus } from "../actions";
import { importComputers } from "../actions2";

export default async function Parc({ searchParams }: { searchParams: Promise<{ s?: string; e?: string; q?: string; imp?: string }> }) {
  await requireStaff();
  const { s, e, q, imp } = await searchParams;
  let query = admin().from("computers").select("*").order("tag");
  if (s) query = query.eq("status", s);
  const term = (q ?? "").replace(/[%,()*]/g, "").trim();
  if (term) query = query.or(`tag.ilike.%${term}%,model.ilike.%${term}%,serial.ilike.%${term}%`);
  const { data } = await query;
  const list = data ?? [];

  return (
    <>
      <div className="head rise"><div><h1>Parc informatique</h1><p>{list.length} ordinateur(s)</p></div>
        <div className="pills">
          <Link href="/admin/parc" className="btn btn-sm">Tous</Link>
          {Object.entries(STATUS_LABEL).map(([k, v]) => <Link key={k} href={`/admin/parc?s=${k}`} className="btn btn-sm">{v}</Link>)}
        </div>
      </div>
      {imp !== undefined && <p className={Number(imp) > 0 ? "badge b-ok" : "err"} style={{ alignSelf: "flex-start" }}>{Number(imp) > 0 ? `${imp} ordinateur(s) importé(s)` : "Aucun ordinateur importé (fichier vide, format incorrect ou étiquettes déjà existantes)."}</p>}

      <details className="glass rise" style={{ ["--i" as any]: 1 }} open={e === "tag"}>
        <summary>Ajouter un ordinateur</summary>
        {e === "tag" && <p className="err" style={{ marginTop: 12 }}>Cette étiquette existe déjà.</p>}
        <form action={addComputer} className="stack" style={{ marginTop: 14 }}>
          <div className="row">
            <label className="field">Étiquette interne<input name="tag" required placeholder="ENV-PC-01" /></label>
            <label className="field">Modèle<input name="model" required placeholder="Dell Latitude 5420" /></label>
            <label className="field">N° de série<input name="serial" /></label>
            <label className="field">Processeur<input name="cpu" /></label>
            <label className="field">RAM (Go)<input name="ram_gb" type="number" min="1" /></label>
            <label className="field">Stockage<input name="storage" placeholder="256 Go SSD" /></label>
          </div>
          <label className="field">Accessoires<input name="accessories" defaultValue="Chargeur" /></label>
          <label className="field">Défauts connus<textarea name="defects" rows={2} /></label>
          <button className="btn btn-red" style={{ alignSelf: "flex-start" }}>Enregistrer</button>
        </form>
      </details>

      <details className="glass rise" style={{ ["--i" as any]: 2 }}>
        <summary>Importer une liste (fichier CSV)</summary>
        <form action={importComputers} className="stack" style={{ marginTop: 14 }}>
          <p className="note">Colonnes : tag ; model ; serial ; cpu ; ram_gb ; storage ; accessories ; defects. <a href="/modele-ordinateurs.csv" download>Télécharger le modèle</a> (s'ouvre dans Excel). Les étiquettes déjà présentes sont ignorées.</p>
          <input name="file" type="file" accept=".csv,text/csv" required />
          <button className="btn btn-red" style={{ alignSelf: "flex-start" }}>Importer</button>
        </form>
      </details>

      <section className="cards">
        {list.map((c: any, i: number) => (
          <article key={c.id} className="glass rise stack" style={{ ["--i" as any]: i + 3 }}>
            <div className="head"><h2>{c.tag}</h2><span className={`badge ${STATUS_CLASS[c.status]}`}>{STATUS_LABEL[c.status]}</span></div>
            <p><b>{c.model}</b><br /><span className="mut">{[c.cpu, c.ram_gb && `${c.ram_gb} Go`, c.storage].filter(Boolean).join(" · ") || "Caractéristiques à compléter"}</span></p>
            {c.defects && <p className="note">Défauts : {c.defects}</p>}
            <div className="pills">
              {c.status === "disponible" && <Link href={`/admin/guichet?computer=${c.id}`} className="btn btn-sm btn-yellow">Emprunter</Link>}
              {c.status !== "emprunte" && (
                <form action={setStatus} className="pills">
                  <input type="hidden" name="id" value={c.id} />
                  <select name="status" defaultValue={c.status} style={{ width: "auto", padding: "7px 10px" }} aria-label="Statut">
                    {["disponible", "maintenance", "defaillant", "perdu"].map((k) => <option key={k} value={k}>{STATUS_LABEL[k]}</option>)}
                  </select>
                  <button className="btn btn-sm">OK</button>
                </form>
              )}
            </div>
          </article>
        ))}
      </section>
    </>
  );
}
