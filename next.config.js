/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['localhost'],
  },
  // Vercel optimizations
  poweredByHeader: false,
  compress: true,
  // Enable static exports for better performance
  output: 'standalone',
}

module.exports = nextConfig
