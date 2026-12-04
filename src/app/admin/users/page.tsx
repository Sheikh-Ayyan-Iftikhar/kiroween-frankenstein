"use client";
import { useState } from "react";
import { Shell, PageTitle } from "@/components/layout/Shell";
import { useMeta } from "@/stores/meta-store";
import { useToast } from "@/stores/toast-store";
import { btn2, field } from "@/lib/ui";

export default function Users() {
  const { users, patchUser } = useMeta(); const push = useToast((s) => s.push);
  const [q, setQ] = useState(""); const [f, setF] = useState("all");
  const shown = users.filter((u) => (u.name + u.email).toLowerCase().includes(q.toLowerCase()) && (f === "all" || u.status === f || u.plan === f));
  return (
    <Shell admin>
      <PageTitle title="Users" hint="Changes apply to demo data and take effect the next time that user logs in." />
      <div className="mb-4 flex gap-2"><input className={field} aria-label="Search users" placeholder="Search users" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className={`${field} w-40`} aria-label="Filter" value={f} onChange={(e) => setF(e.target.value)}>{["all", "active", "suspended", "free", "premium"].map((o) => <option key={o}>{o}</option>)}</select></div>
      <div className="surface overflow-x-auto"><table className="w-full text-left text-sm">
        <thead className="text-muted"><tr><th className="p-3">User</th><th>Role</th><th>Plan</th><th>Status</th><th className="pr-3 text-right">Actions</th></tr></thead>
        <tbody>{shown.map((u) => (
          <tr key={u.id} className="border-t border-line"><td className="p-3"><p>{u.name}</p><p className="text-muted">{u.email}</p></td><td>{u.role}</td>
            <td><select aria-label={`Plan for ${u.name}`} className={`${field} w-28`} value={u.plan} onChange={(e) => { patchUser(u.id, { plan: e.target.value as "free" | "premium" }); push(`${u.name} is now on ${e.target.value}`); }}><option>free</option><option>premium</option></select></td>
            <td className={u.status === "active" ? "text-ok" : "text-danger"}>{u.status}</td>
            <td className="pr-3 text-right">{u.role === "admin" ? <span className="text-muted">Protected</span> : <button className={btn2} onClick={() => { const s = u.status === "active" ? "suspended" : "active"; patchUser(u.id, { status: s }); push(`${u.name} ${s === "active" ? "activated" : "suspended"}`); }}>{u.status === "active" ? "Suspend" : "Activate"}</button>}</td></tr>))}
          {!shown.length && <tr><td colSpan={5} className="p-6 text-center text-muted">No users match.</td></tr>}</tbody></table></div>
    </Shell>
  );
}
