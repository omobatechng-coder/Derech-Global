import { headers } from 'next/headers';
import { prisma } from './prisma';

export async function writeAuditLog(params: {
  actorUserId?: string | null;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  summary: string;
  beforeJson?: unknown;
  afterJson?: unknown;
}) {
  let ipAddress = '127.0.0.1';
  try {
    const hdrs = await headers();
    ipAddress = hdrs.get('x-forwarded-for')?.split(',')[0]?.trim() || '127.0.0.1';
  } catch {
    // non-request context (CLI / cron)
  }

  await prisma.auditLog.create({
    data: {
      actorUserId: params.actorUserId ?? null,
      actorEmail: params.actorEmail,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId ?? null,
      summary: params.summary,
      beforeJson: params.beforeJson ? JSON.parse(JSON.stringify(params.beforeJson)) : undefined,
      afterJson: params.afterJson ? JSON.parse(JSON.stringify(params.afterJson)) : undefined,
      ipAddress,
    },
  });
}
