"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { submitRequest } from "@/app/actions";
import { compress } from "@/lib/compress";

export default function RequestForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const today = new Date().toISOString().slice(0, 10);

  async function onSubmit(fd: FormData) {
    setBusy(true); setError("");
    const files = await Promise.all(fd.getAll("docs").filter((f): f is File => f instanceof File && f.size > 0).map((f) => compress(f)));
    fd.delete("docs");
    files.forEach((f) => fd.append("docs", f));
    const res = await submitRequest(fd);
    if ("error" in res) { setError(res.error); setBusy(false); return; }
    router.push(`/merci?ref=${res.ref}&ok=${res.ok ? 1 : 0}${res.until ? `&until=${encodeURIComponent(res.until)}` : ""}`);
  }

  return (
    <form action={onSubmit} className="stack">
      <section className="glass rise stack" style={{ ["--i" as any]: 1 }}>
        <h2>Vous</h2>
        <div className="row">
          <label className="field">Nom et prénoms<input name="full_name" required /></label>
          <label className="field">Téléphone (WhatsApp)<input name="phone" type="tel" required /></label>
          <label className="field">E-mail (vous y recevrez la confirmation)<input name="email" type="email" required /></label>
          <label className="field">Adresse<input name="address" required /></label>
          <label className="field">Profession ou établissement<input name="profession" required /></label>
        </div>
      </section>
      <section className="glass rise stack" style={{ ["--i" as any]: 2 }}>
        <h2>Votre emprunt</h2>
        <div className="row">
          <label className="field">À partir du<input name="start_date" type="date" min={today} defaultValue={today} required /></label>
          <label className="field">Durée
            <select name="months" defaultValue="1">
              {[1, 2, 3, 4, 5, 6].map((m) => <option key={m} value={m}>{m} mois</option>)}
            </select>
          </label>
        </div>
        <label className="field">À quoi servira l'ordinateur ?<input name="purpose" required /></label>
      </section>
      <section className="glass rise stack" style={{ ["--i" as any]: 3 }}>
        <h2>Pièce d'identité</h2>
        <label className="field">CIP ou carte biométrique (recto et verso, photo ou PDF)
          <input name="docs" type="file" accept="image/*,application/pdf" multiple required />
        </label>
        <p className="note">Gardez l'original sur vous : il vous sera demandé lors de la remise de l'ordinateur.</p>
      </section>
      <section className="glass rise stack" style={{ ["--i" as any]: 4 }}>
        <h2>Une personne proche</h2>
        <p className="note">Facultatif. Un de vos parents, de préférence.</p>
        <div className="row">
          <label className="field">Lien
            <select name="relative_relation" defaultValue="">
              <option value="">—</option><option>Père</option><option>Mère</option><option>Frère ou sœur</option><option>Tuteur</option><option>Autre</option>
            </select>
          </label>
          <label className="field">Nom<input name="relative_name" /></label>
          <label className="field">Téléphone<input name="relative_phone" type="tel" /></label>
        </div>
      </section>
      {error && <p className="err" role="alert">{error}</p>}
      <button className="btn btn-red rise" style={{ ["--i" as any]: 5, justifyContent: "center", padding: "15px" }} disabled={busy}>
        {busy ? "Envoi en cours…" : "Envoyer ma demande"}
      </button>
    </form>
  );
}
