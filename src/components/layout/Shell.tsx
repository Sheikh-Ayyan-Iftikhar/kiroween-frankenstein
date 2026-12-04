"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutDashboard, CalendarDays, Mail, Archive, Settings, Gem, ShieldAlert, Users, Video, Menu, X, LogOut } from "lucide-react";
import { useAuth } from "@/stores/auth-store";
import { useMeta } from "@/stores/meta-store";
import { useToast } from "@/stores/toast-store";
import { btn2 } from "@/lib/ui";

const USER_NAV = [["/dashboard", "Overview", LayoutDashboard, "Your meetings"], ["/dashboard/calendar", "Calendar", CalendarDays, "Meeting schedule"], ["/dashboard/invitations", "Invitations", Mail, "Received and sent invitations"], ["/dashboard/archive", "The Archive", Archive, "Past meeting memories"], ["/dashboard/profile", "Profile and settings", Settings, "Account and preferences"], ["/pricing", "Plans", Gem, "Free and Premium"]] as const;
const ADMIN_NAV = [["/admin", "The Overseer", ShieldAlert, "Admin overview"], ["/admin/users", "Users", Users, "Manage users"], ["/admin/meetings", "Meetings", Video, "All meetings"], ["/admin/settings", "Platform settings", Settings, "Demo settings"]] as const;

export function PageTitle({ title, hint }: { title: string; hint?: string }) {
  return <div className="mb-6"><h1 className="blood-heading font-display text-3xl">{title}</h1>{hint && <p className="mt-1 text-sm text-muted">{hint}</p>}</div>;
}
export function Empty({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return <div className="surface flex flex-col items-center gap-2 border-dashed p-10 text-center"><p className="font-medium">{title}</p><p className="max-w-sm text-sm text-muted">{text}</p>{children}</div>;
}

export function Shell({ children, admin = false }: { children: React.ReactNode; admin?: boolean }) {
  const { user, logout } = useAuth();
  const reduced = useMeta((s) => s.prefs.reducedMotion);
  const push = useToast((s) => s.push);
  const router = useRouter(); const path = usePathname();
  const [ready, setReady] = useState(false); const [open, setOpen] = useState(false);
  useEffect(() => setReady(true), []);
  useEffect(() => { document.documentElement.dataset.motion = reduced ? "off" : "on"; }, [reduced]);
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace("/login");
    else if (admin && user.role !== "admin") { push("Admin area is for admin accounts only."); router.replace("/dashboard"); }
  }, [ready, user, admin, router, push]);
  if (!ready || !user || (admin && user.role !== "admin")) return <div className="space-y-3 p-8" aria-busy="true" aria-label="Loading"><div className="skeleton h-8 w-56" /><div className="skeleton h-24 w-full max-w-3xl" /><div className="skeleton h-24 w-full max-w-3xl" /></div>;
  const nav = admin ? ADMIN_NAV : USER_NAV;
  const links = (
    <nav aria-label={admin ? "Admin" : "Main"} className="flex flex-col gap-1">
      {nav.map(([href, label, Icon, tip]) => {
        const on = path === href;
        return <Link key={href} href={href} title={tip} aria-current={on ? "page" : undefined} className={`flex min-h-11 items-center gap-3 rounded-[var(--radius-control)] px-3 text-sm transition ${on ? `border-l-2 ${admin ? "border-crimson bg-crimson/15" : "border-blood bg-blood/10"} text-ink` : "border-l-2 border-transparent text-muted hover:bg-obsidian hover:text-ink"}`}><Icon size={17} />{label}</Link>;
      })}
      {admin && <Link href="/dashboard" className="mt-2 px-3 py-2 text-xs text-muted underline">Switch to user view</Link>}
      {!admin && user.role === "admin" && <Link href="/admin" className="mt-2 px-3 py-2 text-xs text-muted underline">Switch to admin view</Link>}
    </nav>
  );
  return (
    <div className="min-h-screen md:flex">
      <aside className={`hidden w-64 shrink-0 border-r p-4 md:block ${admin ? "border-crimson/40 bg-void" : "border-line bg-lab"}`}>
        <Link href={admin ? "/admin" : "/dashboard"} className="mb-6 block font-display text-xl">Frankenstein{admin && <span className="ml-2 rounded bg-crimson px-1.5 py-0.5 font-sans text-[10px]">Admin</span>}</Link>
        {links}
      </aside>
      <div className="min-w-0 flex-1">
        <header className={`flex items-center gap-3 border-b px-4 py-3 md:px-8 ${admin ? "border-crimson/30" : "border-line"}`}>
          <button className="md:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
          <span className="font-display text-lg md:hidden">Frankenstein</span>
          <span className="ml-auto hidden text-sm text-muted sm:block">{user.name} · {user.role === "admin" ? "Super Admin" : user.plan === "premium" ? "Premium" : "Free"}</span>
          <button className={`${btn2} ml-auto sm:ml-0`} onClick={() => { logout(); router.push("/"); }}><LogOut size={16} />Log out</button>
        </header>
        {open && <div className="border-b border-line bg-lab p-4 md:hidden">{links}</div>}
        <div className="rise mx-auto max-w-6xl px-4 py-8 md:px-8" key={path}>{children}</div>
      </div>
    </div>
  );
}
