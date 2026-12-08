"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentUser, isStaff } from "@/lib/auth";
import { canAccessCase } from "@/lib/rbac";
import { audit, rateLimit } from "@/lib/server-utils";
import type { ActionState } from "@/lib/action";
import { fmt } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import { notifyUsers } from "@/lib/parent";

function refresh(caseId: string) {
  revalidatePath(`/review/cases/${caseId}`);
  revalidatePath(`/specialist/cases/${caseId}`);
  revalidatePath(`/parent/cases/${caseId}`);
}

/** Team member or assigned specialist replies to the parent in a case thread. */
export async function sendStaffMessageAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  const { t } = await getI18n();
  const caseId = String(formData.get("caseId") ?? "");
  if (!user || user.role === "PARENT" || !(await canAccessCase(user, caseId))) return { ok: false, message: t.assessment.errors.generic };

  const body = String(formData.get("body") ?? "").trim();
  if (body.length < 2 || body.length > 4000) return { ok: false, errors: { body: t.parent.case.messageTooShort } };
  if (!rateLimit(`staff-msg:${user.id}`, 60, 60 * 60 * 1000)) return { ok: false, message: t.parent.caseForm.errors.tooManyRequests };

  const c = await db.case.findUniqueOrThrow({ where: { id: caseId }, select: { id: true, reference: true, child: { select: { parent: { select: { userId: true } } } } } });
  const parentUserId = c.child.parent.userId;
  await db.message.create({ data: { caseId: c.id, senderId: user.id, recipientId: parentUserId, body } });
  await db.caseEvent.create({ data: { caseId: c.id, actorId: user.id, type: "MESSAGE" } });
  await notifyUsers([parentUserId], (tt) => ({ title: tt.staffCase.parentNotifTitle, body: c.reference }), `/parent/cases/${c.id}#messages`);
  await audit(user.id, "STAFF_MESSAGE", "Case", c.id);

  refresh(c.id);
  return { ok: true, message: t.staffCase.sent };
}

/** The teacher (assigned specialist or team member) writes remarks for the parent; the parent is notified. */
export async function sendTeacherNoteAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  const { t } = await getI18n();
  const caseId = String(formData.get("caseId") ?? "");
  if (!user || user.role === "PARENT" || !(await canAccessCase(user, caseId))) return { ok: false, message: t.assessment.errors.generic };

  const note = String(formData.get("note") ?? "").trim();
  if (note.length < 2 || note.length > 3000) return { ok: false, errors: { note: t.teacherNotes.tooShort } };
  if (!rateLimit(`teacher-note:${user.id}`, 40, 60 * 60 * 1000)) return { ok: false, message: t.parent.caseForm.errors.tooManyRequests };

  const c = await db.case.findUniqueOrThrow({
    where: { id: caseId },
    select: { id: true, reference: true, status: true, child: { select: { firstName: true, parent: { select: { userId: true } } } } },
  });
  if (c.status === "CLOSED") return { ok: false, message: t.teacherNotes.closed };

  await db.caseEvent.create({ data: { caseId: c.id, actorId: user.id, type: "TEACHER_NOTE", message: note, visibleToParent: true } });
  await notifyUsers(
    [c.child.parent.userId],
    (tt) => ({ title: tt.teacherNotes.notifTitle, body: fmt(tt.teacherNotes.notifBody, { name: user.fullName, child: c.child.firstName, ref: c.reference }) }),
    `/parent/cases/${c.id}#remarks`,
  );
  await audit(user.id, "TEACHER_NOTE", "Case", c.id);

  refresh(c.id);
  return { ok: true, message: t.teacherNotes.sent };
}

/** Review team assigns the specialist (teacher) who follows the file; both the specialist and the parent are told. */
export async function assignSpecialistAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  const { t } = await getI18n();
  const caseId = String(formData.get("caseId") ?? "");
  if (!user || !isStaff(user) || !(await canAccessCase(user, caseId))) return { ok: false, message: t.assessment.errors.generic };

  const specialistId = String(formData.get("specialistId") ?? "");
  const sp = specialistId ? await db.specialist.findFirst({ where: { id: specialistId, userId: { not: null } }, select: { id: true, userId: true, displayName: true } }) : null;
  if (!sp?.userId) return { ok: false, errors: { specialistId: t.teacherNotes.pickSpecialist } };

  const c = await db.case.findUniqueOrThrow({
    where: { id: caseId },
    select: { id: true, reference: true, assignedSpecialistId: true, assignedReviewerId: true, child: { select: { firstName: true, parent: { select: { userId: true } } } } },
  });
  if (c.assignedSpecialistId === sp.id) return { ok: true, message: t.teacherNotes.assigned };

  await db.$transaction([
    db.case.update({ where: { id: c.id }, data: { assignedSpecialistId: sp.id, assignedReviewerId: c.assignedReviewerId ?? user.id } }),
    db.caseEvent.create({ data: { caseId: c.id, actorId: user.id, type: "REFERRAL", message: sp.displayName, visibleToParent: true } }),
  ]);
  const specialistUserId = sp.userId;
  await notifyUsers(
    [specialistUserId],
    (tt) => ({ title: tt.teacherNotes.assignedNotifTitle, body: fmt(tt.teacherNotes.assignedNotifBody, { child: c.child.firstName, ref: c.reference }) }),
    `/specialist/cases/${c.id}`,
  );
  await notifyUsers(
    [c.child.parent.userId],
    (tt) => ({ title: tt.teacherNotes.parentAssignedTitle, body: fmt(tt.teacherNotes.parentAssignedBody, { name: sp.displayName, child: c.child.firstName }) }),
    `/parent/cases/${c.id}`,
  );
  await audit(user.id, "CASE_ASSIGN_SPECIALIST", "Case", c.id, { specialistId: sp.id });

  refresh(c.id);
  return { ok: true, message: t.teacherNotes.assigned };
}
