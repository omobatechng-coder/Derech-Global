import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { initializePaymentSession } from '@/lib/payments';
import { writeAuditLog } from '@/lib/audit';

const orderSchema = z.object({
  serviceId: z.string().min(1),
  customerName: z.string().min(2).max(120),
  customerEmail: z.string().email().toLowerCase(),
  customerPhone: z.string().min(6).max(30),
  targetRole: z.string().max(140).optional(),
  targetCountry: z.string().max(100).optional(),
  experienceLevel: z.string().max(80).optional(),
  notes: z.string().max(4000).optional(),
  uploadedFileId: z.string().optional().nullable(),
  discountCode: z.string().max(40).optional(),
  paymentMethod: z.enum(['PAYSTACK', 'FLUTTERWAVE', 'BANK_TRANSFER']).default('PAYSTACK'),
  consentAccepted: z.boolean().refine((v) => v === true, 'Please accept the privacy notice.'),
});

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    const data = orderSchema.parse(await req.json());

    const service = await prisma.careerService.findFirst({
      where: { id: data.serviceId, isActive: true, deletedAt: null },
    });
    if (!service) {
      return NextResponse.json({ error: 'Selected career service is unavailable.' }, { status: 404 });
    }

    let discountAmountNgn = 0;
    let appliedCode: string | null = null;

    if (data.discountCode && data.discountCode.trim()) {
      const code = await prisma.discountCode.findFirst({
        where: {
          code: data.discountCode.trim().toUpperCase(),
          isActive: true,
          deletedAt: null,
          OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
        },
      });
      if (code && (code.maxUses === null || code.usedCount < code.maxUses)) {
        appliedCode = code.code;
        discountAmountNgn =
          code.discountType === 'PERCENT'
            ? Math.round((service.priceNgn * code.value) / 100)
            : Math.min(service.priceNgn, code.value);
        await prisma.discountCode.update({
          where: { id: code.id },
          data: { usedCount: { increment: 1 } },
        });
      }
    }

    const totalAmountNgn = Math.max(0, service.priceNgn - discountAmountNgn);
    const orderNumber = `DG-SRV-${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;

    const order = await prisma.serviceOrder.create({
      data: {
        orderNumber,
        serviceId: service.id,
        userId: user?.id ?? null,
        customerName: data.customerName.trim(),
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone.trim(),
        targetRole: data.targetRole || null,
        targetCountry: data.targetCountry || null,
        experienceLevel: data.experienceLevel || null,
        notes: data.notes || null,
        uploadedFileId: data.uploadedFileId || null,
        subtotalNgn: service.priceNgn,
        discountCode: appliedCode,
        discountAmountNgn,
        totalAmountNgn,
        paymentMethod: data.paymentMethod,
        paymentStatus: 'UNPAID',
        orderStatus: 'ORDER_RECEIVED',
      },
    });

    const invoiceNumber = `INV-${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;
    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber,
        userId: user?.id ?? null,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        sourceType: 'CAREER_SERVICE',
        sourceId: order.id,
        description: `Career Service: ${service.title} (${order.orderNumber})`,
        amountNgn: totalAmountNgn,
        status: 'UNPAID',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    await prisma.consentRecord.create({
      data: {
        userId: user?.id ?? null,
        email: order.customerEmail,
        consentType: 'SERVICE_PROCESSING',
        consentText: `Consented to secure processing of career documents for order ${orderNumber}.`,
        granted: true,
      },
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const paymentSession = await initializePaymentSession({
      invoiceId: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      email: order.customerEmail,
      amountNgn: totalAmountNgn,
      gateway: data.paymentMethod,
      callbackUrl: `${appUrl}/services?ordered=${order.orderNumber}`,
    });

    await writeAuditLog({
      actorUserId: user?.id ?? null,
      actorEmail: order.customerEmail,
      action: 'CREATE',
      entityType: 'ServiceOrder',
      entityId: order.id,
      summary: `Placed career service order ${order.orderNumber} for ${service.title} (₦${totalAmountNgn})`,
    });

    return NextResponse.json({
      ok: true,
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        totalAmountNgn: order.totalAmountNgn,
        invoiceNumber: invoice.invoiceNumber,
        paymentReference: paymentSession.payment.reference,
        paymentMode: paymentSession.mode,
        authorizationUrl: paymentSession.authorizationUrl,
      },
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors[0]?.message || 'Invalid order details.' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Unable to submit service order.' }, { status: 500 });
  }
}
