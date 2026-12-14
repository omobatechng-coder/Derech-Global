import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { writeAuditLog } from '@/lib/audit';

export async function PUT(req: Request) {
  const user = await getCurrentUser();
  if (!user || !user.employerProfileId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const body = await req.json();

  const updated = await prisma.employerProfile.update({
    where: { id: user.employerProfileId },
    data: {
      companyName: body.companyName ? String(body.companyName).trim() : undefined,
      industry: body.industry ?? undefined,
      companySize: body.companySize ?? undefined,
      website: body.website ?? undefined,
      country: body.country ?? undefined,
      state: body.state ?? undefined,
      city: body.city ?? undefined,
      address: body.address ?? undefined,
      description: body.description ?? undefined,
      cacNumber: body.cacNumber ?? undefined,
      logoUrl: body.logoUrl ?? undefined,
      verificationDocId: body.verificationDocId !== undefined ? body.verificationDocId : undefined,
    },
  });

  await writeAuditLog({
    actorUserId: user.id,
    actorEmail: user.email,
    action: 'UPDATE',
    entityType: 'EmployerProfile',
    entityId: updated.id,
    summary: `Employer updated company profile / verification documents (${updated.companyName})`,
  });

  return NextResponse.json({ ok: true, employer: updated });
}
