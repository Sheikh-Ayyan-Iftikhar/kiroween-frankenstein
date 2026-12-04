"use client";
import { Shell, PageTitle } from "@/components/layout/Shell";
import { useMeta } from "@/stores/meta-store";
import { field } from "@/lib/ui";

export default function AdminSettings() {
  const { settings, setSettings } = useMeta();
  return (
    <Shell admin>
      <PageTitle title="Platform settings" hint="Demo settings. Both are enforced in this prototype." />
      <div className="surface max-w-xl space-y-5 p-5">
        <label className="block text-sm">Meeting limit per browser<input type="number" min={1} className={`${field} mt-1 w-32`} value={settings.meetingLimit} onChange={(e) => setSettings({ meetingLimit: Math.max(1, Number(e.target.value)) })} /><span className="mt-1 block text-muted">Creating a meeting past this number is blocked.</span></label>
        <label className="flex min-h-11 items-start gap-3 text-sm"><input type="checkbox" className="mt-1" checked={settings.voice} onChange={(e) => setSettings({ voice: e.target.checked })} /><span>Spoken recap enabled<span className="block text-muted">When off, nobody can use the premium voice feature.</span></span></label>
      </div>
    </Shell>
  );
}
