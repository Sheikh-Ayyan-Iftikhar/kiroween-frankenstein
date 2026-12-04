import Link from "next/link";
const items = [
  ["Transcript", "Live browser speech-to-text where supported, or a labelled sample transcript. Searchable and timestamped."],
  ["Summary", "Short and detailed summaries, decisions, action items and key moments, processed locally from the transcript."],
  ["Questions", "Ask what was decided or who owns what. Answers come from the transcript, not a model."],
  ["Spoken recap", "Premium. Hear the summary through your browser's voices, with speed and voice controls."],
];
export default function Features() {
  return (
    <section className="mx-auto max-w-3xl px-6 py-20">
      <Link href="/" className="font-display text-xl">Frankenstein</Link>
      <h1 className="blood-heading mt-8 font-display text-4xl">What Frankenstein does</h1>
      <dl className="mt-10 space-y-6">{items.map(([t, d], i) => <div key={t} className="surface p-5 link-card" data-enter={String(i + 1)}><dt className="font-medium text-spectral">{t}</dt><dd className="mt-1 text-muted">{d}</dd></div>)}</dl>
      <Link href="/pricing" className="link mt-8 inline-block">See plans</Link>
    </section>
  );
}
