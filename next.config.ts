import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingIncludes: {
    '/api/pronunciation': ['./assets/course-audio/*.bin'],
  },
};

export default nextConfig;
