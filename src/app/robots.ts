import type { MetadataRoute } from 'next';
import { getSiteConfig } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export default async function robots(): Promise<MetadataRoute.Robots> {
  if (process.env.IS_PREVIEW_STAGING === 'true') {
    return {
      rules: [{ userAgent: '*', disallow: '/' }],
    };
  }
  const config = await getSiteConfig();
  const base = config.domain.replace(/\/$/, '');
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/candidate', '/employer', '/api/'],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
