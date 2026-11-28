/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // Static images: reuse them for a day and refresh in the background afterwards.
  async headers() {
    const cache = [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }]
    return [
      { source: "/images/:path*", headers: cache },
      { source: "/logo.webp", headers: cache },
    ]
  },
}

export default nextConfig
