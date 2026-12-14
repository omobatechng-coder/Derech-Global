import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { calculateProfileCompletion } from '@/lib/jobs';

export async function GET() {
  const user = await getCurrentUser();
  if (!user || !user.candidateProfileId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const profile = await prisma.candidateProfile.findUnique({
    where: { id: user.candidateProfileId },
    include: { user: { select: { fullName: true, email: true, phone: true } } },
  });
  return NextResponse.json({ profile });
}

export async function PUT(req: Request) {
  const user = await getCurrentUser();
  if (!user || !user.candidateProfileId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const body = await req.json();

  if (body.fullName || body.phone !== undefined) {
    await prisma.user.update({
      where: { id: user.id },
      data: {
        fullName: body.fullName ? String(body.fullName).trim() : undefined,
        phone: body.phone !== undefined ? String(body.phone).trim() || null : undefined,
      },
    });
  }

  const updateData = {
    headline: body.headline ?? undefined,
    bio: body.bio ?? undefined,
    country: body.country ?? undefined,
    state: body.state ?? undefined,
    city: body.city ?? undefined,
    highestQualification: body.highestQualification ?? undefined,
    yearsExperience: body.yearsExperience !== undefined ? Number(body.yearsExperience) || 0 : undefined,
    qualifications: Array.isArray(body.qualifications) ? body.qualifications : undefined,
    workExperience: Array.isArray(body.workExperience) ? body.workExperience : undefined,
    skills: Array.isArray(body.skills) ? body.skills : undefined,
    professionalLinks: body.professionalLinks && typeof body.professionalLinks === 'object' ? body.professionalLinks : undefined,
    preferredLocations: Array.isArray(body.preferredLocations) ? body.preferredLocations : undefined,
    preferredTypes: Array.isArray(body.preferredTypes) ? body.preferredTypes : undefined,
    cvFileId: body.cvFileId !== undefined ? body.cvFileId : undefined,
    certificateFileIds: Array.isArray(body.certificateFileIds) ? body.certificateFileIds : undefined,
    shareConsentGiven: typeof body.shareConsentGiven === 'boolean' ? body.shareConsentGiven : undefined,
    shareConsentAt: body.shareConsentGiven === true ? new Date() : undefined,
  };

  const current = await prisma.candidateProfile.update({
    where: { id: user.candidateProfileId },
    data: updateData,
  });

  const completion = calculateProfileCompletion(current);
  const updated = await prisma.candidateProfile.update({
    where: { id: current.id },
    data: { profileCompletionPct: completion },
  });

  return NextResponse.json({ ok: true, profile: updated });
}
