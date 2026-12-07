import type { NextConfig } from "next";

// Every page is static content, so the whole site is pre-rendered at build time.
const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
