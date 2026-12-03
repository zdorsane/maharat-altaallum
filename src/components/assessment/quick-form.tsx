"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { AlertCircle, Check, CheckCircle2, ChevronDown, FileText, LoaderCircle, Send, UserPlus } from "lucide-react";
import { submitQuickAssessmentAction } from "@/app/parent/assessment-actions";
import type { ActionState } from "@/lib/action";
import { DIFFICULTY_SECTIONS, SECTION_KEYS, type ConsultationMode, type SectionKey } from "@/lib/assessment";
import { fmt } from "@/lib/i18n/config";
import type { Dict } from "@/lib/i18n/dictionaries/ar";
import { cn, initials } from "@/lib/utils";
import { clearObservations, readObservations } from "@/components/home/observations";
import { ConsultationInfo } from "./consultation-info";

const ICONS: Record<SectionKey, string> = { WRITING: "✍️", SPELLING: "📝", READING: "📖" };
const TONES: Record<SectionKey, { soft: string; ring: string; chip: string }> = {
  WRITING: { soft: "bg-violet-soft", ring: "ring-violet/30 border-violet", chip: "bg-violet text-white dark:text-[#120e26]" },
  SPELLING: { soft: "bg-sun-soft", ring: "ring-sun/40 border-sun", chip: "bg-sun text-[#29204D]" },
  READING: { soft: "bg-primary-soft", ring: "ring-primary/30 border-primary", chip: "bg-primary text-on-primary" },
};

// Mobile: card1, its list, card2, its list, card3, its list. Desktop: natural order, list last.
const CARD_ORDER = ["order-1 md:order-none", "order-3 md:order-none", "order-5 md:order-none"];
const PANEL_ORDER = ["order-2", "order-4", "order-6"];

type Child = { id: string; firstName: string };

export function QuickAssessmentForm({
  q,
  itemLabels,
  kids,
  initial,
  homeAreas,
}: {
  q: Dict["quick"];
  itemLabels: Dict["assessment"]["items"];
  kids: Child[];
  initial: { childId: string; items: string[]; notes: string; mode: ConsultationMode | ""; teacherNote: string; assessmentId?: string };
  homeAreas: { title: string; more: string[] }[];
}) {
  const editing = !!initial.assessmentId;
  const [childId, setChildId] = useState(initial.childId);
  const [items, setItems] = useState<string[]>(initial.items);
  const [notes, setNotes] = useState(initial.notes);
  const [mode, setMode] = useState<ConsultationMode | "">(initial.mode);
  const [teacherNote, setTeacherNote] = useState(initial.teacherNote);
  const [open, setOpen] = useState<SectionKey | null>(initial.items.length ? null : "WRITING");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<ActionState>(null);
  const [pending, startTransition] = useTransition();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);

  // Observations ticked on the home page pre-fill the summary of a new assessment.
  useEffect(() => {
    if (editing) return;
    const picked = readObservations();
    if (!picked.length) return;
    const lines = homeAreas
      .map((a, i) => {
        const chosen = picked.filter((k) => k.startsWith(`${i}.`)).map((k) => a.more[Number(k.split(".")[1])]).filter(Boolean);
        return chosen.length ? `• ${a.title}: ${chosen.join("، ")}` : "";
      })
      .filter(Boolean);
    if (lines.length) setNotes((cur) => (cur.trim() ? cur : [q.fromHome, ...lines, ""].join("\n")));
  }, [editing, homeAreas, q.fromHome]);


  const child = kids.find((k) => k.id === childId);
  const countIn = (s: SectionKey) => DIFFICULTY_SECTIONS[s].filter((k) => items.includes(k)).length;
  const groups = SECTION_KEYS.filter((s) => countIn(s) > 0);

  function toggle(key: string) {
    setItems((cur) => (cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key]));
    setErrors((e) => ({ ...e, items: "" }));
  }

  function askConfirm() {
    const e: Record<string, string> = {};
    if (!childId) e.childId = q.errors.child;
    if (items.length === 0) e.items = q.errors.items;
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(e.childId ? "choose-child" : "choose-type")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    dialogRef.current?.showModal();
  }

  function confirmSubmit() {
    dialogRef.current?.close();
    const fd = new FormData();
    fd.set("childId", childId);
    items.forEach((k) => fd.append("items", k));
    fd.set("notes", notes);
    fd.set("consultationMode", mode);
    fd.set("consultationNote", teacherNote);
    if (initial.assessmentId) fd.set("assessmentId", initial.assessmentId);
    // Called directly (not via a form action) so a network failure shows an error and keeps every answer.
    startTransition(async () => {
      try {
        const res = await submitQuickAssessmentAction(null, fd);
        setState(res);
        if (res && !res.ok) setErrors(res.errors ?? {});
        if (res?.ok) clearObservations();
      } catch {
        setState({ ok: false, message: q.errors.generic });
      }
    });
  }

  // ── Success screen ──
  if (state?.ok) {
    const d = state.data as { caseId: string; reference: string; updated?: boolean };
    return (
      <div role="status" className="animate-fade-up card mx-auto max-w-2xl rounded-[2rem] px-6 py-12 text-center sm:px-12">
        <span className="animate-pop mx-auto grid size-20 place-items-center rounded-full bg-mint-soft text-mint">
          <CheckCircle2 className="size-10" />
        </span>
        <h2 className="mt-6 text-2xl font-extrabold sm:text-3xl">{d.updated ? q.updatedTitle : q.successTitle}</h2>
        <p className="mx-auto mt-3 max-w-md text-lg text-muted">{q.successBody}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href={`/parent/cases/${d.caseId}`} className="btn-primary btn-lg">
            <FileText className="size-5" />
            {fmt(q.viewFile, { ref: d.reference })}
          </Link>
          {!d.updated && kids.length > 1 && (
            <Link href="/parent/cases/new" className="btn-ghost btn-lg">
              {q.another}
            </Link>
          )}
        </div>
      </div>
    );
  }

  // Progress for the 3-step strip: difficulties → summary → send.
  const step = items.length === 0 ? 0 : notes.trim().length === 0 ? 1 : 2;
  const compactChild = kids.length === 1 && !!child;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Steps */}
      <ol aria-label={q.title} className="grid grid-cols-3 gap-2">
        {q.steps.map((label, i) => {
          const done = i < step;
          const current = i === step;
          return (
            <li key={label} aria-current={current ? "step" : undefined} className="flex flex-col items-center gap-1.5 text-center">
              <span className="flex w-full items-center">
                <span className={cn("h-1 flex-1 rounded-full transition-colors duration-500", i === 0 ? "opacity-0" : i <= step ? "bg-primary" : "bg-line")} />
                <span
                  className={cn(
                    "grid size-9 shrink-0 place-items-center rounded-full text-sm font-extrabold transition-all duration-500",
                    done ? "bg-primary text-on-primary" : current ? "bg-primary-soft text-primary ring-4 ring-primary/20" : "bg-surface-2 text-muted",
                  )}
                >
                  {done ? <Check className="size-4" strokeWidth={3} /> : i + 1}
                </span>
                <span className={cn("h-1 flex-1 rounded-full transition-colors duration-500", i === 2 ? "opacity-0" : i < step ? "bg-primary" : "bg-line")} />
              </span>
              <span className={cn("text-xs font-bold sm:text-sm", current ? "text-primary" : "text-muted")}>{label}</span>
            </li>
          );
        })}
      </ol>

      {/* Child */}
      {compactChild ? (
        <p className="flex items-center gap-3 rounded-2xl bg-surface-2 px-4 py-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-sun font-extrabold text-[#29204D]">{initials(child.firstName)}</span>
          <span>
            <span className="text-sm text-muted">{q.childLabel}</span> <strong className="text-primary">{child.firstName}</strong>
          </span>
        </p>
      ) : (
        <section id="choose-child" className="card scroll-mt-28 rounded-[1.75rem] p-5 sm:p-6">
          <h2 className="mb-4 text-lg font-extrabold sm:text-xl">{q.chooseChild}</h2>
          {kids.length === 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface-2 p-4">
              <p className="text-sm text-muted">{q.noChildren}</p>
              <Link href="/parent/children/new?next=case" className="btn-primary">
                <UserPlus className="size-4" />
                {q.addChild}
              </Link>
            </div>
          ) : (
            <div role="radiogroup" aria-label={q.chooseChild} className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
              {kids.map((k) => {
                const on = k.id === childId;
                return (
                  <label
                    key={k.id}
                    className={cn(
                      "flex min-w-0 cursor-pointer items-center gap-2.5 rounded-2xl border-2 px-3 py-2.5 transition sm:min-w-40 sm:gap-3 sm:px-4 sm:py-3 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-primary/25",
                      on ? "border-primary bg-primary-soft" : "border-line hover:border-primary/40",
                      editing && !on && "pointer-events-none opacity-40",
                    )}
                  >
                    <input
                      type="radio"
                      name="child"
                      className="sr-only"
                      checked={on}
                      disabled={editing && !on}
                      onChange={() => {
                        setChildId(k.id);
                        setErrors((e) => ({ ...e, childId: "" }));
                      }}
                    />
                    <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl font-extrabold", on ? "bg-primary text-on-primary" : "bg-sun text-[#29204D]")}>{initials(k.firstName)}</span>
                    <span className="truncate font-extrabold">{k.firstName}</span>
                    {on && <Check className="ms-auto size-5 text-primary" strokeWidth={3} />}
                  </label>
                );
              })}
            </div>
          )}
          {errors.childId && <p className="field-error mt-3 text-sm">{errors.childId}</p>}
        </section>
      )}

      {/* Step 1 ── Difficulties */}
      <section id="choose-type" className="scroll-mt-28">
        <h2 className="flex items-center gap-3 text-lg font-extrabold sm:text-xl">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-sm text-on-primary">1</span>
          {q.typeTitle}
        </h2>
        <p className="mt-1 mb-5 text-sm text-muted sm:text-base">{q.typeHint}</p>

        {/* One list only: on mobile it sits right under its card (CSS order), on desktop below the row. */}
        <div className="grid gap-3 sm:gap-4 md:grid-cols-3">
          {SECTION_KEYS.map((s, idx) => {
            const n = countIn(s);
            const isOpen = open === s;
            const c = q.cards[s];
            return (
              <button
                key={s}
                type="button"
                onClick={() => setOpen(isOpen ? null : s)}
                aria-expanded={isOpen}
                aria-controls={`panel-${s}`}
                className={cn(
                  CARD_ORDER[idx],
                  "group relative flex cursor-pointer items-center gap-4 rounded-[1.5rem] border-2 bg-surface p-4 text-start transition duration-300 md:flex-col md:items-start md:gap-3 md:p-5",
                  isOpen ? cn("ring-4 shadow-[var(--shadow-float)]", TONES[s].ring) : n > 0 ? "border-primary/50" : "border-line hover:-translate-y-0.5 hover:border-primary/40",
                )}
              >
                <span className={cn("grid size-12 shrink-0 place-items-center rounded-2xl text-2xl transition-transform duration-300 group-hover:scale-110 md:size-14 md:text-3xl", TONES[s].soft)} aria-hidden>
                  {ICONS[s]}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-extrabold md:text-xl">{c.title}</span>
                  <span className="hidden text-sm text-muted md:mt-1 md:block">{c.desc}</span>
                  {n > 0 ? (
                    <span className={cn("mt-1.5 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold", TONES[s].chip)}>
                      <Check className="size-3.5" strokeWidth={3} />
                      {fmt(q.selected, { n })}
                    </span>
                  ) : (
                    <span className="mt-1 block text-xs font-semibold text-muted">{q.openHint}</span>
                  )}
                </span>
                <ChevronDown className={cn("size-5 shrink-0 text-muted transition-transform duration-300 md:absolute md:end-5 md:top-6", isOpen && "rotate-180 text-primary")} />
              </button>
            );
          })}

          {open && (
            <fieldset
              id={`panel-${open}`}
              key={open}
              className={cn("animate-fade-up rounded-[1.5rem] border-2 p-4 sm:p-6 md:order-last md:col-span-3", PANEL_ORDER[SECTION_KEYS.indexOf(open)], TONES[open].ring.split(" ")[1], TONES[open].soft)}
            >
              <legend className="sr-only">{fmt(q.problemsOf, { type: q.cards[open].title })}</legend>
              <p className="mb-4 flex items-center gap-2 font-extrabold">
                <span aria-hidden className="text-xl">
                  {ICONS[open]}
                </span>
                {fmt(q.problemsOf, { type: q.cards[open].title })}
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {DIFFICULTY_SECTIONS[open].map((key) => {
                  const on = items.includes(key);
                  return (
                    <label
                      key={key}
                      className={cn(
                        "flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border-2 bg-surface px-4 py-3 text-sm font-semibold transition select-none active:scale-[0.99] has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-primary/25",
                        on ? "border-primary text-primary" : "border-transparent hover:border-primary/30",
                      )}
                    >
                      <input type="checkbox" className="sr-only" checked={on} onChange={() => toggle(key)} />
                      <span className={cn("grid size-6 shrink-0 place-items-center rounded-lg border-2 transition", on ? "border-primary bg-primary text-on-primary" : "border-muted/40")}>
                        {on && <Check className="size-4" strokeWidth={3.5} />}
                      </span>
                      {itemLabels[key as keyof typeof itemLabels]}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}
        </div>
        {errors.items && (
          <p role="alert" className="mt-3 flex items-center gap-2 text-sm font-semibold text-coral">
            <AlertCircle className="size-4" />
            {errors.items}
          </p>
        )}

        {/* Live recap of the ticked problems, grouped with ordinals. */}
        <div aria-live="polite" className="mt-5 rounded-[1.5rem] border-2 border-dashed border-primary/25 bg-surface p-4 sm:p-5">
          <p className="mb-3 font-extrabold">{q.selectionTitle}</p>
          {groups.length === 0 ? (
            <p className="text-sm text-muted">{q.emptySummary}</p>
          ) : (
            <ol className="grid gap-3 md:grid-cols-3">
              {groups.map((s, i) => (
                <li key={s} className="animate-fade-in rounded-2xl bg-surface-2 p-4">
                  <p className="mb-2 font-extrabold">
                    {q.ordinals[i]} {q.cards[s].subtitle}
                  </p>
                  <ul className="space-y-1.5 text-sm">
                    {DIFFICULTY_SECTIONS[s]
                      .filter((k) => items.includes(k))
                      .map((k) => (
                        <li key={k} className="flex gap-2">
                          <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
                          {itemLabels[k as keyof typeof itemLabels]}
                        </li>
                      ))}
                  </ul>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>

      {/* Step 2 ── Summary of the problems */}
      <section ref={summaryRef} className="overflow-hidden rounded-[1.75rem] border-2 border-primary/20 bg-surface shadow-[var(--shadow-card)]">
        <div className="bg-[linear-gradient(135deg,var(--primary),#6d4fe0)] px-5 py-4 text-white sm:px-6">
          <h2 className="flex items-center gap-3 text-lg font-extrabold sm:text-xl">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/20 text-sm">2</span>
            <label htmlFor="notes">{q.summaryTitle}</label>
            <span className="text-sm font-semibold text-white/75">({q.optional})</span>
          </h2>
        </div>
        <div className="p-5 sm:p-6">
          <textarea id="notes" dir="auto" rows={5} maxLength={3000} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={q.notesPlaceholder} className="field text-base leading-relaxed" />
        </div>
      </section>

      {/* Step 3 ── Send */}
      {state?.message && !state.ok && (
        <div role="alert" className="flex items-start gap-3 rounded-2xl bg-coral-soft px-4 py-3 text-sm font-semibold text-coral">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <p>
            {state.message} {q.keepData}
          </p>
        </div>
      )}

      <div className="flex flex-col items-center gap-3">
        <span className="flex items-center gap-2 text-sm font-bold text-muted">
          <span className="grid size-7 place-items-center rounded-full bg-primary text-xs text-on-primary">3</span>
          {q.steps[2]}
        </span>
        <button type="button" onClick={askConfirm} disabled={pending || kids.length === 0} className="btn-primary btn-lg w-full max-w-md text-lg">
          {pending ? <LoaderCircle className="size-5 animate-spin" /> : <Send className="size-5 rtl:-scale-x-100" />}
          {pending ? q.submitting : editing ? q.update : q.submit}
        </button>
      </div>

      <ConsultationInfo mode={mode} onModeChange={setMode} note={teacherNote} onNoteChange={setTeacherNote} />

      {/* Confirmation */}
      <dialog
        ref={dialogRef}
        aria-labelledby="confirm-title"
        className="m-auto w-[min(32rem,calc(100%-2rem))] rounded-[1.75rem] border border-line bg-surface p-0 text-ink shadow-[var(--shadow-float)] backdrop:bg-[#29204D]/50 backdrop:backdrop-blur-sm open:animate-pop-in"
      >
        <div className="p-6 sm:p-7">
          <h2 id="confirm-title" className="text-xl font-extrabold">
            {q.confirmTitle}
          </h2>
          <p className="mt-3 text-muted">{q.confirmBody}</p>
          <div className="mt-4 rounded-2xl bg-surface-2 p-4 text-sm">
            <p>
              <strong>{q.childLabel}</strong> {child?.firstName}
            </p>
            <ul className="mt-2 space-y-1">
              {groups.map((s) => (
                <li key={s}>
                  <span aria-hidden>{ICONS[s]}</span> {q.cards[s].subtitle} — {fmt(q.selected, { n: countIn(s) })}
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <button type="button" onClick={() => dialogRef.current?.close()} className="btn-ghost">
              {q.cancel}
            </button>
            <button type="button" onClick={confirmSubmit} className="btn-primary" autoFocus>
              <Send className="size-4 rtl:-scale-x-100" />
              {q.confirm}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
