import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireStaffPermission } from '@/lib/auth';
import { PERMISSIONS } from '@/lib/permissions';
import { writeAuditLog } from '@/lib/audit';

function toCsv(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return 'No records\n';
  const headers = Object.keys(rows[0]);
  const escape = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  return [headers.join(','), ...rows.map((r) => headers.map((h) => escape(r[h])).join(','))].join('\n');
}

export async function GET(req: Request) {
  try {
    const actor = await requireStaffPermission(PERMISSIONS.EXPORT_DATA);
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') || 'revenue';

    let csv = '';
    if (type === 'revenue') {
      const invoices = await prisma.invoice.findMany({ where: { deletedAt: null }, orderBy: { createdAt: 'desc' } });
      csv = toCsv(
        invoices.map((i) => ({
          InvoiceNumber: i.invoiceNumber,
          Customer: i.customerName,
          Email: i.customerEmail,
          SourceType: i.sourceType,
          Description: i.description,
          AmountNGN: i.amountNgn,
          Status: i.status,
          CreatedAt: i.createdAt.toISOString(),
        }))
      );
    } else if (type === 'orders') {
      const orders = await prisma.serviceOrder.findMany({
        where: { deletedAt: null },
        include: { service: { select: { title: true } } },
        orderBy: { createdAt: 'desc' },
      });
      csv = toCsv(
        orders.map((o) => ({
          OrderNumber: o.orderNumber,
          Service: o.service.title,
          Customer: o.customerName,
          Email: o.customerEmail,
          TotalNGN: o.totalAmountNgn,
          PaymentStatus: o.paymentStatus,
          OrderStatus: o.orderStatus,
          CreatedAt: o.createdAt.toISOString(),
        }))
      );
    } else if (type === 'whatsapp') {
      const events = await prisma.whatsAppClickEvent.findMany({ orderBy: { createdAt: 'desc' }, take: 5000 });
      csv = toCsv(
        events.map((e) => ({
          ButtonLocation: e.buttonLocation,
          PagePath: e.pagePath,
          EntityType: e.entityType,
          Context: e.prefilledContext,
          UTM: e.utmSource,
          Timestamp: e.createdAt.toISOString(),
        }))
      );
    } else {
      const apps = await prisma.application.findMany({
        where: { deletedAt: null },
        include: {
          job: { select: { title: true, employerDisplayName: true } },
          candidate: { include: { user: { select: { fullName: true, email: true } } } },
        },
        orderBy: { createdAt: 'desc' },
      });
      csv = toCsv(
        apps.map((a) => ({
          JobTitle: a.job.title,
          Employer: a.job.employerDisplayName,
          Candidate: a.candidate.user.fullName,
          Email: a.candidate.user.email,
          Status: a.statusKey,
          Rating: a.internalRating ?? '',
          SharedWithEmployer: a.sharedWithEmployer ? 'Yes' : 'No',
          AppliedAt: a.createdAt.toISOString(),
        }))
      );
    }

    await writeAuditLog({
      actorUserId: actor.id,
      actorEmail: actor.email,
      action: 'EXPORT',
      entityType: type,
      summary: `Exported ${type} CSV report`,
    });

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="derech-global-${type}-report.csv"`,
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Export failed.';
    return NextResponse.json({ error: msg }, { status: msg === 'FORBIDDEN' ? 403 : 401 });
  }
}
