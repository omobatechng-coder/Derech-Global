import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Sign in to save jobs.' }, { status: 401 });
  const { id: jobId } = await context.params;
  const existing = await prisma.savedJob.findUnique({ where: { userId_jobId: { userId: user.id, jobId } } });
  if (existing) {
    await prisma.savedJob.delete({ where: { id: existing.id } });
    return NextResponse.json({ saved: false });
  }
  await prisma.savedJob.create({ data: { userId: user.id, jobId } });
  return NextResponse.json({ saved: true });
}
