"use client";
import Link from "next/link";
import { useState } from "react";
import type { Meeting } from "@/types";
import { btn, btn2 } from "@/lib/ui";
import { useToast } from "@/stores/toast-store";

export function Row({ m }: { m: Meeting }) {
  const push = useToast((s) => s.push);
  const [c, setC] = useState(false);
  const copy = async () => { try { await navigator.clipboard.writeText(`${location.origin}/meeting/${m.id}`); setC(true); push("Invite link copied"); setTimeout(() => setC(false), 2000); } catch { push("Copy failed. Select the link manually."); } };
  const tone = { live: "text-ok", upcoming: "text-spectral", past: "text-muted", cancelled: "text-danger" }[m.status];
  return (
    <li className="surface flex flex-wrap items-center gap-3 p-4">
      <div className="mr-auto min-w-0">
        <Link href={`/dashboard/meetings/${m.id}`} className="font-medium hover:underline">{m.title}</Link>
        <p className="text-sm text-muted">{new Date(m.startsAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })} · {m.durationMin} min · <span className={tone}>{m.status}</span></p>
      </div>
      <button className={btn2} onClick={copy}>{c ? "Copied" : "Copy link"}</button>
      <Link className={btn} href={`/meeting/${m.id}`}>{m.status === "past" ? "Reopen room" : "Join"}</Link>
    </li>
  );
}
