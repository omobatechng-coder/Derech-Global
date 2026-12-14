import { NextResponse } from 'next/server';
import { authenticator } from 'otplib';
import QRCode from 'qrcode';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/auth';
import { writeAuditLog } from '@/lib/audit';

export async function GET() {
  try {
    const user = await requireUser();
    const secret = authenticator.generateSecret();
    const otpauth = authenticator.keyuri(user.email, 'Derech Global', secret);
    const qrDataUrl = await QRCode.toDataURL(otpauth);
    return NextResponse.json({ secret, qrDataUrl, enabled: user.twoFactorEnabled });
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const body = await req.json();
    if (body.action === 'disable') {
      await prisma.user.update({
        where: { id: user.id },
        data: { twoFactorEnabled: false, twoFactorSecret: null },
      });
      await writeAuditLog({
        actorUserId: user.id,
        actorEmail: user.email,
        action: 'UPDATE',
        entityType: 'User',
        entityId: user.id,
        summary: 'Disabled TOTP 2FA',
      });
      return NextResponse.json({ ok: true, enabled: false });
    }

    const { secret, code } = body;
    if (!secret || !code || !authenticator.verify({ token: String(code).trim(), secret: String(secret) })) {
      return NextResponse.json({ error: 'Invalid verification code.' }, { status: 400 });
    }
    await prisma.user.update({
      where: { id: user.id },
      data: { twoFactorEnabled: true, twoFactorSecret: String(secret) },
    });
    await writeAuditLog({
      actorUserId: user.id,
      actorEmail: user.email,
      action: 'UPDATE',
      entityType: 'User',
      entityId: user.id,
      summary: 'Enabled TOTP 2FA',
    });
    return NextResponse.json({ ok: true, enabled: true });
  } catch {
    return NextResponse.json({ error: 'Failed to update 2FA settings.' }, { status: 500 });
  }
}
