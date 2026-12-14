import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { createSession, hashPassword } from '@/lib/auth';
import { writeAuditLog } from '@/lib/audit';
import { slugify } from '@/lib/jobs';

const registerSchema = z.object({
  fullName: z.string().min(2).max(100),
  email: z.string().email().toLowerCase(),
  phone: z.string().min(6).max(30).optional().or(z.literal('')),
  password: z.string().min(8).max(128),
  accountType: z.enum(['CANDIDATE', 'EMPLOYER']),
  companyName: z.string().max(140).optional(),
  consentAccepted: z.boolean().refine((v) => v === true, 'You must accept the Privacy Policy & NDPA data consent.'),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = registerSchema.parse(body);

    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
    }

    if (data.accountType === 'EMPLOYER' && (!data.companyName || data.companyName.trim().length < 2)) {
      return NextResponse.json({ error: 'Company or organisation name is required for employers.' }, { status: 400 });
    }

    const role = await prisma.role.findUnique({ where: { key: data.accountType } });
    if (!role) {
      return NextResponse.json({ error: 'System roles not initialized.' }, { status: 500 });
    }

    const passwordHash = await hashPassword(data.password);

    const user = await prisma.user.create({
      data: {
        email: data.email,
        fullName: data.fullName.trim(),
        phone: data.phone || null,
        passwordHash,
        roleId: role.id,
      },
    });

    if (data.accountType === 'CANDIDATE') {
      await prisma.candidateProfile.create({
        data: {
          userId: user.id,
          country: 'Nigeria',
          state: 'Lagos',
          profileCompletionPct: 20,
          shareConsentGiven: true,
          shareConsentAt: new Date(),
        },
      });
    } else {
      const baseSlug = slugify(data.companyName!);
      const uniqueSlug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;
      await prisma.employerProfile.create({
        data: {
          userId: user.id,
          companyName: data.companyName!.trim(),
          slug: uniqueSlug,
          country: 'Nigeria',
          state: 'Lagos',
          verificationStatus: 'PENDING',
        },
      });
    }

    await prisma.consentRecord.create({
      data: {
        userId: user.id,
        email: user.email,
        consentType: 'ACCOUNT_PRIVACY',
        consentText: 'Accepted Derech Global Privacy Policy, Terms & Conditions, and NDPA 2023 data processing notice.',
        granted: true,
      },
    });

    await createSession(user.id);
    await writeAuditLog({
      actorUserId: user.id,
      actorEmail: user.email,
      action: 'REGISTER',
      entityType: 'User',
      entityId: user.id,
      summary: `Registered ${data.accountType} account (${user.email})`,
    });

    return NextResponse.json({
      ok: true,
      roleKey: data.accountType,
      redirectTo: data.accountType === 'EMPLOYER' ? '/employer' : '/candidate',
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors[0]?.message || 'Invalid registration data.' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Registration failed.' }, { status: 500 });
  }
}
