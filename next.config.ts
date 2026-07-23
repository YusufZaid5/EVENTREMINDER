import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  serverExternalPackages: ['web-push', '@prisma/client'],
  experimental: {},
}

export default nextConfig
