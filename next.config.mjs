/** @type {import('next').NextConfig} */
// Use absolute URL for chunks in production so Hostinger/proxy don't break /_next/ paths
const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "";
const assetPrefix = baseUrl && process.env.NODE_ENV === "production" ? baseUrl.replace(/\/$/, "") : "";

const nextConfig = {
  basePath: "",
  assetPrefix: assetPrefix || undefined,
  images: {
    unoptimized: true,
  },
  // Enable static generation
  reactStrictMode: true,
  // API optimization
  poweredByHeader: false,
  // Note: instrumentationHook is no longer needed - instrumentation.ts is automatically detected
  
  // Standalone: single server.js + minimal deps so Hostinger runs the app reliably (avoids 503)
  output: "standalone",
  
  // Skip type checking during build (faster builds on Hostinger)
  typescript: {
    ignoreBuildErrors: false,
  },

  // So live domain behaves like no-cache preview: don't cache HTML (chunk refs stay correct after deploy)
  async headers() {
    return [
      {
        source: "/_next/static/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/:path*",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
        ],
      },
    ];
  },
};

export default nextConfig;