import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { writeAuditLog } from '@/lib/audit';

const applySchema = z.object({
  coverNote: z.string().max(4000).optional(),
  cvFileId: z.string().optional().nullable(),
  consentConfirmed: z.boolean().refine((v) => v === true, 'Consent is required to process your application.'),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || !user.candidateProfileId) {
      return NextResponse.json({ error: 'Please sign in with a Candidate account to apply.' }, { status: 401 });
    }

    const { id: jobId } = await context.params;
    const data = applySchema.parse(await req.json());

    const job = await prisma.job.findFirst({
      where: {
        id: jobId,
        approvalStatus: 'APPROVED',
        deletedAt: null,
        applicationDeadline: { gte: new Date() },
      },
    });
    if (!job) {
      return NextResponse.json({ error: 'This vacancy is closed or no longer accepting applications.' }, { status: 404 });
    }

    const candidate = await prisma.candidateProfile.findUniqueOrThrow({
      where: { id: user.candidateProfileId },
    });

    const finalCvId = data.cvFileId || candidate.cvFileId;
    if (!finalCvId) {
      return NextResponse.json({ error: 'Please upload your CV before submitting your application.' }, { status: 400 });
    }

    const existing = await prisma.application.findUnique({
      where: { jobId_candidateId: { jobId: job.id, candidateId: candidate.id } },
    });
    if (existing) {
      return NextResponse.json({ error: 'You have already applied for this vacancy.' }, { status: 409 });
    }

    // NON-NEGOTIABLE: Enters Derech Global Central Screening first (sharedWithEmployer = false)
    const application = await prisma.application.create({
      data: {
        jobId: job.id,
        candidateId: candidate.id,
        coverNote: data.coverNote?.trim() || null,
        cvFileId: finalCvId,
        statusKey: 'APPLICATION_RECEIVED',
        screeningStage: 'INTERNAL_SCREENING',
        sharedWithEmployer: false,
        consentConfirmed: true,
      },
    });

    await prisma.consentRecord.create({
      data: {
        userId: user.id,
        email: user.email,
        consentType: 'APPLICATION_SHARING',
        consentText: `Consented for Derech Global to screen application for "${job.title}" and share profile with verified employer if shortlisted.`,
        granted: true,
      },
    });

    await prisma.notification.create({
      data: {
        userId: user.id,
        type: 'APPLICATION_SUBMITTED',
        title: 'Application Received',
        message: `Your application for ${job.title} has been received by Derech Global’s screening desk.`,
        link: '/candidate',
      },
    });

    await writeAuditLog({
      actorUserId: user.id,
      actorEmail: user.email,
      action: 'CREATE',
      entityType: 'Application',
      entityId: application.id,
      summary: `Candidate applied to "${job.title}" (entered Central ATS screening)`,
    });

    return NextResponse.json({ ok: true, applicationId: application.id });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors[0]?.message || 'Invalid application input.' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Application submission failed.' }, { status: 500 });
  }
}
