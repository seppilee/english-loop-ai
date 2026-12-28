import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async headers() {
    return [{ source: '/audio/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400' }] }];
  },
  async rewrites() {
    return [{ source: '/vocabulary/:word([a-z]+)', destination: '/vocabulary/:word.html' }];
  },
  outputFileTracingIncludes: {
    '/api/pronunciation': ['./assets/course-audio/*.bin'],
  },
};

export default nextConfig;
