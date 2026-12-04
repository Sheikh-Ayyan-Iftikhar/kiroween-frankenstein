"use client";
import { Shell, PageTitle, Empty } from "@/components/layout/Shell";
import { useApp } from "@/stores/app-store";
import { useAuth } from "@/stores/auth-store";
import { useMeta } from "@/stores/meta-store";
import { useToast } from "@/stores/toast-store";
import { btn, btn2 } from "@/lib/ui";

export default function Invitations() {
  const { invites, setInvite } = useMeta(); const meetings = useApp((s) => s.meetings); const user = useAuth((s) => s.user); const push = useToast((s) => s.push);
  const sent = meetings.filter((m) => m.hostId === user?.id);
  return (
    <Shell>
      <PageTitle title="Invitations" hint="Received invitations are demo data. Sent links open rooms on this device only." />
      <h2 className="mb-2 text-sm text-muted">Received</h2>
      {invites.length ? <ul className="space-y-3">{invites.map((i) => (
        <li key={i.id} className="surface flex flex-wrap items-center gap-3 p-4">
          <div className="mr-auto"><p className="font-medium">{i.title}</p><p className="text-sm text-muted">From {i.from} · {new Date(i.when).toLocaleDateString()}</p></div>
          {i.status === "pending" ? <><button className={btn} onClick={() => { setInvite(i.id, "accepted"); push("Invitation accepted"); }}>Accept</button><button className={btn2} onClick={() => { setInvite(i.id, "declined"); push("Invitation declined"); }}>Decline</button></>
            : <span className={i.status === "accepted" ? "text-ok" : "text-muted"}>{i.status}</span>}
        </li>))}</ul> : <Empty title="No invitations" text="Invitations from teammates appear here." />}
      <h2 className="mb-2 mt-8 text-sm text-muted">Sent</h2>
      {sent.length ? <ul className="space-y-3">{sent.map((m) => (
        <li key={m.id} className="surface flex flex-wrap items-center gap-3 p-4"><span className="mr-auto">{m.title}</span>
          <button className={btn2} onClick={async () => { await navigator.clipboard.writeText(`${location.origin}/meeting/${m.id}`); push("Invite link copied"); }}>Copy link</button></li>))}</ul>
        : <Empty title="You haven't invited anyone" text="Create a meeting, then copy its link from the overview." />}
    </Shell>
  );
}
