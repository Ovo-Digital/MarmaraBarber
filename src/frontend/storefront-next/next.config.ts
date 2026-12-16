import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Il/ilce JSON'u process.cwd() ile okunuyor; izleyici bu yolu tek basina gormez.
  outputFileTracingIncludes: {
    "/api/address/provinces": ["./data/address/**/*"],
    "/api/address/towns": ["./data/address/**/*"],
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.shopify.com" },
      { protocol: "https", hostname: "*.myshopify.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "cdn-parfois.mncdn.com" },
    ],
  },
};

export default nextConfig;
