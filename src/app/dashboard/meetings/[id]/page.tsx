"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Shell, PageTitle } from "@/components/layout/Shell";
import { useApp } from "@/stores/app-store";
import { useToast } from "@/stores/toast-store";
import { btn, btn2, field } from "@/lib/ui";
import type { Meeting } from "@/types";

function Form({ m }: { m: Meeting }) {
  const { updateMeeting, deleteMeeting } = useApp(); const push = useToast((s) => s.push); const router = useRouter();
  const [t, setT] = useState(m.title); const [d, setD] = useState(m.description);
  const [w, setW] = useState(new Date(new Date(m.startsAt).getTime() - new Date(m.startsAt).getTimezoneOffset() * 6e4).toISOString().slice(0, 16));
  const [dur, setDur] = useState(m.durationMin); const [priv, setPriv] = useState(m.privacy); const [confirm, setConfirm] = useState(false);
  return (
    <form className="surface max-w-xl space-y-3 p-5" onSubmit={(e) => { e.preventDefault(); if (!t.trim()) return; updateMeeting(m.id, { title: t.trim(), description: d, startsAt: new Date(w).toISOString(), durationMin: dur, privacy: priv }); push("Meeting saved"); }}>
      <label className="block text-sm">Title<input className={`${field} mt-1`} value={t} onChange={(e) => setT(e.target.value)} required /></label>
      <label className="block text-sm">Description<textarea className={`${field} mt-1`} rows={3} value={d} onChange={(e) => setD(e.target.value)} /></label>
      <label className="block text-sm">Date and time<input type="datetime-local" className={`${field} mt-1`} value={w} onChange={(e) => setW(e.target.value)} /></label>
      <label className="block text-sm">Duration (minutes)<input type="number" min={5} className={`${field} mt-1`} value={dur} onChange={(e) => setDur(Number(e.target.value))} /></label>
      <label className="block text-sm">Privacy<select className={`${field} mt-1`} value={priv} onChange={(e) => setPriv(e.target.value as Meeting["privacy"])}><option value="invite-only">Invite only</option><option value="public">Public link</option></select></label>
      <div className="flex flex-wrap gap-2">
        <button className={btn}>Save changes</button>
        <Link className={btn2} href={`/meeting/${m.id}`}>Open room</Link>
        {m.status === "upcoming" && <button type="button" className={btn2} onClick={() => { updateMeeting(m.id, { status: "cancelled" }); push("Meeting cancelled"); }}>Cancel meeting</button>}
        {!confirm ? <button type="button" className={btn2} onClick={() => setConfirm(true)}>Delete</button>
          : <span role="alertdialog" aria-label="Confirm delete" className="flex items-center gap-2 text-sm">Delete this meeting?<button type="button" className={btn} onClick={() => { deleteMeeting(m.id); push("Meeting deleted"); router.push("/dashboard"); }}>Yes, delete</button><button type="button" className={btn2} onClick={() => setConfirm(false)}>Keep</button></span>}
      </div>
    </form>
  );
}
export default function Details() {
  const { id } = useParams<{ id: string }>();
  const m = useApp((s) => s.meetings.find((x) => x.id === id));
  return <Shell>{m ? <><PageTitle title="Meeting details" hint={`ID ${m.id} · ${m.status}`} /><Form key={m.id + m.status} m={m} /></> : <p>Meeting not found. <Link className="underline" href="/dashboard">Back to meetings</Link></p>}</Shell>;
}
