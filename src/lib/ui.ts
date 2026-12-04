export const btn = "inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-control)] bg-crimson px-4 text-sm font-medium text-ink transition duration-150 hover:bg-[#a02d42] active:scale-[0.98] disabled:opacity-40";
export const btn2 = "inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-line bg-obsidian/40 px-4 text-sm transition duration-150 hover:border-[#4a4357] hover:bg-elevated active:scale-[0.98] disabled:opacity-40";
export const field = "min-h-11 w-full rounded-[var(--radius-control)] border border-line bg-lab px-3 text-sm placeholder:text-muted/70";
export const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
