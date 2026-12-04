"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Video, VideoOff, ScreenShare, PhoneOff, Download } from "lucide-react";
import { Shell } from "@/components/layout/Shell";
import { Frankie } from "@/components/Frankie";
import { Panels } from "@/components/meeting/Panels";
import { MeetingBackdrop } from "@/components/mansion/MeetingBackdrop";
import { useApp, NO_ENTRIES } from "@/stores/app-store";
import { useAuth } from "@/stores/auth-store";
import { useToast } from "@/stores/toast-store";
import { apiJoinMeeting, apiUploadChunk, apiEndMeeting, apiReportPdfUrl } from "@/lib/meetings-api";

const round = "flex size-11 items-center justify-center gap-2 rounded-full border transition duration-150 active:scale-95 sm:w-auto sm:px-4";

export default function Room() {
  const { meetingId } = useParams<{ meetingId: string }>();
  const router = useRouter(); const push = useToast((s) => s.push);
  const meeting = useApp((s) => s.meetings.find((m) => m.id === meetingId));
  const entries = useApp((s) => s.transcripts[meetingId] ?? NO_ENTRIES);
  const setStatus = useApp((s) => s.setStatus);
  const user = useAuth((s) => s.user);
  const [mic, setMic] = useState(true); const [cam, setCam] = useState(false); const [share, setShare] = useState(false);
  const [chamber, setChamber] = useState(true);
  const [reportUrl, setReportUrl] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);

  // Join meeting & setup recording on mount
  useEffect(() => {
    const userName = user?.name || "Host";
    apiJoinMeeting(meetingId, userName)
      .then((bm) => {
        setStatus(meetingId, bm.status === "live" ? "live" : "upcoming");
      })
      .catch(() => {});

    // Start audio recording if supported and user has mic on
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: true })
        .then((stream) => {
          audioStreamRef.current = stream;
          try {
            const recorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
            mediaRecorderRef.current = recorder;
            recorder.ondataavailable = async (e) => {
              if (e.data && e.data.size > 0) {
                try {
                  await apiUploadChunk(meetingId, userName, e.data);
                } catch {
                  // Ignore chunk upload error if backend offline
                }
              }
            };
            recorder.start(10000); // 10 second chunks
          } catch {
            // mimeType not supported or recorder error
          }
        })
        .catch(() => {
          // Microphone access denied or not available
        });
    }

    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        try { mediaRecorderRef.current.stop(); } catch {}
      }
      if (audioStreamRef.current) {
        audioStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, [meetingId, user]);

  const endMeetingAction = async () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      try { mediaRecorderRef.current.stop(); } catch {}
    }
    try {
      await apiEndMeeting(meetingId, true);
      setStatus(meetingId, "past");
      setReportUrl(apiReportPdfUrl(meetingId));
      push("Meeting ended. Report generating on backend.");
    } catch {
      setStatus(meetingId, "past");
      push("Meeting ended locally.");
    }
    router.push("/dashboard");
  };

  // Active speaker highlight
  const [active, setActive] = useState<string | null>(null);
  const prev = useRef(entries.length);
  useEffect(() => {
    const grew = entries.length > prev.current; prev.current = entries.length;
    if (!grew) return;
    setActive(entries[entries.length - 1].speaker);
    const t = setTimeout(() => setActive(null), 4000);
    return () => clearTimeout(t);
  }, [entries]);

  if (!meeting) return <Shell><p>This meeting doesn&apos;t exist on this device.</p><Link className="link" href="/dashboard">Back to meetings</Link></Shell>;
  
  const speaking = active;
  const people = [{ n: user?.name.split(" ")[0] ?? "You", host: true, mic, cam, me: true }, ...["Ari", "Noor", "Dev"].map((n, i) => ({ n, host: false, mic: i !== 1, cam: i === 0, me: false }))];
  const tone = (on: boolean) => `${round} ${on ? "border-line bg-obsidian hover:bg-elevated" : "border-crimson/50 bg-crimson/20 text-ink hover:bg-crimson/30"}`;
  const live = meeting.status === "live";

  return (
    <Shell>
      {chamber && <MeetingBackdrop />}
      <div className="meeting-content">
      <header className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="mr-auto min-w-0">
          <h1 className="blood-heading truncate font-display text-2xl">{meeting.title}</h1>
          <p className="mt-0.5 flex items-center gap-2 text-sm text-muted">
            <span className={`size-2 rounded-full ${live ? "bg-ok" : "bg-muted"}`} aria-hidden />
            {meeting.status} · {meeting.durationMin} min · ID {meeting.id}
          </p>
        </div>
        {reportUrl && (
          <a href={reportUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 rounded-md bg-blood px-3 py-1.5 text-xs text-ink hover:bg-[#a02d42]">
            <Download size={14} /> Download PDF Report
          </a>
        )}
        <button
          type="button"
          className="min-h-11 rounded-md border border-line bg-obsidian px-3 text-xs text-muted transition hover:border-blood/50 hover:text-ink"
          aria-pressed={chamber}
          onClick={() => setChamber(!chamber)}
        >
          Chamber view {chamber ? "on" : "off"}
        </button>
      </header>
      {live && (
        <div className="mb-4 flex items-center gap-3 rounded-md border border-blood/40 bg-blood/5 px-3 py-2">
          <Frankie mood="thinking" size={36} />
          <span className="font-mono text-xs tracking-[0.2em] text-blood">BACKEND RECORDING & AI PIPELINE ACTIVE</span>
        </div>
      )}
      {share && <p role="status" className="mb-3 rounded-md border border-line bg-obsidian px-3 py-2 text-sm text-muted">Screen share is on (simulated).</p>}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_26rem]">
        <section aria-label="Participants" className="min-w-0">
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {people.map((p) => {
              const on = speaking === p.n;
              return (
                <li key={p.n} className={`surface relative flex aspect-video items-center justify-center overflow-hidden transition-shadow duration-200 ${on ? "ring-2 ring-blood" : ""}`}>
                  {p.cam && <div className="absolute inset-0 bg-gradient-to-br from-elevated to-void" aria-hidden />}
                  <span className="relative flex size-16 items-center justify-center rounded-full border border-line bg-elevated font-display text-2xl">{p.n[0]}</span>
                  {p.cam && <span className="absolute right-3 top-3 text-[11px] text-muted">Simulated camera</span>}
                  {on && <span className="bars absolute left-3 top-3 flex h-3.5 items-end gap-0.5" aria-hidden><span /><span /><span /></span>}
                  <span className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5 rounded-md bg-void/75 px-2 py-1 text-sm backdrop-blur">
                    {p.mic ? <Mic size={13} aria-label="Microphone on" /> : <MicOff size={13} className="text-danger" aria-label="Microphone off" />}
                    {p.n}{p.me ? " (you)" : ""}{p.host && <span className="ml-1 rounded bg-elevated px-1.5 text-[10px] text-muted">Host</span>}{on && <span className="sr-only"> is speaking</span>}
                  </span>
                </li>
              );
            })}
          </ul>
          <div role="toolbar" aria-label="Meeting controls" className="surface-raised sticky bottom-4 z-10 mx-auto mt-5 flex w-fit items-center gap-2 rounded-full border border-line bg-lab/95 p-2 backdrop-blur">
            <button className={tone(mic)} aria-pressed={mic} aria-label={mic ? "Mute microphone" : "Unmute microphone"} onClick={() => { setMic(!mic); push(mic ? "Microphone muted" : "Microphone on"); }}>{mic ? <Mic size={18} /> : <MicOff size={18} />}</button>
            <button className={tone(cam)} aria-pressed={cam} aria-label={cam ? "Turn camera off" : "Turn camera on"} onClick={() => setCam(!cam)}>{cam ? <Video size={18} /> : <VideoOff size={18} />}</button>
            <button className={tone(!share)} aria-pressed={share} aria-label={share ? "Stop screen share" : "Share screen"} onClick={() => setShare(!share)}><ScreenShare size={18} /><span className="hidden text-sm sm:inline">{share ? "Stop sharing" : "Share"}</span></button>
            <span className="mx-1 h-6 w-px bg-line" aria-hidden />
            <Link className={`${round} border-line bg-obsidian hover:bg-elevated`} href="/dashboard" aria-label="Leave meeting"><PhoneOff size={18} /><span className="hidden text-sm sm:inline">Leave</span></Link>
            <button className={`${round} border-transparent bg-crimson text-sm hover:bg-[#a02d42] sm:px-4`} onClick={endMeetingAction}>End<span className="hidden sm:inline"> meeting</span></button>
          </div>
        </section>
        <Panels meetingId={meeting.id} userName={user?.name || "Host"} />
      </div>
      </div>
    </Shell>
  );
}
