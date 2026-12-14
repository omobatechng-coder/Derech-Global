import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { writeAuditLog } from '@/lib/audit';

const createReqSchema = z.object({
  contactName: z.string().min(2).max(120),
  companyName: z.string().min(2).max(140),
  contactEmail: z.string().email().toLowerCase(),
  contactPhone: z.string().min(6).max(30),
  serviceType: z.string().min(2).max(80),
  roleTitle: z.string().min(2).max(140),
  vacanciesCount: z.coerce.number().int().min(1).max(500).default(1),
  location: z.string().min(2).max(120),
  salaryBudget: z.string().max(100).optional(),
  timeline: z.string().max(100).optional(),
  requirements: z.string().min(15).max(5000),
});

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    const data = createReqSchema.parse(await req.json());
    const requestNumber = `DG-REC-${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;

    const record = await prisma.managedRecruitmentRequest.create({
      data: {
        requestNumber,
        employerId: user?.employerProfileId ?? null,
        contactName: data.contactName.trim(),
        companyName: data.companyName.trim(),
        contactEmail: data.contactEmail,
        contactPhone: data.contactPhone.trim(),
        serviceType: data.serviceType,
        roleTitle: data.roleTitle.trim(),
        vacanciesCount: data.vacanciesCount,
        location: data.location.trim(),
        salaryBudget: data.salaryBudget || null,
        timeline: data.timeline || null,
        requirements: data.requirements.trim(),
        status: 'SUBMITTED',
      },
    });

    await writeAuditLog({
      actorUserId: user?.id ?? null,
      actorEmail: data.contactEmail,
      action: 'CREATE',
      entityType: 'ManagedRecruitmentRequest',
      entityId: record.id,
      summary: `Submitted Managed Recruitment request ${requestNumber} for ${data.companyName} (${data.roleTitle})`,
    });

    return NextResponse.json({ ok: true, request: record });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors[0]?.message || 'Invalid recruitment request.' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Unable to submit recruitment request.' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  // Employer approves or declines a quotation -> auto-generates Invoice on approval!
  const user = await getCurrentUser();
  if (!user || !user.employerProfileId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { quotationId, decision } = await req.json();
  if (!['APPROVED', 'DECLINED'].includes(decision)) {
    return NextResponse.json({ error: 'Invalid decision.' }, { status: 400 });
  }

  const quote = await prisma.quotation.findFirst({
    where: {
      id: String(quotationId),
      OR: [{ employerId: user.employerProfileId }, { request: { employerId: user.employerProfileId } }],
    },
    include: { request: true },
  });
  if (!quote) return NextResponse.json({ error: 'Quotation not found.' }, { status: 404 });

  await prisma.quotation.update({
    where: { id: quote.id },
    data: { status: decision, approvedAt: decision === 'APPROVED' ? new Date() : null },
  });

  await prisma.managedRecruitmentRequest.update({
    where: { id: quote.requestId },
    data: { status: decision === 'APPROVED' ? 'APPROVED' : 'UNDER_REVIEW' },
  });

  let invoice = null;
  if (decision === 'APPROVED') {
    const invoiceNumber = `INV-REC-${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;
    invoice = await prisma.invoice.create({
      data: {
        invoiceNumber,
        employerId: user.employerProfileId,
        userId: user.id,
        customerName: quote.request.companyName,
        customerEmail: quote.request.contactEmail,
        sourceType: 'MANAGED_RECRUITMENT',
        sourceId: quote.requestId,
        description: `Managed Recruitment Quotation ${quote.quoteNumber}: ${quote.request.roleTitle}`,
        amountNgn: quote.totalNgn,
        status: 'UNPAID',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });
  }

  await writeAuditLog({
    actorUserId: user.id,
    actorEmail: user.email,
    action: decision === 'APPROVED' ? 'APPROVE' : 'REJECT',
    entityType: 'Quotation',
    entityId: quote.id,
    summary: `Employer ${decision.toLowerCase()} quotation ${quote.quoteNumber}`,
  });

  return NextResponse.json({ ok: true, decision, invoice });
}
