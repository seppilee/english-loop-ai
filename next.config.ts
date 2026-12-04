import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async headers() {
    return [{ source: '/audio/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400' }] }];
  },
  outputFileTracingIncludes: {
    '/api/pronunciation': ['./assets/course-audio/*.bin'],
  },
};

export default nextConfig;
