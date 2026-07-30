import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  experimental: {
    serverActions: {
      bodySizeLimit: '6mb',
    },
    staleTimes: {
      dynamic: 0,
      static: 180,
    },
  },
  serverExternalPackages: ['parquetjs'],
};

export default nextConfig;
