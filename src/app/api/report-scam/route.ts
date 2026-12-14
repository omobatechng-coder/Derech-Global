import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

const reportSchema = z.object({
  jobId: z.string().min(1),
  reporterName: z.string().max(100).optional(),
  reporterEmail: z.string().email(),
  reason: z.string().min(3).max(120),
  details: z.string().min(10).max(2000),
});

export async function POST(req: Request) {
  try {
    const data = reportSchema.parse(await req.json());
    const job = await prisma.job.findUnique({ where: { id: data.jobId } });
    if (!job) {
      return NextResponse.json({ error: 'Job listing not found.' }, { status: 404 });
    }
    const report = await prisma.jobReport.create({
      data: {
        jobId: data.jobId,
        reporterName: data.reporterName || null,
        reporterEmail: data.reporterEmail,
        reason: data.reason,
        details: data.details,
      },
    });
    return NextResponse.json({ ok: true, id: report.id });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors[0]?.message || 'Invalid report fields.' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to submit report.' }, { status: 500 });
  }
}
