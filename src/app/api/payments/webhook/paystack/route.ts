import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyPaystackSignature } from '@/lib/payments';
import { writeAuditLog } from '@/lib/audit';

export async function POST(req: Request) {
  const rawBody = await req.text();
  const sig = req.headers.get('x-paystack-signature');
  if (!verifyPaystackSignature(rawBody, sig)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  const event = JSON.parse(rawBody);
  if (event?.event === 'charge.success' && event?.data?.reference) {
    const reference = String(event.data.reference);
    const payment = await prisma.payment.findUnique({
      where: { reference },
      include: { invoice: true },
    });

    if (payment && payment.status !== 'SUCCESS') {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: 'SUCCESS', verifiedAt: new Date(), rawPayload: event },
      });
      await prisma.invoice.update({
        where: { id: payment.invoiceId },
        data: { status: 'PAID', paidAt: new Date() },
      });
      if (payment.invoice.sourceType === 'CAREER_SERVICE' && payment.invoice.sourceId) {
        await prisma.serviceOrder.update({
          where: { id: payment.invoice.sourceId },
          data: { paymentStatus: 'PAID' },
        });
      }
      await writeAuditLog({
        actorEmail: 'paystack-webhook@system',
        action: 'PAYMENT_CONFIRMED',
        entityType: 'Invoice',
        entityId: payment.invoiceId,
        summary: `Paystack payment verified for ${payment.invoice.invoiceNumber} (₦${payment.amountNgn})`,
      });
    }
  }
  return NextResponse.json({ received: true });
}
