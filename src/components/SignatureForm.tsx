"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { uploadSignature } from "@/app/admin/actions";
import { compress } from "@/lib/compress";

export default function SignatureForm({ loanId }: { loanId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function onSubmit(fd: FormData) {
    setBusy(true); setError("");
    for (const k of ["signature", "scan"]) {
      const f = fd.get(k);
      if (f instanceof File && f.size > 0) fd.set(k, await compress(f, 1800));
    }
    const res = await uploadSignature(fd);
    if ("error" in res) { setError(res.error); setBusy(false); return; }
    router.refresh();
  }
  return (
    <form action={onSubmit} className="glass stack no-print">
      <input type="hidden" name="loan_id" value={loanId} />
      <h2>Finaliser l'emprunt</h2>
      <p className="note">L'emprunt n'est finalisé qu'avec le scan de la signature.</p>
      <label className="field">Scan de la signature (image)<input name="signature" type="file" accept="image/*" required /></label>
      <label className="field">Scan du contrat signé en entier (recommandé, image ou PDF)<input name="scan" type="file" accept="image/*,application/pdf" /></label>
      {error && <p className="err" role="alert">{error}</p>}
      <button className="btn btn-red" style={{ alignSelf: "flex-start" }} disabled={busy}>{busy ? "Envoi…" : "Upload signature"}</button>
    </form>
  );
}
