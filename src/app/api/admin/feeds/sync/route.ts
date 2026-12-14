import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireStaffPermission } from '@/lib/auth';
import { PERMISSIONS } from '@/lib/permissions';
import { computeDuplicateHash, slugify } from '@/lib/jobs';
import { writeAuditLog } from '@/lib/audit';

/**
 * Syncs ONLY explicitly approved public/partner job APIs (Arbeitnow / Remotive)
 * and routes all imported listings into PENDING_APPROVAL moderation queue by default.
 */
export async function POST(req: Request) {
  try {
    const actor = await requireStaffPermission(PERMISSIONS.JOBS_MODERATE);
    const { feedId } = await req.json();
    const feed = await prisma.approvedJobFeed.findUniqueOrThrow({ where: { id: String(feedId) } });
    if (!feed.isEnabled) {
      return NextResponse.json({ error: 'Feed is currently disabled.' }, { status: 400 });
    }

    const res = await fetch(feed.endpointUrl, { headers: { Accept: 'application/json' } });
    if (!res.ok) {
      return NextResponse.json({ error: `Upstream API returned HTTP ${res.status}` }, { status: 502 });
    }
    const json = await res.json();
    const items: Array<{
      title: string;
      company: string;
      location: string;
      description: string;
      url: string;
      remote: boolean;
    }> = [];

    if (feed.provider === 'ARBEITNOW' && Array.isArray(json.data)) {
      for (const j of json.data.slice(0, 10)) {
        items.push({
          title: String(j.title || ''),
          company: String(j.company_name || 'Verified Remote Employer'),
          location: String(j.location || 'Remote / International'),
          description: String(j.description || '').replace(/<[^>]+>/g, ' ').slice(0, 3000),
          url: String(j.url || feed.endpointUrl),
          remote: Boolean(j.remote),
        });
      }
    } else if (feed.provider === 'REMOTIVE' && Array.isArray(json.jobs)) {
      for (const j of json.jobs.slice(0, 10)) {
        items.push({
          title: String(j.title || ''),
          company: String(j.company_name || 'Verified Remote Employer'),
          location: String(j.candidate_required_location || 'Worldwide Remote'),
          description: String(j.description || '').replace(/<[^>]+>/g, ' ').slice(0, 3000),
          url: String(j.url || feed.endpointUrl),
          remote: true,
        });
      }
    }

    let imported = 0;
    const deadline = new Date(Date.now() + 21 * 24 * 60 * 60 * 1000);
    for (const item of items) {
      if (!item.title) continue;
      const hash = computeDuplicateHash(item.title, item.company, item.location);
      const exists = await prisma.job.findFirst({ where: { duplicateHash: hash, deletedAt: null } });
      if (exists) continue;

      await prisma.job.create({
        data: {
          slug: `${slugify(item.title)}-${Math.random().toString(36).slice(2, 6)}`,
          employerDisplayName: item.company,
          title: item.title,
          description: item.description || `Apply via authorised ${feed.name} listing.`,
          requirements: 'Review full role requirements via the official verified listing.',
          industry: 'International / Remote',
          country: 'International',
          state: item.remote ? 'Remote' : item.location.slice(0, 60),
          locationDisplay: item.location,
          workMode: item.remote ? 'REMOTE' : 'ONSITE',
          employmentType: item.remote ? 'REMOTE' : 'FULL_TIME',
          careerLevel: 'Mid-Level',
          applicationMethod: 'EXTERNAL_OFFICIAL_URL',
          externalApplyUrl: item.url,
          applicationDeadline: deadline,
          expiresAt: deadline,
          sourceType: 'APPROVED_API',
          sourceName: feed.name,
          sourceUrl: item.url,
          duplicateHash: hash,
          approvalStatus: feed.autoApprove ? 'APPROVED' : 'PENDING_APPROVAL',
          publishedAt: feed.autoApprove ? new Date() : null,
        },
      });
      imported++;
    }

    await prisma.approvedJobFeed.update({
      where: { id: feed.id },
      data: { lastSyncAt: new Date(), lastCount: imported },
    });

    await writeAuditLog({
      actorUserId: actor.id,
      actorEmail: actor.email,
      action: 'FEED_SYNC',
      entityType: 'ApprovedJobFeed',
      entityId: feed.id,
      summary: `Synced ${imported} verified listing(s) from ${feed.name} into moderation queue`,
    });

    return NextResponse.json({ ok: true, imported });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Feed sync failed.';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
