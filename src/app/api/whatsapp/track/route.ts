import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

const trackSchema = z.object({
  buttonLocation: z.string().min(1).max(60),
  pagePath: z.string().min(1).max(240),
  entityType: z.string().max(40).optional(),
  entityId: z.string().max(120).optional(),
  prefilledContext: z.string().max(240).optional(),
  utmSource: z.string().max(100).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = trackSchema.parse(body);
    await prisma.whatsAppClickEvent.create({ data });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
