import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { writeAuditLog } from '@/lib/audit';

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || !user.employerProfileId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { id } = await context.params;
  const job = await prisma.job.findFirst({
    where: { id, employerId: user.employerProfileId, deletedAt: null },
  });
  if (!job) {
    return NextResponse.json({ error: 'Vacancy not found in your employer account.' }, { status: 404 });
  }

  const body = await req.json();
  const allowedNextStatuses = new Set(['DRAFT', 'PENDING_APPROVAL', 'PAUSED', 'CLOSED']);
  const nextStatus =
    body.approvalStatus && allowedNextStatuses.has(body.approvalStatus)
      ? body.approvalStatus
      : undefined;

  const updated = await prisma.job.update({
    where: { id: job.id },
    data: {
      title: body.title ? String(body.title).trim() : undefined,
      description: body.description ? String(body.description).trim() : undefined,
      requirements: body.requirements ? String(body.requirements).trim() : undefined,
      approvalStatus: nextStatus,
    },
  });

  await writeAuditLog({
    actorUserId: user.id,
    actorEmail: user.email,
    action: 'UPDATE',
    entityType: 'Job',
    entityId: job.id,
    summary: `Employer updated job "${updated.title}" (status: ${updated.approvalStatus})`,
  });

  return NextResponse.json({ ok: true, job: updated });
}
