import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // usado pelo Dockerfile
  output: "standalone",
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
