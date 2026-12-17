import Link from "next/link";
import { fmtDateTime } from "@/lib/format";

export default async function Merci({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { ref, ok, until } = await searchParams;
  return (
    <main className="pub">
      <section className="glass rise stack">
        {ok === "1" ? (
          <>
            <h1>Un ordinateur vous est réservé</h1>
            <p>Demande <b>{ref}</b>. Un e-mail de confirmation vous est envoyé : consultez-le pour vous préparer.</p>
            {until && <p className="badge b-y" style={{ alignSelf: "flex-start" }}>À récupérer avant le {fmtDateTime(until)}</p>}
            <h2>À garder sur vous</h2>
            <p>L'original de votre CIP ou de votre carte biométrique.</p>
          </>
        ) : (
          <>
            <h1>Demande enregistrée</h1>
            <p>Demande <b>{ref}</b>. Aucun ordinateur n'est libre pour l'instant : vous êtes sur liste d'attente et nous vous écrirons par e-mail dès qu'un ordinateur se libère.</p>
          </>
        )}
        <Link href="/" className="btn" style={{ alignSelf: "flex-start" }}>Retour à l'accueil</Link>
      </section>
    </main>
  );
}
