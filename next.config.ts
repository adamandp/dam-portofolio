import type { NextConfig } from "next";
import { portfolioImageHost, portfolioImagePath } from "./lib/portfolio-image";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    remotePatterns: [{protocol: "https", hostname: portfolioImageHost, port: "", pathname: portfolioImagePath + "**", search: ""}],
    formats: ["image/webp"],
    minimumCacheTTL: 86400,
  },
  ...(process.env.PORTFOLIO_BUILD_STAGING === "1" ? { distDir: ".next-playground-stage" } : {}),
  allowedDevOrigins: ["217.217.46.222", "playground.adamandp.com"],
};

export default nextConfig;
