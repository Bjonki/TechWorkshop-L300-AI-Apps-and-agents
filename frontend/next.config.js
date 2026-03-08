/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  
  // API routes will proxy to backend
  async rewrites() {
    return [
      {
        source: '/api/agents/:path*',
        destination: `${process.env.BACKEND_URL || 'http://localhost:8000'}/api/agents/:path*`,
      },
      {
        source: '/api/events/:path*',
        destination: `${process.env.BACKEND_URL || 'http://localhost:8000'}/api/events/:path*`,
      },
      {
        source: '/api/chat/:path*',
        destination: `${process.env.BACKEND_URL || 'http://localhost:8001'}/api/chat/:path*`,
      },
    ];
  },
  
  // Future: Uncomment to enable redirects when deprecating old routes
  // async redirects() {
  //   return [
  //     { source: '/kingdom-world', destination: '/kingdom', permanent: false },
  //     { source: '/little-council', destination: '/council', permanent: false },
  //   ];
  // },
};

module.exports = nextConfig;
