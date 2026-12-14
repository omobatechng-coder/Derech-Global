import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { readPrivateFile } from '@/lib/storage';
import { hasPermission, PERMISSIONS } from '@/lib/permissions';

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;
    const record = await prisma.storedFile.findUnique({ where: { id } });
    if (!record) {
      return NextResponse.json({ error: 'Document not found.' }, { status: 404 });
    }

    // Authorization check:
    // 1. Owner of the file
    let authorized = record.ownerUserId === user.id;

    // 2. Staff with relevant permissions
    if (!authorized && user.isStaff) {
      if (
        hasPermission(user.roleKey, user.permissions, PERMISSIONS.CANDIDATES_VIEW) ||
        hasPermission(user.roleKey, user.permissions, PERMISSIONS.ORDERS_VIEW) ||
        hasPermission(user.roleKey, user.permissions, PERMISSIONS.EMPLOYERS_VERIFY)
      ) {
        authorized = true;
      }
    }

    // 3. Service deliverable belongs to an order owned by this customer
    if (!authorized && record.entityType === 'SERVICE_DELIVERABLE') {
      const order = await prisma.serviceOrder.findFirst({
        where: { deliverableFileId: record.id, OR: [{ userId: user.id }, { customerEmail: user.email }] },
      });
      if (order) authorized = true;
    }

    // 4. Verified Employer accessing CV of an application EXPLICITLY shared by Derech Global
    if (!authorized && user.employerProfileId && (record.entityType === 'CANDIDATE_CV' || record.entityType === 'CANDIDATE_CERT')) {
      const sharedApp = await prisma.application.findFirst({
        where: {
          sharedWithEmployer: true,
          consentConfirmed: true,
          job: { employerId: user.employerProfileId },
          OR: [{ cvFileId: record.id }, { candidate: { cvFileId: record.id } }],
        },
      });
      if (sharedApp) authorized = true;
    }

    if (!authorized) {
      return NextResponse.json({ error: 'Forbidden: you are not authorised to access this private document.' }, { status: 403 });
    }

    const buf = await readPrivateFile(record.storedKey, record.data);
    return new NextResponse(new Uint8Array(buf), {
      status: 200,
      headers: {
        'Content-Type': record.mimeType,
        'Content-Disposition': `attachment; filename="${record.originalName}"`,
        'Cache-Control': 'private, no-store',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Failed to retrieve document.' }, { status: 500 });
  }
}
