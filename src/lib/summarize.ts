import type { TranscriptEntry, ActionItem, Summary } from "@/types";
import { fmt } from "./ui";

const sentences = (t: string) => t.split(/(?<=[.!?])\s+/).filter(Boolean);

// Deterministic local processing: keyword rules over the transcript. No AI service.
export function summarize(meetingId: string, entries: TranscriptEntry[]): Summary {
  const all = entries.flatMap((e) => sentences(e.text).map((s) => ({ s, e })));
  const speakers = [...new Set(entries.map((e) => e.speaker))];
  const decisions = all.filter((x) => /\b(decided|agreed|approved|final)\b/i.test(x.s)).map((x) => x.s);
  const actionItems: ActionItem[] = all
    .filter((x) => /\b(will|i'll|needs? to)\b/i.test(x.s) && /\b(send|write|prepare|review|fix|schedule|update|draft|share|book|finish|ship)\b/i.test(x.s))
    .map((x, i) => {
      const m = x.s.match(/^([A-Z][a-z]+) will\b/);
      return { id: `${meetingId}-a${i}`, task: x.s, assignee: m && speakers.includes(m[1]) ? m[1] : x.e.speaker, done: false, sourceEntryId: x.e.id };
    });
  const last = entries.at(-1)?.atSec ?? 0;
  const short = `${speakers.length} participant${speakers.length === 1 ? "" : "s"} spoke for about ${Math.max(1, Math.round(last / 60))} minute(s). Found ${decisions.length} decision(s) and ${actionItems.length} action item(s). ${decisions[0] ?? ""}`.trim();
  return {
    meetingId, short, decisions, actionItems,
    detailed: entries.map((e) => `${e.speaker} (${fmt(e.atSec)}): ${sentences(e.text)[0]}`).join(" "),
    points: entries.map((e) => `${e.speaker}: ${sentences(e.text)[0]}`).slice(0, 6),
    generatedAt: new Date().toISOString(), origin: "demo-local-processing",
  };
}

export function answer(q: string, entries: TranscriptEntry[], s: Summary): string {
  if (/decid|decision/i.test(q)) return s.decisions.length ? s.decisions.join(" ") : "No decisions were found in the transcript.";
  if (/task|assign|action|who/i.test(q)) return s.actionItems.length ? s.actionItems.map((a) => `${a.assignee}: ${a.task}`).join(" ") : "No action items were found.";
  if (/deadline|due|when/i.test(q)) {
    const d = entries.flatMap((e) => sentences(e.text)).filter((x) => /deadline|friday|monday|tuesday|wednesday|thursday|by /i.test(x));
    return d.length ? d.join(" ") : "No dates were mentioned.";
  }
  const words = q.toLowerCase().split(/\W+/).filter((w) => w.length > 3);
  const best = entries.flatMap((e) => sentences(e.text)).map((x) => ({ x, n: words.filter((w) => x.toLowerCase().includes(w)).length })).sort((a, b) => b.n - a.n)[0];
  return best && best.n ? best.x : s.short;
}
