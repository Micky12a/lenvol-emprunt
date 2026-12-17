import Image from "next/image";
import Nav from "@/components/Nav";
import CommandPalette from "@/components/CommandPalette";
import ThemeSwitcher from "@/components/ThemeSwitcher";
import { requireStaff } from "@/lib/auth";
import { logout } from "./actions";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireStaff();
  return (
    <div className="shell">
      <aside className="side">
        <div className="logo"><Image src="/logo.png" alt="L'envol" width={440} height={440} /></div>
        <Nav isAdmin={profile.role === "admin"} />
        <CommandPalette isAdmin={profile.role === "admin"} />
        <div className="me">
          <ThemeSwitcher />
          <span>{profile.full_name}<br /><small style={{ opacity: .75 }}>{profile.role}</small></span>
          <form action={logout}><button className="btn btn-sm">Déconnexion</button></form>
        </div>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
