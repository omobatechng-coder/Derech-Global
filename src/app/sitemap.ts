import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';
import { getSiteConfig } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const config = await getSiteConfig();
  const base = config.domain.replace(/\/$/, '');

  const [services, jobs, posts, pages] = await Promise.all([
    prisma.careerService.findMany({ where: { isActive: true, deletedAt: null }, select: { slug: true, updatedAt: true } }),
    prisma.job.findMany({
      where: { approvalStatus: 'APPROVED', deletedAt: null, expiresAt: { gte: new Date() } },
      select: { slug: true, updatedAt: true },
    }),
    prisma.blogPost.findMany({ where: { isPublished: true, deletedAt: null }, select: { slug: true, updatedAt: true } }),
    prisma.cmsPage.findMany({ where: { isPublished: true, deletedAt: null }, select: { slug: true, updatedAt: true } }),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: new Date(), changeFrequency: 'daily', priority: 1.0 },
    { url: `${base}/about`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/services`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/jobs`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.95 },
    { url: `${base}/employers`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.85 },
    { url: `${base}/recruitment-solutions`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.85 },
    { url: `${base}/resources`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/contact`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.7 },
  ];

  return [
    ...staticRoutes,
    ...services.map((s) => ({ url: `${base}/services/${s.slug}`, lastModified: s.updatedAt, priority: 0.85 })),
    ...jobs.map((j) => ({ url: `${base}/jobs/${j.slug}`, lastModified: j.updatedAt, priority: 0.9 })),
    ...posts.map((p) => ({ url: `${base}/resources/${p.slug}`, lastModified: p.updatedAt, priority: 0.75 })),
    ...pages
      .filter((p) => p.slug !== 'about')
      .map((p) => ({ url: `${base}/legal/${p.slug}`, lastModified: p.updatedAt, priority: 0.5 })),
  ];
}
