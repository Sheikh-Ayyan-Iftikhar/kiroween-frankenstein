"use client";
import { useState } from "react";
import { Shell, PageTitle, Empty } from "@/components/layout/Shell";
import { Row } from "@/components/meeting/Row";
import { useApp } from "@/stores/app-store";
import { btn2 } from "@/lib/ui";

const key = (d: Date) => d.toLocaleDateString("en-CA");
export default function Calendar() {
  const meetings = useApp((s) => s.meetings);
  const [cur, setCur] = useState(() => { const d = new Date(); d.setDate(1); return d; });
  const [sel, setSel] = useState(key(new Date()));
  const days = new Date(cur.getFullYear(), cur.getMonth() + 1, 0).getDate();
  const lead = cur.getDay();
  const by = (k: string) => meetings.filter((m) => key(new Date(m.startsAt)) === k);
  const shift = (n: number) => setCur(new Date(cur.getFullYear(), cur.getMonth() + n, 1));
  return (
    <Shell>
      <PageTitle title="Calendar" hint="Pick a day to see its meetings." />
      <div className="mb-3 flex items-center gap-2"><button className={btn2} aria-label="Previous month" onClick={() => shift(-1)}>‹</button><h2 className="w-44 text-center font-medium">{cur.toLocaleString([], { month: "long", year: "numeric" })}</h2><button className={btn2} aria-label="Next month" onClick={() => shift(1)}>›</button></div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted">{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <span key={d}>{d}</span>)}</div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {Array.from({ length: lead }).map((_, i) => <span key={"b" + i} />)}
        {Array.from({ length: days }).map((_, i) => {
          const k = key(new Date(cur.getFullYear(), cur.getMonth(), i + 1)); const n = by(k).length;
          return <button key={k} onClick={() => setSel(k)} aria-pressed={sel === k} aria-label={`${k}, ${n} meetings`} className={`min-h-12 rounded-md border text-sm transition ${sel === k ? "border-spectral bg-elevated" : "border-line hover:bg-obsidian"}`}>{i + 1}{n > 0 && <span className="mx-auto mt-1 block h-1.5 w-1.5 rounded-full bg-crimson" />}</button>;
        })}
      </div>
      <h2 className="mb-2 mt-8 text-sm text-muted">{sel}</h2>
      {by(sel).length ? <ul className="space-y-3">{by(sel).map((m) => <Row key={m.id} m={m} />)}</ul> : <Empty title="No meetings this day" text="Create one from the overview page." />}
    </Shell>
  );
}
