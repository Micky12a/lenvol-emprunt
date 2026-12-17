"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const PAGES = [
  { label: "Tableau de bord", href: "/admin" }, { label: "Demandes", href: "/admin/demandes" }, { label: "Parc", href: "/admin/parc" },
  { label: "Guichet : nouvel emprunt", href: "/admin/guichet" }, { label: "Emprunts et contrats", href: "/admin/emprunts" },
  { label: "Emprunteurs", href: "/admin/emprunteurs" }, { label: "Journal d'activité", href: "/admin/journal", admin: true },
  { label: "Utilisateurs", href: "/admin/utilisateurs", admin: true }, { label: "Paramètres", href: "/admin/parametres", admin: true },
];

export default function CommandPalette({ isAdmin }: { isAdmin: boolean }) {
  const router = useRouter();
  const ref = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [res, setRes] = useState<{ label: string; href: string }[]>([]);
  const [i, setI] = useState(0);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen((o) => !o); }
      if (e.key === "Escape") setOpen(false);
    };
    addEventListener("keydown", h);
    return () => removeEventListener("keydown", h);
  }, []);
  useEffect(() => { if (open) { setQ(""); setI(0); setTimeout(() => ref.current?.focus(), 30); } }, [open]);
  useEffect(() => {
    if (q.trim().length < 2) { setRes([]); return; }
    const t = setTimeout(async () => {
      const r = await fetch(`/admin/search?q=${encodeURIComponent(q)}`);
      if (r.ok) setRes(await r.json());
    }, 200);
    return () => clearTimeout(t);
  }, [q]);

  const items = [
    ...PAGES.filter((p) => (!p.admin || isAdmin) && p.label.toLowerCase().includes(q.toLowerCase())).map((p) => ({ ...p, hint: "Aller à" })),
    ...res.map((r) => ({ ...r, hint: "Ouvrir" })),
  ];
  const go = (href: string) => { setOpen(false); router.push(href); };

  return (
    <>
      <button type="button" className="kbtn" onClick={() => setOpen(true)}>Rechercher <small>Ctrl K</small></button>
      {open && (
        <div className="palette-bg" onClick={() => setOpen(false)}>
          <div className="glass palette" role="dialog" aria-label="Recherche" onClick={(e) => e.stopPropagation()}>
            <input ref={ref} value={q} placeholder="Page, ordinateur, emprunteur, contrat…" onChange={(e) => { setQ(e.target.value); setI(0); }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") { e.preventDefault(); setI((x) => Math.min(items.length - 1, x + 1)); }
                if (e.key === "ArrowUp") { e.preventDefault(); setI((x) => Math.max(0, x - 1)); }
                if (e.key === "Enter" && items[i]) go(items[i].href);
              }} />
            <ul>{items.map((it, k) => (
              <li key={it.href + it.label} className={k === i ? "on" : ""} onMouseEnter={() => setI(k)} onClick={() => go(it.href)}>
                <span>{it.label}</span><small>{it.hint}</small>
              </li>
            ))}</ul>
          </div>
        </div>
      )}
    </>
  );
}
