"use client";
import { useState } from "react";
import { Shell, PageTitle } from "@/components/layout/Shell";
import { useAuth } from "@/stores/auth-store";
import { useMeta } from "@/stores/meta-store";
import { useToast } from "@/stores/toast-store";
import { btn, field } from "@/lib/ui";

export default function Profile() {
  const { user, updateProfile } = useAuth(); const { prefs, setPrefs } = useMeta(); const push = useToast((s) => s.push);
  const [n, setN] = useState(user?.name ?? ""); const [e, setE] = useState(user?.email ?? ""); const [err, setErr] = useState("");
  const tog: [keyof typeof prefs, string, string][] = [["reducedMotion", "Reduce motion", "Turns off animations and transitions."], ["notifications", "Notifications", "Show toast notifications for actions."], ["aiDefault", "AI assistant on by default", "New meetings start with the AI assistant enabled."]];
  return (
    <Shell>
      <PageTitle title="Profile and settings" />
      <div className="grid gap-6 lg:grid-cols-2">
        <form className="surface space-y-3 p-5" onSubmit={(ev) => { ev.preventDefault(); if (n.trim().length < 2 || !/\S+@\S+\.\S+/.test(e)) return setErr("Enter a name and a valid email."); setErr(""); updateProfile(n.trim(), e.trim().toLowerCase()); push("Profile saved"); }}>
          <h2 className="text-lg font-medium">Profile</h2>
          <div className="flex size-16 items-center justify-center rounded-full bg-elevated font-display text-2xl" aria-hidden>{n[0]}</div>
          <label className="block text-sm">Full name<input className={`${field} mt-1`} value={n} onChange={(x) => setN(x.target.value)} /></label>
          <label className="block text-sm">Email<input className={`${field} mt-1`} value={e} onChange={(x) => setE(x.target.value)} /></label>
          <p role="alert" className="min-h-5 text-sm text-danger">{err}</p>
          <button className={btn}>Save changes</button>
        </form>
        <div className="surface space-y-2 p-5">
          <h2 className="text-lg font-medium">Preferences</h2>
          {tog.map(([k, l, d]) => <label key={k} className="flex min-h-11 items-start gap-3 py-1 text-sm"><input type="checkbox" className="mt-1" checked={prefs[k]} onChange={(x) => setPrefs({ [k]: x.target.checked })} /><span>{l}<span className="block text-muted">{d}</span></span></label>)}
          <p className="pt-2 text-xs text-muted">Saved in this browser only.</p>
        </div>
      </div>
    </Shell>
  );
}
