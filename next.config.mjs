/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'qtcpntzygpssyafpgqqg.supabase.co' },
      { protocol: 'http',  hostname: 'localhost' },
    ],
  },
}

export default nextConfig
