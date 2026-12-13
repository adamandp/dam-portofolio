// Optimize only local files and the explicitly trusted public portfolio bucket.
// Keep playground and other legacy URLs on the existing direct-image behavior.
export const portfolioImageHost = "br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech";
export const portfolioImagePath = "/portfolio-assets/projects/";

export function canOptimizePortfolioImage(src: string): boolean {
  if (src.startsWith("/") && !src.startsWith("//")) return true;
  try {
    const url = new URL(src);
    return url.protocol === "https:" && url.hostname === portfolioImageHost &&
      !url.port && !url.username && !url.password && !url.search && !url.hash &&
      url.pathname.startsWith(portfolioImagePath);
  } catch {
    return false;
  }
}
