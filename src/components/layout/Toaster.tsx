"use client";
import { useToast } from "@/stores/toast-store";
export function Toaster() {
  const items = useToast((s) => s.items);
  return <div role="status" aria-live="polite" className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">{items.map((t) => <div key={t.id} className="surface-raised rise border-l-2 border-l-spectral px-4 py-3 text-sm shadow-lg">{t.msg}</div>)}</div>;
}
