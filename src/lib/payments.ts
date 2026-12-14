import crypto from 'crypto';
import { prisma } from './prisma';

export async function initializePaymentSession(params: {
  invoiceId: string;
  invoiceNumber: string;
  email: string;
  amountNgn: number;
  gateway: string;
  callbackUrl: string;
}) {
  const reference = `DG-${Date.now()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

  const payment = await prisma.payment.create({
    data: {
      invoiceId: params.invoiceId,
      reference,
      gateway: params.gateway,
      amountNgn: params.amountNgn,
      currency: 'NGN',
      status: 'PENDING',
    },
  });

  if (params.gateway === 'PAYSTACK' && process.env.PAYSTACK_SECRET_KEY) {
    const res = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: params.email,
        amount: params.amountNgn * 100, // kobo
        reference,
        callback_url: params.callbackUrl,
        metadata: { invoiceId: params.invoiceId, invoiceNumber: params.invoiceNumber },
      }),
    });
    const data = await res.json();
    if (data?.status && data?.data?.authorization_url) {
      return { payment, authorizationUrl: data.data.authorization_url as string, mode: 'LIVE_REDIRECT' as const };
    }
  }

  if (params.gateway === 'FLUTTERWAVE' && process.env.FLUTTERWAVE_SECRET_KEY) {
    const res = await fetch('https://api.flutterwave.com/v3/payments', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        tx_ref: reference,
        amount: params.amountNgn,
        currency: 'NGN',
        redirect_url: params.callbackUrl,
        customer: { email: params.email },
        customizations: {
          title: 'Derech Global',
          description: `Invoice ${params.invoiceNumber}`,
        },
      }),
    });
    const data = await res.json();
    if (data?.status === 'success' && data?.data?.link) {
      return { payment, authorizationUrl: data.data.link as string, mode: 'LIVE_REDIRECT' as const };
    }
  }

  // When gateway API keys are not yet configured by Owner, return invoice/bank-transfer confirmation mode cleanly
  return {
    payment,
    authorizationUrl: null,
    mode: 'INVOICE_PENDING' as const,
  };
}

export function verifyPaystackSignature(rawBody: string, signature: string | null): boolean {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret || !signature) return false;
  const hash = crypto.createHmac('sha512', secret).update(rawBody).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(signature));
}
