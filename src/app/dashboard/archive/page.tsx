"use client";
import Link from "next/link";
import { useState } from "react";
import { Shell, PageTitle, Empty } from "@/components/layout/Shell";
import { useApp } from "@/stores/app-store";
import { field, btn2 } from "@/lib/ui";

export default function Archive() {
  const { meetings, summaries, transcripts } = useApp();
  const [q, setQ] = useState("");
  const items = meetings.filter((m) => summaries[m.id] || transcripts[m.id]?.length).filter((m) => {
    const s = summaries[m.id]; const hay = [m.title, s?.short, ...(s?.decisions ?? []), ...(s?.actionItems.map((a) => a.task) ?? []), ...(transcripts[m.id]?.map((e) => e.text) ?? [])].join(" ").toLowerCase();
    return hay.includes(q.toLowerCase());
  });
  return (
    <Shell>
      <PageTitle title="The Archive" hint="Search past meetings, their summaries, decisions, tasks and transcripts." />
      <input className={`${field} mb-4 max-w-md`} aria-label="Search the archive" placeholder="Search the archive" value={q} onChange={(e) => setQ(e.target.value)} />
      {items.length ? <ul className="space-y-3">{items.map((m) => { const s = summaries[m.id]; return (
        <li key={m.id} className="surface p-4">
          <div className="flex flex-wrap items-center gap-3"><h2 className="mr-auto font-medium">{m.title}</h2><Link className={btn2} href={`/meeting/${m.id}`}>Open room</Link></div>
          <p className="mt-2 text-sm text-muted">{s ? s.short : `${transcripts[m.id].length} transcript entries. No summary yet.`}</p>
          {s && <p className="mt-2 text-xs text-spectral">{s.decisions.length} decisions · {s.actionItems.filter((a) => !a.done).length} open of {s.actionItems.length} tasks</p>}
        </li>); })}</ul>
        : <Empty title={q ? "Nothing matches" : "The Archive is empty"} text={q ? "Try another word." : "Record or load a transcript in a meeting room and it will be kept here."} />}
    </Shell>
  );
}
