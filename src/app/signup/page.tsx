"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { useAuth } from "@/stores/auth-store";
import { useMeta } from "@/stores/meta-store";
import { btn, field } from "@/lib/ui";

const schema = z.object({ name: z.string().trim().min(2, "Enter your name."), email: z.string().trim().toLowerCase().email("Enter a valid email.") });

export default function Signup() {
  const [v, setV] = useState({ name: "", email: "" });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const router = useRouter(); const loginAs = useAuth((s) => s.loginAs); const { users, addUser } = useMeta();
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = schema.safeParse(v);
    if (!r.success) return setErrs(Object.fromEntries(r.error.issues.map((i) => [String(i.path[0]), i.message])));
    if (users.some((u) => u.email === r.data.email)) return setErrs({ email: "That email already has a demo account. Log in instead." });
    const u = { id: `u-${Math.random().toString(36).slice(2, 7)}`, ...r.data, role: "user" as const, plan: "free" as const, status: "active" as const };
    addUser(u); loginAs(u); router.push("/dashboard");
  };
  return (
    <section className="mx-auto max-w-md px-6 py-20">
      <h1 className="blood-heading font-display text-4xl">Create a demo account</h1>
      <p className="mt-2 text-sm text-muted">Stored only in this browser. No password, no email is sent.</p>
      <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
        {(["name", "email"] as const).map((k) => (
          <div key={k}><label htmlFor={k} className="block text-sm capitalize">{k === "name" ? "Full name" : "Email"}</label>
            <input id={k} className={`${field} mt-1`} value={v[k]} onChange={(e) => { setV({ ...v, [k]: e.target.value }); setErrs({}); }} aria-invalid={Boolean(errs[k])} aria-describedby={`${k}-e`} />
            <p id={`${k}-e`} role="alert" className="mt-1 min-h-5 text-sm text-danger">{errs[k]}</p></div>
        ))}
        <button className={`${btn} w-full`}>Create account</button>
      </form>
      <p className="mt-6 text-sm text-muted">Already have one? <Link className="underline" href="/login">Log in</Link></p>
    </section>
  );
}
