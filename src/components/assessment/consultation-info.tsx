import { Building2, Check, FileText, GraduationCap, MessageCircle, Monitor, NotebookPen, ShieldCheck, UserRound } from "lucide-react";
import type { ConsultationMode } from "@/lib/assessment";
import { cn } from "@/lib/utils";

/**
 * Bilingual (Arabic + French) block under the submit button, from the teacher's handwritten sheet:
 * teacher's remarks for the parent, consultation option (clickable), parent account, specialist account (CV + speciality).
 */
const INTRO = { ar: "من خلال الإجابة على الأسئلة التالية:", fr: "En répondant aux questions suivantes :" };
const NOTE = { ar: "ملاحظات الأستاذ", fr: "Remarques du professeur" };
const NOTE_HINT = { ar: "تُرسَل هذه الملاحظات إلى الولي مع ملف الطفل.", fr: "Ces remarques seront envoyées au parent avec le dossier de l'enfant." };
const NOTE_PLACEHOLDER = "اكتب ملاحظاتك للولي هنا… / Écrivez vos remarques pour le parent ici…";
const OPTIONS_TITLE = { ar: "خيارات الاستشارة", fr: "Options de consultation" };
const OPTIONS: { mode: ConsultationMode; Icon: typeof Building2; ar: string; fr: string }[] = [
  { mode: "IN_PERSON", Icon: Building2, ar: "حضوري", fr: "Consultation en présentiel" },
  { mode: "ONLINE", Icon: Monitor, ar: "عن بُعد", fr: "Consultation à distance" },
  { mode: "DIRECT", Icon: MessageCircle, ar: "مقابلة", fr: "Entretien / rencontre" },
];
const PARENT = { ar: "حساب الولي", fr: "Compte du parent / tuteur" };
const SPECIALIST = { ar: "حساب المختص", fr: "Compte du spécialiste" };
const SPECIALIST_INFO = [
  { Icon: FileText, ar: "السيرة الذاتية", fr: "Curriculum Vitae (CV)" },
  { Icon: GraduationCap, ar: "التخصص", fr: "Spécialité" },
];

/** Arabic line, then the French line; each isolated so punctuation stays correct in RTL and LTR pages. */
function Pair({ t, strong = "font-extrabold", sub = "text-xs" }: { t: { ar: string; fr: string }; strong?: string; sub?: string }) {
  return (
    <span className="block min-w-0">
      <span className={`block ${strong}`}>
        <bdi lang="ar" dir="rtl">{t.ar}</bdi>
      </span>
      <span className={`mt-0.5 block font-semibold text-muted ${sub}`}>
        <bdi lang="fr" dir="ltr">{t.fr}</bdi>
      </span>
    </span>
  );
}

export function ConsultationInfo({
  mode,
  onModeChange,
  note,
  onNoteChange,
}: {
  mode: ConsultationMode | "";
  onModeChange: (m: ConsultationMode | "") => void;
  note: string;
  onNoteChange: (v: string) => void;
}) {
  return (
    <section aria-label={`${INTRO.ar} — ${INTRO.fr}`} className="animate-fade-up overflow-hidden rounded-[1.75rem] border border-primary/15 bg-surface shadow-[var(--shadow-card)]">
      <div className="border-b border-line bg-primary-soft/60 px-5 py-4 sm:px-6">
        <Pair t={INTRO} strong="text-base font-extrabold text-ink" sub="text-sm" />
      </div>

      <div className="grid gap-6 p-5 sm:p-6">
        {/* Teacher's remarks → sent to the parent with the file */}
        <div>
          <label htmlFor="teacher-note" className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sun-soft text-sun-ink" aria-hidden>
              <NotebookPen className="size-5" />
            </span>
            <Pair t={NOTE} strong="text-base font-extrabold" sub="text-sm" />
          </label>
          <textarea
            id="teacher-note"
            dir="auto"
            rows={4}
            maxLength={2000}
            value={note}
            onChange={(e) => onNoteChange(e.target.value)}
            placeholder={NOTE_PLACEHOLDER}
            className="field mt-3 text-base leading-relaxed"
          />
          <p className="mt-2 text-xs text-muted">
            <bdi lang="ar" dir="rtl">{NOTE_HINT.ar}</bdi> · <bdi lang="fr" dir="ltr">{NOTE_HINT.fr}</bdi>
          </p>
        </div>

        {/* Consultation option — one choice, click again to unselect */}
        <div>
          <p id="consultation-title" className="text-sm font-extrabold text-primary">
            <bdi lang="ar" dir="rtl">{OPTIONS_TITLE.ar}</bdi> · <bdi lang="fr" dir="ltr">{OPTIONS_TITLE.fr}</bdi>
          </p>
          <div role="radiogroup" aria-labelledby="consultation-title" className="mt-3 grid gap-3 sm:grid-cols-3">
            {OPTIONS.map(({ mode: m, Icon, ...t }) => {
              const on = mode === m;
              return (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => onModeChange(on ? "" : m)}
                  className={cn(
                    "relative flex cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-3 text-start text-sm transition duration-200 active:scale-[0.98] focus-visible:ring-4 focus-visible:ring-primary/25 focus-visible:outline-none",
                    on ? "border-primary bg-primary-soft shadow-[var(--shadow-card)]" : "border-line bg-surface-2 hover:-translate-y-0.5 hover:border-primary/40",
                  )}
                >
                  <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl transition", on ? "bg-primary text-on-primary" : "bg-primary-soft text-primary")} aria-hidden>
                    <Icon className="size-5" />
                  </span>
                  <Pair t={t} />
                  <span
                    aria-hidden
                    className={cn("ms-auto grid size-6 shrink-0 place-items-center rounded-full border-2 transition", on ? "border-primary bg-primary text-on-primary" : "border-muted/40")}
                  >
                    {on && <Check className="size-3.5" strokeWidth={3.5} />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl border border-line p-4">
            <div className="flex items-center gap-3 text-base">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sun-soft text-sun-ink" aria-hidden>
                <ShieldCheck className="size-5" />
              </span>
              <Pair t={PARENT} sub="text-sm" />
            </div>
          </div>

          <div className="rounded-2xl border border-line p-4">
            <div className="flex items-center gap-3 text-base">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary" aria-hidden>
                <UserRound className="size-5" />
              </span>
              <Pair t={SPECIALIST} sub="text-sm" />
            </div>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {SPECIALIST_INFO.map(({ Icon, ...t }) => (
                <li key={t.ar} className="flex items-start gap-2 rounded-xl bg-surface-2 px-3 py-2.5 text-sm">
                  <Icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <Pair t={t} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
