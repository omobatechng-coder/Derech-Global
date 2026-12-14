import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { writeAuditLog } from '@/lib/audit';

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json();

  if (body.action === 'request_deletion') {
    const reqRecord = await prisma.deletionRequest.create({
      data: {
        userId: user.id,
        email: user.email,
        reason: String(body.reason || 'User requested profile erasure under NDPA 2023').slice(0, 1000),
      },
    });
    await writeAuditLog({
      actorUserId: user.id,
      actorEmail: user.email,
      action: 'DELETION_REQUEST',
      entityType: 'DeletionRequest',
      entityId: reqRecord.id,
      summary: `User submitted NDPA profile deletion request`,
    });
    return NextResponse.json({ ok: true, request: reqRecord });
  }

  if (body.action === 'create_alert') {
    const alert = await prisma.jobAlert.create({
      data: {
        userId: user.id,
        email: user.email,
        keywords: body.keywords || null,
        location: body.location || null,
        employmentType: body.employmentType || null,
        frequency: body.frequency === 'DAILY' ? 'DAILY' : 'WEEKLY',
      },
    });
    return NextResponse.json({ ok: true, alert });
  }

  return NextResponse.json({ error: 'Invalid action.' }, { status: 400 });
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const exportData = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      email: true,
      fullName: true,
      phone: true,
      createdAt: true,
      candidateProfile: {
        include: {
          applications: {
            select: { statusKey: true, createdAt: true, job: { select: { title: true, employerDisplayName: true } } },
          },
        },
      },
      consentRecords: { select: { consentType: true, granted: true, createdAt: true } },
    },
  });

  return new NextResponse(JSON.stringify(exportData, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="derech-global-my-data-${user.id}.json"`,
    },
  });
}
