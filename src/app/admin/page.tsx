"use client";
import { Shell, PageTitle } from "@/components/layout/Shell";
import { useApp } from "@/stores/app-store";
import { useMeta } from "@/stores/meta-store";

export default function Admin() {
  const users = useMeta((s) => s.users); const { meetings, transcripts, summaries } = useApp();
  const entries = Object.values(transcripts).flat();
  const premium = users.filter((u) => u.plan === "premium").length;
  const stats = [["Users", users.length], ["Active", users.filter((u) => u.status === "active").length], ["Meetings", meetings.length], ["Premium", premium]];
  const ai = [["Transcript entries (live)", entries.filter((e) => e.source === "live").length], ["Transcript entries (sample)", entries.filter((e) => e.source === "sample").length], ["Summaries generated", Object.keys(summaries).length]];
  const byStatus = ["live", "upcoming", "past", "cancelled"].map((s) => [s, meetings.filter((m) => m.status === s).length] as const);
  const max = Math.max(1, ...byStatus.map((b) => b[1]));
  return (
    <Shell admin>
      <PageTitle title="The Overseer" hint="Overview of this browser's demo data. Not real telemetry." />
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">{stats.map(([l, n]) => <div key={l} className="surface p-4"><dt className="text-sm text-muted">{l}</dt><dd className="mt-1 font-display text-3xl">{n}</dd></div>)}</dl>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="surface p-5"><h2 className="font-medium">Meetings by status</h2>
          <ul className="mt-4 space-y-3">{byStatus.map(([s, n]) => <li key={s} className="text-sm"><div className="flex justify-between"><span>{s}</span><span className="text-muted">{n}</span></div><div className="mt-1 h-2 rounded bg-lab"><div className="h-2 rounded bg-crimson" style={{ width: `${(n / max) * 100}%` }} /></div></li>)}</ul></section>
        <section className="surface p-5"><h2 className="font-medium">AI feature usage</h2>
          <ul className="mt-4 space-y-2 text-sm">{ai.map(([l, n]) => <li key={l} className="flex justify-between"><span>{l}</span><span className="text-spectral">{n}</span></li>)}</ul>
          <p className="mt-4 text-xs text-muted">Spoken-recap plays are not tracked. Subscription mix: {premium} Premium, {users.length - premium} Free.</p></section>
      </div>
    </Shell>
  );
}
