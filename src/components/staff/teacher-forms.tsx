"use client";

import { useActionState, useEffect, useRef } from "react";
import { NotebookPen, UserCheck } from "lucide-react";
import { assignSpecialistAction, sendTeacherNoteAction } from "@/app/staff-actions";
import { FormMessage, SubmitButton } from "@/components/form";

type NoteLabels = { placeholder: string; send: string; sending: string };

/** Teacher writes remarks for the parent (sent with a notification). */
export function TeacherNoteForm({ caseId, labels }: { caseId: string; labels: NoteLabels }) {
  const [state, action] = useActionState(sendTeacherNoteAction, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) ref.current?.reset();
  }, [state]);
  return (
    <form ref={ref} action={action} className="space-y-2">
      <input type="hidden" name="caseId" value={caseId} />
      <textarea name="note" rows={3} required maxLength={3000} dir="auto" aria-label={labels.placeholder} placeholder={labels.placeholder} className="field text-sm leading-relaxed" />
      {state?.errors?.note && <p className="field-error">{state.errors.note}</p>}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <FormMessage state={state} />
        <SubmitButton className="ms-auto" pendingText={labels.sending}>
          <NotebookPen className="size-4" />
          {labels.send}
        </SubmitButton>
      </div>
    </form>
  );
}

/** Review team picks the specialist (teacher) who follows the file. */
export function AssignSpecialistForm({
  caseId,
  current,
  options,
  labels,
}: {
  caseId: string;
  current: string | null;
  options: { id: string; name: string }[];
  labels: { label: string; choose: string; assign: string; sending: string };
}) {
  const [state, action] = useActionState(assignSpecialistAction, null);
  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="caseId" value={caseId} />
      <label htmlFor="specialistId" className="label">
        {labels.label}
      </label>
      <div className="flex gap-2">
        <select id="specialistId" name="specialistId" defaultValue={current ?? ""} required className="field min-w-0 flex-1">
          <option value="" disabled>
            {labels.choose}
          </option>
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </select>
        <SubmitButton className="shrink-0" pendingText={labels.sending}>
          <UserCheck className="size-4" />
          {labels.assign}
        </SubmitButton>
      </div>
      {state?.errors?.specialistId && <p className="field-error">{state.errors.specialistId}</p>}
      <FormMessage state={state} />
    </form>
  );
}
