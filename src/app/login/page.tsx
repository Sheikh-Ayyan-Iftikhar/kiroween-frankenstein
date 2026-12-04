"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth, tryLogin, DEMO_ACCOUNTS } from "@/stores/auth-store";
import { btn, btn2, field } from "@/lib/ui";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const loginAs = useAuth((s) => s.loginAs);
  const router = useRouter();
  const submit = (e: string) => {
    const r = tryLogin(e);
    if (!r.user) return setError(r.error ?? "");
    loginAs(r.user);
    const next = new URLSearchParams(window.location.search).get("next");
    router.push(next && next.startsWith("/") ? next : r.user.role === "admin" ? "/admin" : "/dashboard");
  };
  return (
    <section className="mx-auto max-w-md px-6 py-20">
      <Link href="/" className="font-display text-xl">Frankenstein</Link>
      <h1 className="blood-heading mt-8 font-display text-4xl">Log in</h1>
      <p className="mt-2 text-sm text-muted">Demo sign-in. There are no passwords and no real authentication.</p>
      <form onSubmit={(e) => { e.preventDefault(); submit(email); }}>
        <label htmlFor="email" className="mt-8 block text-sm">Email</label>
        <input id="email" className={`${field} mt-1`} value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} aria-describedby="err" />
        <p id="err" role="alert" className="mt-2 min-h-5 text-sm text-danger">{error}</p>
        <button className={`${btn} mt-2 w-full`}>Log in</button>
      </form>
      <div className="mt-8 space-y-2 border-t border-line pt-6">
        <p className="text-sm text-muted">Demo accounts</p>
        {DEMO_ACCOUNTS.map((a) => <button key={a.id} className={`${btn2} w-full justify-between`} onClick={() => submit(a.email)}><span>{a.role === "admin" ? "Super Admin" : "Regular user (Free)"}</span><span className="text-muted">{a.email}</span></button>)}
      </div>
      <p className="mt-6 text-sm text-muted"><Link className="underline" href="/signup">Create a demo account</Link> · <Link className="underline" href="/forgot-password">Forgot password?</Link></p>
    </section>
  );
}
