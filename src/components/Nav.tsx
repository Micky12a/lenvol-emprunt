"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
const items: [string, string, boolean?][] = [
  ["/admin", "Tableau de bord"], ["/admin/demandes", "Demandes"], ["/admin/parc", "Parc"], ["/admin/guichet", "Guichet"],
  ["/admin/emprunts", "Emprunts et contrats"], ["/admin/emprunteurs", "Emprunteurs"],
  ["/admin/journal", "Journal", true], ["/admin/utilisateurs", "Utilisateurs", true], ["/admin/parametres", "Paramètres", true],
];
export default function Nav({ isAdmin }: { isAdmin: boolean }) {
  const p = usePathname();
  return (
    <nav className="nav">
      {items.filter(([, , a]) => !a || isAdmin).map(([h, l]) => (
        <Link key={h} href={h} className={p === h || (h !== "/admin" && p.startsWith(h)) ? "on" : ""}>{l}</Link>
      ))}
    </nav>
  );
}
