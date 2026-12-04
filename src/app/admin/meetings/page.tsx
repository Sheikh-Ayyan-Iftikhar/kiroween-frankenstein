"use client";
import { Shell, PageTitle } from "@/components/layout/Shell";
import { useApp } from "@/stores/app-store";
import { useMeta } from "@/stores/meta-store";
import { useToast } from "@/stores/toast-store";
import { btn2 } from "@/lib/ui";

export default function AdminMeetings() {
  const { meetings, transcripts, summaries, setStatus } = useApp(); const users = useMeta((s) => s.users); const push = useToast((s) => s.push);
  return (
    <Shell admin>
      <PageTitle title="Meetings" hint="Every meeting stored in this browser." />
      <div className="surface overflow-x-auto"><table className="w-full text-left text-sm">
        <thead className="text-muted"><tr><th className="p-3">Meeting</th><th>Host</th><th>Status</th><th>Transcript</th><th>Summary</th><th className="pr-3 text-right">Action</th></tr></thead>
        <tbody>{meetings.map((m) => (
          <tr key={m.id} className="border-t border-line"><td className="p-3"><p>{m.title}</p><p className="text-muted">{new Date(m.startsAt).toLocaleString()} · {m.durationMin} min</p></td>
            <td>{users.find((u) => u.id === m.hostId)?.name ?? "Unknown"}</td><td>{m.status}</td><td>{transcripts[m.id]?.length ?? 0} entries</td><td>{summaries[m.id] ? "Generated" : "None"}</td>
            <td className="pr-3 text-right">{m.status === "upcoming" || m.status === "live" ? <button className={btn2} onClick={() => { setStatus(m.id, "cancelled"); push("Meeting cancelled"); }}>Cancel</button> : <span className="text-muted">Closed</span>}</td></tr>))}</tbody></table></div>
    </Shell>
  );
}
