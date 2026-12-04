"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useApp, NO_ENTRIES, NO_CHAT } from "@/stores/app-store";
import { useAuth } from "@/stores/auth-store";
import { SAMPLE } from "@/data/sample";
import { summarize, answer } from "@/lib/summarize";
import { createRecognizer, ttsSupported } from "@/lib/speech";
import { useMeta } from "@/stores/meta-store";
import { canUse } from "@/lib/plans";
import { btn, btn2, field, fmt } from "@/lib/ui";
import { Frankie } from "@/components/Frankie";
import { Brain } from "@/components/Brain";

const TABS = [["transcript", "Transcript"], ["summary", "Summary"], ["voice", "Spoken recap"], ["chat", "Chat"]] as const;
type Tab = (typeof TABS)[number][0];

export function Panels({ meetingId, userName }: { meetingId: string; userName: string }) {
  const [tab, setTab] = useState<Tab>("transcript");
  return (
    <aside className="surface flex min-h-[30rem] flex-col p-4 lg:sticky lg:top-6 lg:max-h-[calc(100vh-8rem)]">
      <div role="tablist" aria-label="Meeting panels" className="mb-4 flex gap-1 overflow-x-auto border-b border-line">
        {TABS.map(([id, label]) => (
          <button key={id} id={`tab-${id}`} role="tab" aria-selected={tab === id} aria-controls="panel" onClick={() => setTab(id)} className={`-mb-px min-h-11 whitespace-nowrap border-b-2 px-3 text-sm transition ${tab === id ? "border-blood text-ink" : "border-transparent text-muted hover:text-ink"}`}>{label}</button>
        ))}
      </div>
      <div key={tab} id="panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="fade flex min-h-0 flex-1 flex-col">{tab === "transcript" && <TranscriptPanel meetingId={meetingId} userName={userName} />}
      {tab === "summary" && <SummaryPanel meetingId={meetingId} />}
      {tab === "voice" && <VoicePanel meetingId={meetingId} />}
      {tab === "chat" && <ChatPanel meetingId={meetingId} userName={userName} />}</div>
    </aside>
  );
}

function TranscriptPanel({ meetingId, userName }: { meetingId: string; userName: string }) {
  const entries = useApp((s) => s.transcripts[meetingId] ?? NO_ENTRIES);
  const { addEntry, setEntries } = useApp();
  const [status, setStatus] = useState<"idle" | "listening" | "error">("idle");
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const rec = useRef<{ start: () => void; stop: () => void } | null>(null);
  const t0 = useRef(Date.now());
  const endRef = useRef<HTMLLIElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ block: "nearest" }); }, [entries.length]);
  useEffect(() => () => rec.current?.stop(), []);
  const start = () => {
    const r = createRecognizer(
      (text) => addEntry(meetingId, { id: crypto.randomUUID(), meetingId, speaker: userName, atSec: Math.floor((Date.now() - t0.current) / 1000), text, source: "live" }),
      (m) => { setErr(m); setStatus("error"); },
      () => setStatus((s) => (s === "listening" ? "idle" : s)),
    );
    if (!r) { setErr("Speech recognition isn't supported in this browser. Load the sample transcript instead."); setStatus("error"); return; }
    rec.current = r;
    try { r.start(); setStatus("listening"); setErr(""); } catch { setErr("Could not start recognition."); setStatus("error"); }
  };
  const stop = () => { rec.current?.stop(); setStatus("idle"); };
  const shown = entries.filter((e) => (e.speaker + e.text).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="flex flex-1 flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {status === "listening" ? <button className={btn} onClick={stop}>Stop transcription</button> : <button className={btn} onClick={start}>Start live transcription</button>}
        <button className={btn2} onClick={() => setEntries(meetingId, SAMPLE.map((s) => ({ ...s, meetingId, source: "sample" as const })))}>Load sample transcript</button>
      </div>
      <p aria-live="polite" className="text-sm text-muted">{status === "listening" ? "Listening… speak and finished sentences appear below." : status === "error" ? <span className="text-danger">{err}</span> : entries.length ? `${entries.length} entries` : "No transcript yet."}</p>
      <input className={field} placeholder="Search transcript" aria-label="Search transcript" value={q} onChange={(e) => setQ(e.target.value)} />
      <ul className="min-h-0 flex-1 space-y-2 overflow-y-auto" aria-live="polite">
        {shown.map((e) => (
          <li key={e.id} className="rounded-md bg-lab p-3 text-sm">
            <span className="text-muted">{fmt(e.atSec)} · {e.speaker} · </span>
            <span className={e.source === "live" ? "text-ok" : "text-spectral"}>{e.source === "live" ? "live" : "sample"}</span>
            <p className="mt-1">{e.text}</p>
          </li>
        ))}
        {!shown.length && entries.length > 0 && <li className="text-sm text-muted">No entries match &ldquo;{q}&rdquo;.</li>}
        <li ref={endRef} />
      </ul>
    </div>
  );
}

function SummaryPanel({ meetingId }: { meetingId: string }) {
  const entries = useApp((s) => s.transcripts[meetingId] ?? NO_ENTRIES);
  const summary = useApp((s) => s.summaries[meetingId]);
  const { setSummary, toggleItem } = useApp();
  const [q, setQ] = useState("");
  const [reply, setReply] = useState("");
  const [thinking, setThinking] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  if (!entries.length) return <p className="text-sm text-muted">Nothing to summarize yet. Record or load a transcript first.</p>;
  const moments = summary ? entries.filter((e) => summary.decisions.some((d) => e.text.includes(d)) || summary.actionItems.some((a) => a.sourceEntryId === e.id)) : [];
  const gen = () => { setThinking(true); setTimeout(() => { setSummary(summarize(meetingId, entries)); setThinking(false); }, 600); };
  const done = (id: string) => { toggleItem(meetingId, id); setCelebrate(true); setTimeout(() => setCelebrate(false), 1200); };
  return (
    <div className="space-y-4 overflow-y-auto text-sm">
      <div className="flex items-center gap-3">
        <button className={btn} onClick={gen} disabled={thinking}>{thinking ? "Thinking..." : summary ? "Regenerate summary" : "Generate summary"}</button>
        {thinking && <Brain size={40} />}
        {thinking && <Frankie mood="thinking" size={40} />}
        {celebrate && <Frankie mood="celebrate" size={40} />}
      </div>
      {thinking && <p className="text-xs text-muted italic">LET ME BORROW A FEW NEURONS...</p>}
      {summary && (<>
        <p className="text-xs text-spectral">Demo output: generated locally from this transcript by keyword rules. No AI service is used.</p>
        <section><h3 className="font-medium">Short summary</h3><p className="text-muted">{summary.short}</p></section>
        <section><h3 className="font-medium">Detailed summary</h3><p className="text-muted">{summary.detailed}</p></section>
        <section><h3 className="font-medium">Decisions</h3><ul className="list-disc pl-5 text-muted">{summary.decisions.map((d) => <li key={d}>{d}</li>)}{!summary.decisions.length && <li>None found.</li>}</ul></section>
        <section><h3 className="font-medium">Action items</h3>
          <ul className="space-y-1">{summary.actionItems.map((a) => (
            <li key={a.id}><label className="flex min-h-11 items-start gap-2"><input type="checkbox" checked={a.done} onChange={() => done(a.id)} className="mt-1" /><span className={a.done ? "text-muted line-through" : ""}><b>{a.assignee}</b>: {a.task}</span></label></li>
          ))}{!summary.actionItems.length && <li className="text-muted">None found.</li>}</ul></section>
        <section><h3 className="font-medium">Important moments</h3><ul className="text-muted">{moments.map((m) => <li key={m.id}>{fmt(m.atSec)} · {m.speaker}: {m.text}</li>)}</ul></section>
        <section><h3 className="font-medium">Ask about this meeting</h3>
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); setReply(answer(q, entries, summary)); }}>
            <input className={field} aria-label="Question" placeholder="What did we decide?" value={q} onChange={(e) => setQ(e.target.value)} /><button className={btn2}>Ask</button>
          </form>
          {reply && <p className="mt-2 rounded-md bg-lab p-3 text-muted">{reply}</p>}</section>
      </>)}
    </div>
  );
}

function VoicePanel({ meetingId }: { meetingId: string }) {
  const { user, setPlan } = useAuth();
  const summary = useApp((s) => s.summaries[meetingId]);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [persona, setPersona] = useState("Archivist");
  const [voiceIdx, setVoiceIdx] = useState(0);
  const [rate, setRate] = useState(1);
  const [state, setState] = useState<"idle" | "playing" | "paused">("idle");
  useEffect(() => {
    if (!ttsSupported()) return;
    const load = () => setVoices(speechSynthesis.getVoices());
    load(); speechSynthesis.addEventListener("voiceschanged", load);
    return () => { speechSynthesis.removeEventListener("voiceschanged", load); speechSynthesis.cancel(); };
  }, []);
  const voiceOn = useMeta((s) => s.settings.voice);
  if (!voiceOn) return <p className="text-sm text-muted">Spoken recap is switched off in the demo platform settings.</p>;
  if (!user || !canUse(user.plan, "voice-summary")) return (
    <div className="space-y-3 text-sm">
      <h3 className="text-lg font-medium">Spoken recap is a Premium feature</h3>
      <p className="text-muted">Premium plays your meeting summary aloud with three voice personas and speed control. Upgrading here is simulated; no payment is taken.</p>
      <button className={btn} onClick={() => setPlan("premium")}>Upgrade to Premium (demo)</button> <Link className="underline" href="/pricing">Compare plans</Link>
    </div>
  );
  if (!ttsSupported()) return <p className="text-sm text-danger">This browser doesn&apos;t support speech synthesis.</p>;
  if (!summary) return <p className="text-sm text-muted">Generate a summary first. The recap reads that summary aloud.</p>;
  const text = `${summary.short} Decisions. ${summary.decisions.join(" ")} Action items. ${summary.actionItems.map((a) => `${a.assignee}: ${a.task}`).join(" ")}`;
  const pitch = { Archivist: 0.8, Witness: 1, Oracle: 1.25 }[persona] ?? 1;
  const play = () => {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = rate; u.pitch = pitch; if (voices[voiceIdx]) u.voice = voices[voiceIdx];
    u.onend = () => setState("idle"); u.onerror = () => setState("idle");
    speechSynthesis.speak(u); setState("playing");
  };
  return (
    <div className="space-y-3 text-sm">
      <div className="grid gap-3 sm:grid-cols-3">
        <label>Persona<select className={`${field} mt-1`} value={persona} onChange={(e) => setPersona(e.target.value)}>{["Archivist", "Witness", "Oracle"].map((p) => <option key={p} value={p}>The {p}</option>)}</select></label>
        <label>Voice<select className={`${field} mt-1`} value={voiceIdx} onChange={(e) => setVoiceIdx(Number(e.target.value))}>{voices.map((v, i) => <option key={v.name + i} value={i}>{v.name}</option>)}</select></label>
        <label>Speed {rate}x<input type="range" min={0.6} max={1.6} step={0.1} value={rate} onChange={(e) => setRate(Number(e.target.value))} className="mt-3 w-full" /></label>
      </div>
      <div className="flex gap-2">
        <button className={btn} onClick={play}>Play</button>
        <button className={btn2} disabled={state === "idle"} onClick={() => { if (state === "playing") { speechSynthesis.pause(); setState("paused"); } else { speechSynthesis.resume(); setState("playing"); } }}>{state === "paused" ? "Resume" : "Pause"}</button>
        <button className={btn2} disabled={state === "idle"} onClick={() => { speechSynthesis.cancel(); setState("idle"); }}>Stop</button>
      </div>
      <p className="rounded-md bg-lab p-3 text-muted">{text}</p>
    </div>
  );
}

function ChatPanel({ meetingId, userName }: { meetingId: string; userName: string }) {
  const chat = useApp((s) => s.chats[meetingId] ?? NO_CHAT);
  const addChat = useApp((s) => s.addChat);
  const [t, setT] = useState("");
  return (
    <div className="flex flex-1 flex-col gap-3 text-sm">
      <ul className="min-h-0 flex-1 space-y-2 overflow-y-auto">
        {chat.map((c, i) => <li key={i} className="rounded-md bg-lab p-3"><span className="text-muted">{c.who} · {c.at}</span><p>{c.text}</p></li>)}
        {!chat.length && <li className="text-muted">No messages yet. Say something to the room.</li>}
      </ul>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!t.trim()) return; addChat(meetingId, { who: userName, text: t.trim(), at: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }); setT(""); }}>
        <input className={field} aria-label="Message" value={t} onChange={(e) => setT(e.target.value)} placeholder="Type a message" /><button className={btn}>Send</button>
      </form>
    </div>
  );
}
