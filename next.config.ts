import type { NextConfig } from 'next';

const isPreviewStaging = process.env.IS_PREVIEW_STAGING === 'true';

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async headers() {
    const baseHeaders = [
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
    ];
    if (isPreviewStaging) {
      baseHeaders.push({ key: 'X-Robots-Tag', value: 'noindex, nofollow' });
    }
    return [{ source: '/(.*)', headers: baseHeaders }];
  },
};

export default nextConfig;
