"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Shell, PageTitle } from "@/components/layout/Shell";
import { PLANS } from "@/lib/plans";
import { useAuth } from "@/stores/auth-store";
import { useToast } from "@/stores/toast-store";
import { btn, btn2 } from "@/lib/ui";

function Plans() {
  const { user, setPlan } = useAuth(); const push = useToast((s) => s.push);
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {(Object.keys(PLANS) as (keyof typeof PLANS)[]).map((id) => (
        <div key={id} className={`surface p-6 ${id === "premium" ? "border-spectral/40" : ""}`}>
          <h2 className="text-xl font-medium">{PLANS[id].name}</h2>
          <p className="mt-1 font-display text-4xl">${PLANS[id].priceUsd}<span className="font-sans text-sm text-muted"> / month</span></p>
          <ul className="mt-4 space-y-1 text-sm text-muted">{PLANS[id].features.map((f) => <li key={f}>{f}</li>)}</ul>
          <div className="mt-6">
            {!user ? <Link className={btn2} href="/login">Log in to choose</Link>
              : user.plan === id ? <span className="text-ok">Current plan</span>
              : <button className={btn} onClick={() => { setPlan(id); push(`Switched to ${PLANS[id].name} (simulated)`); }}>Switch to {PLANS[id].name}</button>}
          </div>
        </div>
      ))}
    </div>
  );
}

// Signed-in users keep their sidebar; visitors get a plain public page.
export default function Pricing() {
  const user = useAuth((s) => s.user);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (ready && user) return <Shell><PageTitle title="Plans" hint="Simulated upgrade. No payment is taken." /><Plans /></Shell>;
  return (
    <section className="mx-auto max-w-4xl px-6 py-16">
      <Link href="/" className="font-display text-xl">Frankenstein</Link>
      <h1 className="blood-heading mt-8 font-display text-4xl">Plans</h1>
      <p className="mb-8 mt-2 text-sm text-muted">Simulated upgrade. No payment is taken.</p>
      <Plans />
    </section>
  );
}
