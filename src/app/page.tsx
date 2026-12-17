import Image from "next/image";
import RequestForm from "@/components/RequestForm";

export default function Home() {
  return (
    <main className="pub">
      <header className="glass rise" style={{ display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap" }}>
        <div className="logo" style={{ width: 120, margin: 0 }}><Image src="/logo.png" alt="L'envol" width={440} height={440} priority /></div>
        <div style={{ flex: 1, minWidth: 220 }}>
          <h1>Empruntez un ordinateur</h1>
          <p className="mut" style={{ marginTop: 8 }}>Faites votre demande ici. Si un ordinateur est libre, vous recevez une confirmation par e-mail avec l'heure limite pour venir le récupérer. Le prêt est gratuit, pour 6 mois au plus.</p>
        </div>
      </header>
      <RequestForm />
    </main>
  );
}
