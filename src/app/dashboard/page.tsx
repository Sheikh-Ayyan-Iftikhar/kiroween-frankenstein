"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Shell, PageTitle, Empty } from "@/components/layout/Shell";
import { Row } from "@/components/meeting/Row";
import { useApp } from "@/stores/app-store";
import { useAuth } from "@/stores/auth-store";
import { useMeta } from "@/stores/meta-store";
import { useToast } from "@/stores/toast-store";
import { btn, btn2, field } from "@/lib/ui";
import { Frankie } from "@/components/Frankie";
import { apiListMeetings, apiCreateMeeting, apiJoinMeeting, BackendMeeting } from "@/lib/meetings-api";
import type { Meeting } from "@/types";

function backendToFrontend(bm: BackendMeeting): Meeting {
  let status: Meeting["status"] = "upcoming";
  if (bm.status === "live") status = "live";
  else if (bm.status === "ended") status = "past";
  else if (bm.status === "cancelled") status = "cancelled";
  else if (bm.status === "scheduled") status = "upcoming";

  return {
    id: bm.id,
    title: bm.title,
    description: `Host: ${bm.host_name} | Report: ${bm.report_status}`,
    startsAt: bm.started_at || bm.created_at,
    durationMin: 30,
    type: "other",
    privacy: "invite-only",
    aiAssistant: true,
    hostId: bm.host_name,
    participantIds: bm.participants,
    status,
  };
}

export default function Dashboard() {
  const router = useRouter();
  const { meetings, summaries, transcripts, addMeeting, setStatus } = useApp();
  const user = useAuth((s) => s.user);
  const { meetingLimit } = useMeta((s) => s.settings);
  const aiDefault = useMeta((s) => s.prefs.aiDefault);
  const push = useToast((s) => s.push);
  const [q, setQ] = useState(""); const [f, setF] = useState("all");
  const [title, setTitle] = useState(""); const [when, setWhen] = useState(""); const [dur, setDur] = useState(30); const [ai, setAi] = useState(aiDefault);

  // Sync meetings from backend on mount
  useEffect(() => {
    apiListMeetings()
      .then((res) => {
        const mapped = res.map(backendToFrontend);
        // Replace or merge meetings in store
        mapped.forEach((m) => {
          const exists = meetings.find((x) => x.id === m.id);
          if (!exists) addMeeting(m);
          else setStatus(m.id, m.status);
        });
      })
      .catch(() => {
        // Fallback to local store if backend is unreachable
      });
  }, []);

  const create = async (instant: boolean) => {
    if (!user || (!instant && !title.trim())) return;
    if (meetings.length >= meetingLimit) return push(`Meeting limit reached (${meetingLimit}). An admin can raise it in platform settings.`);
    
    try {
      const meetingTitle = title.trim() || (instant ? "Instant meeting" : "Scheduled meeting");
      const bm = await apiCreateMeeting(meetingTitle, user.name);
      const frontendMeeting = backendToFrontend(bm);
      addMeeting(frontendMeeting);

      if (instant) {
        await apiJoinMeeting(bm.id, user.name);
        push("Instant meeting started");
        router.push(`/meeting/${bm.id}`);
      } else {
        push("Meeting created successfully on backend");
        setTitle(""); setWhen("");
      }
    } catch (err) {
      push("Failed to connect to meeting backend. Created locally.");
      const id = `m-${Math.random().toString(36).slice(2, 8)}`;
      addMeeting({ id, title: title.trim() || "Instant meeting", description: "", startsAt: instant || !when ? new Date().toISOString() : new Date(when).toISOString(), durationMin: dur, type: "other", privacy: "invite-only", aiAssistant: ai, hostId: user.id, participantIds: [], status: instant ? "live" : "upcoming" });
      if (instant) router.push(`/meeting/${id}`);
      setTitle(""); setWhen("");
    }
  };

  const shown = meetings.filter((m) => m.title.toLowerCase().includes(q.toLowerCase()) && (f === "all" || m.status === f));
  const upcoming = shown.filter((m) => m.status === "upcoming" || m.status === "live");
  const recent = shown.filter((m) => m.status === "past" || m.status === "cancelled");
  const open = Object.values(summaries).flatMap((s) => s.actionItems).filter((a) => !a.done).length;
  const stats = [["Meetings", meetings.length], ["Upcoming", meetings.filter((m) => m.status === "upcoming").length], ["Transcripts", Object.keys(transcripts).length], ["Open action items", open]];
  return (
    <Shell>
      <div className="mb-6 flex items-center gap-4">
        <Frankie mood="idle" size={56} />
        <div>
          <h1 className="blood-heading font-display text-3xl">THE EXPERIMENT NEVER ENDS.</h1>
          <p className="mt-1 text-sm text-muted">Every meeting leaves something behind.</p>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">{stats.map(([l, n]) => <div key={l} className="surface p-4"><dt className="text-sm text-muted">{l}</dt><dd className="mt-1 font-display text-3xl">{n}</dd></div>)}</dl>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_2fr]">
        <form className="surface h-fit space-y-3 p-5" onSubmit={(e) => { e.preventDefault(); create(false); }}>
          <h2 className="text-lg font-medium">New meeting</h2>
          <label className="block text-sm">Title<input className={`${field} mt-1`} value={title} onChange={(e) => setTitle(e.target.value)} required /></label>
          <label className="block text-sm">Date and time<input type="datetime-local" className={`${field} mt-1`} value={when} onChange={(e) => setWhen(e.target.value)} /></label>
          <label className="block text-sm">Duration (minutes)<input type="number" min={5} className={`${field} mt-1`} value={dur} onChange={(e) => setDur(Number(e.target.value))} /></label>
          <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={ai} onChange={(e) => setAi(e.target.checked)} /> AI assistant on</label>
          <div className="flex flex-wrap gap-2"><button className={btn} type="submit">Create meeting</button><button className={btn2} type="button" onClick={() => create(true)}>Start instant meeting</button></div>
        </form>
        <div>
          <div className="mb-4 flex gap-2">
            <input className={field} aria-label="Search meetings" placeholder="Search meetings" value={q} onChange={(e) => setQ(e.target.value)} />
            <select className={`${field} w-40`} aria-label="Filter by status" value={f} onChange={(e) => setF(e.target.value)}>{["all", "live", "upcoming", "past", "cancelled"].map((o) => <option key={o}>{o}</option>)}</select>
          </div>
          <h2 className="mb-2 text-sm text-muted">Upcoming and live</h2>
          {upcoming.length ? <ul className="space-y-3">{upcoming.map((m) => <Row key={m.id} m={m} />)}</ul> : <Empty title="Nothing scheduled" text="Create a meeting on the left, or start an instant one." />}
          <h2 className="mb-2 mt-8 text-sm text-muted">Recent</h2>
          {recent.length ? <ul className="space-y-3">{recent.map((m) => <Row key={m.id} m={m} />)}</ul> : <Empty title="No past meetings yet" text="Meetings you end appear here, with their summaries in The Archive." />}
        </div>
      </div>
    </Shell>
  );
}
