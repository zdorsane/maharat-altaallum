"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, X } from "lucide-react";
import { fmt } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

/** Observations ticked on the home page ("area.item" keys). Kept in the browser so they survive sign-up and reach the difficulty form. */
export const OBS_KEY = "afaq-obs";

export function readObservations(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(OBS_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((k) => typeof k === "string" && /^\d\.\d$/.test(k)) : [];
  } catch {
    return [];
  }
}

export function clearObservations() {
  try {
    localStorage.removeItem(OBS_KEY);
  } catch {}
}

type Ctx = { picked: string[]; toggle: (k: string) => void; clear: () => void };
const ObsContext = createContext<Ctx>({ picked: [], toggle: () => {}, clear: () => {} });

export function ObservationProvider({ children }: { children: React.ReactNode }) {
  const [picked, setPicked] = useState<string[]>([]);
  useEffect(() => setPicked(readObservations()), []);

  function save(next: string[]) {
    setPicked(next);
    try {
      localStorage.setItem(OBS_KEY, JSON.stringify(next));
    } catch {}
  }

  return (
    <ObsContext.Provider value={{ picked, toggle: (k) => save(picked.includes(k) ? picked.filter((x) => x !== k) : [...picked, k]), clear: () => save([]) }}>
      {children}
    </ObsContext.Provider>
  );
}

/** One card's observations as multiple-choice checkboxes. */
export function ObservationList({ area, items }: { area: number; items: string[] }) {
  const { picked, toggle } = useContext(ObsContext);
  return (
    <ul className="animate-fade-in mt-3 space-y-1.5 border-t border-line pt-3 text-sm">
      {items.map((m, j) => {
        const key = `${area}.${j}`;
        const on = picked.includes(key);
        return (
          <li key={m}>
            <label
              className={cn(
                "flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border-2 px-3 py-2 font-semibold transition select-none active:scale-[0.99] has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-primary/25",
                on ? "border-primary bg-primary-soft text-primary" : "border-transparent hover:border-primary/25 hover:bg-surface-2",
              )}
            >
              <input type="checkbox" className="sr-only" checked={on} onChange={() => toggle(key)} />
              <span className={cn("grid size-5 shrink-0 place-items-center rounded-md border-2 transition", on ? "border-primary bg-primary text-on-primary" : "border-muted/40")}>
                {on && <Check className="size-3.5" strokeWidth={3.5} />}
              </span>
              {m}
            </label>
          </li>
        );
      })}
    </ul>
  );
}

/** Ticked-count badge shown on a card, so selections stay visible when its list is collapsed. */
export function ObservationCount({ area, label }: { area: number; label: string }) {
  const { picked } = useContext(ObsContext);
  const n = picked.filter((k) => k.startsWith(`${area}.`)).length;
  if (!n) return null;
  return (
    <span className="animate-pop ms-auto inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-on-primary">
      <Check className="size-3" strokeWidth={3} />
      {fmt(label, { n })}
    </span>
  );
}

/** Floating bar: how many observations are ticked, and the way into the difficulty form. */
export function ObservationBar({ labels }: { labels: { picked: string; cta: string; clear: string } }) {
  const { picked, clear } = useContext(ObsContext);
  if (picked.length === 0) return null;
  return (
    <div role="status" className="animate-fade-up sticky bottom-4 z-30 mx-auto mt-8 flex max-w-xl flex-wrap items-center justify-between gap-3 rounded-[1.5rem] border border-primary/20 bg-surface/95 p-3 ps-5 shadow-[var(--shadow-float)] backdrop-blur">
      <span className="font-extrabold text-primary">{fmt(labels.picked, { n: picked.length })}</span>
      <span className="flex items-center gap-2">
        <button type="button" onClick={clear} className="btn-ghost px-3" aria-label={labels.clear} title={labels.clear}>
          <X className="size-4" />
        </button>
        <Link href="/start" className="btn-primary group">
          {labels.cta}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
        </Link>
      </span>
    </div>
  );
}
