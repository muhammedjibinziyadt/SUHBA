const isVinext =
  process.argv.some((arg) => /(?:^|[\\/])(vite|vinext|cf)(?:$|[.\\/-])/i.test(arg)) ||
  Boolean(process.env.WORKERS_CI);

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Optimize for SSR
  reactStrictMode: true,

  // Image optimization
  images: {
    formats: ['image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
  },

  // Performance optimizations
  compress: true,
  experimental: {
    optimizePackageImports: ['lucide-react', 'framer-motion'],
  },

  // Keep standalone for Next.js while letting vinext emit Cloudflare Workers output
  ...(isVinext ? {} : { output: 'standalone' }),
};

export default nextConfig;
