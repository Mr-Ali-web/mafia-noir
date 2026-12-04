import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1", "localhost", "*.vercel.run", "*.p1.mlaiworld.com"],
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
