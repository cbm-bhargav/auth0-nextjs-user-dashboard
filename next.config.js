/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['@prisma/client', 'prisma']
  }
}

module.exports = {
  reactStrictMode: false,
  // optional
  productionBrowserSourceMaps: true,
}