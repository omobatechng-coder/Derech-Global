import { cookies, headers } from 'next/headers';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { prisma } from './prisma';
import { hasPermission, PermissionKey } from './permissions';

export const SESSION_COOKIE_NAME = 'dg_session';
const SESSION_TTL_DAYS = 7;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSession(userId: string) {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);
  const hdrs = await headers();
  const ipAddress = hdrs.get('x-forwarded-for')?.split(',')[0]?.trim() || '127.0.0.1';
  const userAgent = hdrs.get('user-agent') || 'unknown';

  await prisma.session.create({
    data: { token, userId, expiresAt, ipAddress, userAgent },
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt,
  });

  await prisma.user.update({
    where: { id: userId },
    data: { lastLoginAt: new Date() },
  });

  return token;
}

export async function destroySession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (token) {
    await prisma.session.deleteMany({ where: { token } });
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export type SessionUser = {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  roleKey: string;
  roleName: string;
  isStaff: boolean;
  permissions: string[];
  twoFactorEnabled: boolean;
  candidateProfileId: string | null;
  employerProfileId: string | null;
};

export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await prisma.session.findUnique({
    where: { token },
    include: {
      user: {
        include: {
          role: true,
          candidateProfile: { select: { id: true } },
          employerProfile: { select: { id: true } },
        },
      },
    },
  });

  if (!session || session.expiresAt < new Date()) {
    if (session) await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }

  const u = session.user;
  if (!u.isActive || u.isSuspended || u.deletedAt) return null;

  return {
    id: u.id,
    email: u.email,
    fullName: u.fullName,
    phone: u.phone,
    roleKey: u.role.key,
    roleName: u.role.name,
    isStaff: u.role.isStaff,
    permissions: Array.isArray(u.role.permissions) ? (u.role.permissions as string[]) : [],
    twoFactorEnabled: u.twoFactorEnabled,
    candidateProfileId: u.candidateProfile?.id ?? null,
    employerProfileId: u.employerProfile?.id ?? null,
  };
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) throw new Error('UNAUTHORIZED');
  return user;
}

export async function requireStaffPermission(permission: PermissionKey): Promise<SessionUser> {
  const user = await requireUser();
  if (!user.isStaff || !hasPermission(user.roleKey, user.permissions, permission)) {
    throw new Error('FORBIDDEN');
  }
  return user;
}
