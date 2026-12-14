import { NextResponse } from 'next/server';
import { z } from 'zod';
import { authenticator } from 'otplib';
import { prisma } from '@/lib/prisma';
import { createSession, verifyPassword } from '@/lib/auth';
import { writeAuditLog } from '@/lib/audit';

const loginSchema = z.object({
  email: z.string().email().toLowerCase(),
  password: z.string().min(1),
  totpCode: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = loginSchema.parse(body);

    const user = await prisma.user.findUnique({
      where: { email: data.email },
      include: { role: true },
    });

    if (!user || user.deletedAt || !user.isActive || user.isSuspended) {
      return NextResponse.json({ error: 'Invalid credentials or suspended account.' }, { status: 401 });
    }

    const valid = await verifyPassword(data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    if (user.twoFactorEnabled && user.twoFactorSecret) {
      if (!data.totpCode) {
        return NextResponse.json({ requiresTwoFactor: true, message: 'Enter your 6-digit authenticator code.' }, { status: 200 });
      }
      const ok = authenticator.verify({ token: data.totpCode.trim(), secret: user.twoFactorSecret });
      if (!ok) {
        return NextResponse.json({ error: 'Invalid two-factor authentication code.' }, { status: 401 });
      }
    }

    await createSession(user.id);
    await writeAuditLog({
      actorUserId: user.id,
      actorEmail: user.email,
      action: 'LOGIN',
      entityType: 'User',
      entityId: user.id,
      summary: `User signed in (${user.role.key})`,
    });

    const redirectTo = user.role.isStaff
      ? '/admin'
      : user.role.key === 'EMPLOYER'
      ? '/employer'
      : '/candidate';

    return NextResponse.json({
      ok: true,
      roleKey: user.role.key,
      isStaff: user.role.isStaff,
      redirectTo,
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Please enter a valid email and password.' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Sign in failed.' }, { status: 500 });
  }
}
