import { redirect } from "next/navigation";
import Image from "next/image";
import { supabaseServer } from "@/lib/supabase/server";

async function login(fd: FormData) {
  "use server";
  const sb = await supabaseServer();
  const { error } = await sb.auth.signInWithPassword({ email: String(fd.get("email")), password: String(fd.get("password")) });
  if (error) redirect("/login?e=1");
  redirect("/admin");
}

export default async function Login({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const { e } = await searchParams;
  return (
    <main className="pub" style={{ maxWidth: 420, paddingTop: "12vh" }}>
      <form action={login} className="glass rise stack">
        <div className="logo" style={{ width: 110, margin: "0 auto" }}><Image src="/logo.png" alt="L'envol" width={440} height={440} /></div>
        <h2 style={{ textAlign: "center" }}>Espace de gestion</h2>
        {e && <p className="err" role="alert">{e === "acces" ? "Ce compte n'a pas accès à l'espace de gestion." : "E-mail ou mot de passe incorrect."}</p>}
        <label className="field">E-mail<input name="email" type="email" required autoComplete="username" /></label>
        <label className="field">Mot de passe<input name="password" type="password" required autoComplete="current-password" /></label>
        <button className="btn btn-red" style={{ justifyContent: "center" }}>Se connecter</button>
      </form>
    </main>
  );
}
