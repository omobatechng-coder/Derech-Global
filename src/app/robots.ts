import type { MetadataRoute } from 'next';
import { getSiteConfig } from '@/lib/settings';

export default async function robots(): Promise<MetadataRoute.Robots> {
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
