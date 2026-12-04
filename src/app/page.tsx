import Link from "next/link";
import { SAMPLE } from "@/data/sample";
import { summarize } from "@/lib/summarize";
import { fmt, btn, btn2 } from "@/lib/ui";
import { PLANS } from "@/lib/plans";
import { Pumpkin } from "@/components/BloodVeil";
import { MansionEntry } from "@/components/mansion/MansionEntry";
import { MansionJourney } from "@/components/mansion/MansionJourney";

const entries = SAMPLE.map((e) => ({ ...e, meetingId: "landing", source: "sample" as const }));
const sum = summarize("landing", entries);
const steps = [
  ["Listen", "Live transcription in your browser, or a labelled sample transcript. Every line is timestamped and searchable."],
  ["Recover", "Decisions, action items and key moments pulled from the words, with no AI service involved."],
  ["Speak", "Premium voices read the summary back, with speed and voice control."],
];

export default function Home() {
  return (
    <div>
      <MansionEntry />
      <MansionJourney />

      <section className="border-y border-line bg-lab/60">
        <div className="mx-auto grid min-h-[60svh] max-w-6xl items-center gap-px px-6 md:grid-cols-3">
          {steps.map(([t, d], i) => (
            <div key={t} className="py-10 md:px-8 md:first:pl-0" data-enter={String(i + 1) as "1" | "2" | "3"}>
              <h2 className="font-display text-2xl">{t}</h2>
              <p className="mt-3 text-sm text-muted">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid min-h-[80svh] max-w-6xl items-center gap-12 px-6 py-24 lg:grid-cols-2">
        <div data-enter>
          <h2 className="font-display text-4xl">From a sentence to a task</h2>
          <p className="mt-4 max-w-md text-muted">This is the summarizer running on the sample transcript, right now. Decisions and owners come straight from what was said.</p>
        </div>
        <div className="space-y-3 text-sm" data-enter="2">
          <div className="surface p-4 link-card">
            <p className="text-xs text-muted">Decision</p>
            <p className="mt-1">{sum.decisions[0]}</p>
          </div>
          {sum.actionItems.slice(0, 3).map((a) => (
            <div key={a.id} className="surface flex gap-3 p-4 link-card">
              <span className="mt-0.5 size-4 shrink-0 rounded border border-line" aria-hidden />
              <p><b className="text-spectral">{a.assignee}</b> · {a.task}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto min-h-[70svh] max-w-6xl px-6 py-24 flex flex-col justify-center">
        <h2 className="font-display text-4xl">Premium gives the meeting a voice</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {(["free", "premium"] as const).map((id, i) => (
            <div key={id} className={`surface p-6 link-card ${id === "premium" ? "border-spectral/40" : ""}`} data-enter={String(i + 1) as "1" | "2"}>
              <div className="flex items-baseline justify-between">
                <h3 className="text-lg font-medium">{PLANS[id].name}</h3>
                <p className="font-display text-2xl">${PLANS[id].priceUsd}<span className="font-sans text-sm text-muted">/mo</span></p>
              </div>
              <ul className="mt-4 space-y-1.5 text-sm text-muted">
                {PLANS[id].features.slice(0, 5).map((f) => <li key={f}>{f}</li>)}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-muted">Upgrades are simulated. No payment is taken.</p>
      </section>

      <section className="border-t border-line py-24 text-center">
        <h2 className="font-display text-4xl">Start a meeting. Keep what was said.</h2>
        <div className="mt-8 flex justify-center gap-3">
          <Link className={btn} href="/signup">Create a demo account</Link>
          <Link className={btn2} href="/login">Log in</Link>
        </div>
      </section>

      <footer className="border-t border-line px-6 py-8 text-sm text-muted">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2">
          <span className="mr-auto flex items-center gap-2 font-display text-ink"><Pumpkin size={24} />Frankenstein</span>
          <Link className="link" href="/features">Features</Link>
          <Link className="link" href="/pricing">Pricing</Link>
          <Link className="link" href="/login">Log in</Link>
          <span>Kiroween 2026 prototype</span>
        </div>
      </footer>
    </div>
  );
}