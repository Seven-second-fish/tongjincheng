import type { NextConfig } from 'next';

const apiPort = process.env.API_PORT ?? '3001';

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `http://127.0.0.1:${apiPort}/api/:path*`,
      },
      {
        source: '/health',
        destination: `http://127.0.0.1:${apiPort}/health`,
      },
    ];
  },
};

export default nextConfig;
