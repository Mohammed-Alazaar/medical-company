import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'cdn.draglab.com' },
      { protocol: 'https', hostname: 'cdn.drag-lab.de' },
      { protocol: 'https', hostname: 's3.amazonaws.com' },
    ],
  },
  async rewrites() {
    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3010';
    return [
      // JSON API endpoints
      { source: '/api/:path*', destination: `${apiBase}/api/:path*` },
      // Static assets served by Express (fonts, logos, icons)
      { source: '/assets/:path*', destination: `${apiBase}/assets/:path*` },
      // Sitemap & RSS
      { source: '/sitemap.xml', destination: `${apiBase}/sitemap.xml` },
      { source: '/feed', destination: `${apiBase}/feed` },
      { source: '/robots.txt', destination: `${apiBase}/robots.txt` },
    ];
  },
};

export default nextConfig;
