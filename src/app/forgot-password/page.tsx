"use client";
import Link from "next/link";
import { useState } from "react";
import { btn, field } from "@/lib/ui";

export default function Forgot() {
  const [email, setEmail] = useState(""); const [sent, setSent] = useState(false);
  return (
    <section className="mx-auto max-w-md px-6 py-20">
      <h1 className="blood-heading font-display text-4xl">Reset password</h1>
      {sent ? <p className="mt-6 rounded-md border border-line p-4 text-sm" role="status">Demo only: no email was sent because there are no passwords. Log in with an account email directly.</p> : (
        <form className="mt-6 space-y-4" onSubmit={(e) => { e.preventDefault(); if (/\S+@\S+\.\S+/.test(email)) setSent(true); }}>
          <label htmlFor="e" className="block text-sm">Email</label>
          <input id="e" type="email" required className={field} value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className={`${btn} w-full`}>Send reset link (demo)</button>
        </form>)}
      <Link className="mt-6 inline-block text-sm underline" href="/login">Back to log in</Link>
    </section>
  );
}
