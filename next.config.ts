import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  ...(process.env.PORTFOLIO_BUILD_STAGING === "1" ? { distDir: ".next-playground-stage" } : {}),
  allowedDevOrigins: ["217.217.46.222"],
};

export default nextConfig;
