import { Building2, FileText, GraduationCap, MessageCircle, Monitor, ShieldCheck, UserRound } from "lucide-react";

/**
 * Bilingual (Arabic + French) information shown under the submit button, from the teacher's handwritten sheet:
 * consultation options, parent account, specialist account (CV + speciality). Display only — not part of the form.
 */
const INTRO = { ar: "من خلال الإجابة على الأسئلة التالية:", fr: "En répondant aux questions suivantes :" };
const OPTIONS_TITLE = { ar: "خيارات الاستشارة", fr: "Options de consultation" };
const OPTIONS = [
  { Icon: Building2, ar: "حضوري", fr: "Consultation en présentiel" },
  { Icon: Monitor, ar: "عن بُعد", fr: "Consultation à distance" },
  { Icon: MessageCircle, ar: "مقابلة", fr: "Entretien / rencontre" },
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

export function ConsultationInfo() {
  return (
    <aside aria-label={`${INTRO.ar} — ${INTRO.fr}`} className="animate-fade-up overflow-hidden rounded-[1.75rem] border border-primary/15 bg-surface shadow-[var(--shadow-card)]">
      <div className="border-b border-line bg-primary-soft/60 px-5 py-4 sm:px-6">
        <Pair t={INTRO} strong="text-base font-extrabold text-ink" sub="text-sm" />
      </div>

      <div className="grid gap-5 p-5 sm:p-6">
        <div>
          <p className="text-sm font-extrabold text-primary">
            <bdi lang="ar" dir="rtl">{OPTIONS_TITLE.ar}</bdi> · <bdi lang="fr" dir="ltr">{OPTIONS_TITLE.fr}</bdi>
          </p>
          <ul className="mt-3 grid gap-3 sm:grid-cols-3">
            {OPTIONS.map(({ Icon, ...t }) => (
              <li key={t.ar} className="flex items-center gap-3 rounded-2xl border border-line bg-surface-2 px-4 py-3 text-sm">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary" aria-hidden>
                  <Icon className="size-5" />
                </span>
                <Pair t={t} />
              </li>
            ))}
          </ul>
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
    </aside>
  );
}
