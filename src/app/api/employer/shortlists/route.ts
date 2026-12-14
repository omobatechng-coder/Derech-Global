import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { writeAuditLog } from '@/lib/audit';

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user || !user.employerProfileId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const body = await req.json();
  const { applicationId, employerStage } = body;

  // STRICT ISOLATION: Employer can ONLY interact with applications explicitly shared by Derech Global for THEIR own job
  const app = await prisma.application.findFirst({
    where: {
      id: String(applicationId),
      sharedWithEmployer: true,
      consentConfirmed: true,
      job: { employerId: user.employerProfileId },
    },
    include: { job: true, candidate: true },
  });

  if (!app) {
    return NextResponse.json({ error: 'Candidate shortlist record not found or not shared with your account.' }, { status: 404 });
  }

  const validStages = ['NEW_SHORTLIST', 'INTERVIEW_SCHEDULED', 'ASSESSMENT_STAGE', 'SELECTED', 'NOT_SELECTED'];
  if (!validStages.includes(employerStage)) {
    return NextResponse.json({ error: 'Invalid shortlist stage.' }, { status: 400 });
  }

  const mappedCandidateStatus =
    employerStage === 'INTERVIEW_SCHEDULED'
      ? 'INTERVIEW_STAGE'
      : employerStage === 'ASSESSMENT_STAGE'
      ? 'ASSESSMENT_STAGE'
      : employerStage === 'SELECTED'
      ? 'SELECTED'
      : employerStage === 'NOT_SELECTED'
      ? 'REJECTED'
      : app.statusKey;

  const updated = await prisma.application.update({
    where: { id: app.id },
    data: { employerStage, statusKey: mappedCandidateStatus },
  });

  await prisma.notification.create({
    data: {
      userId: app.candidate.userId,
      type: 'APPLICATION_STATUS',
      title: `Application Update: ${app.job.title}`,
      message: `Your application status has been updated to ${mappedCandidateStatus.replace(/_/g, ' ')}.`,
      link: '/candidate',
    },
  });

  await writeAuditLog({
    actorUserId: user.id,
    actorEmail: user.email,
    action: 'UPDATE',
    entityType: 'Application',
    entityId: app.id,
    summary: `Employer moved shared shortlist candidate to ${employerStage} for "${app.job.title}"`,
  });

  return NextResponse.json({ ok: true, application: updated });
}
