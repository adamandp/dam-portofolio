import "server-only";

import { Client } from "minio";

const endpointValue = process.env.PORTFOLIO_STORAGE_ENDPOINT;
const region = process.env.PORTFOLIO_STORAGE_REGION;
const bucketName = process.env.PORTFOLIO_STORAGE_BUCKET;
const accessKey = process.env.PORTFOLIO_STORAGE_ACCESS_KEY;
const secretKey = process.env.PORTFOLIO_STORAGE_SECRET_KEY;

if (!endpointValue || !region || !bucketName || !accessKey || !secretKey) {
  throw new Error("Portfolio object storage environment is incomplete.");
}

const endpoint = new URL(endpointValue);
const publicOrigin = process.env.PORTFOLIO_PLAYGROUND === "1" && process.env.PORTFOLIO_PUBLIC_STORAGE_ORIGIN === "https://playground.adamandp.com"
  ? "https://playground.adamandp.com" : endpoint.origin;
export const portfolioBucket: string = bucketName;
export const maxPortfolioImageSize = 4 * 1024 * 1024;

export const portfolioStorage = new Client({
  endPoint: endpoint.hostname,
  port: endpoint.port ? Number(endpoint.port) : 443,
  useSSL: endpoint.protocol === "https:",
  accessKey,
  secretKey,
  region,
  pathStyle: true,
});

export function getPortfolioPublicUrl(objectKey: string) {
  const encodedKey = objectKey.split("/").map(encodeURIComponent).join("/");
  return publicOrigin + "/" + encodeURIComponent(portfolioBucket) + "/" + encodedKey;
}

export function getPortfolioObjectKey(publicUrl: string) {
  const parsed = new URL(publicUrl);
  if (parsed.origin !== publicOrigin) return null;

  const prefix = "/" + portfolioBucket + "/";
  if (!parsed.pathname.startsWith(prefix)) return null;

  const objectKey = decodeURIComponent(parsed.pathname.slice(prefix.length));
  if (!objectKey.startsWith("projects/") || objectKey.includes("..")) return null;

  return objectKey;
}

export function detectPortfolioImage(buffer: Buffer, mimeType: string) {
  const signatures: Record<string, { extension: string; valid: (value: Buffer) => boolean }> = {
    "image/jpeg": { extension: "jpg", valid: (value) => value.length >= 3 && value[0] === 0xff && value[1] === 0xd8 && value[2] === 0xff },
    "image/png": { extension: "png", valid: (value) => value.length >= 8 && value.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
    "image/webp": { extension: "webp", valid: (value) => value.length >= 12 && value.toString("ascii", 0, 4) === "RIFF" && value.toString("ascii", 8, 12) === "WEBP" },
    "image/gif": { extension: "gif", valid: (value) => value.length >= 6 && ["GIF87a", "GIF89a"].includes(value.toString("ascii", 0, 6)) },
    "image/avif": { extension: "avif", valid: (value) => value.length >= 12 && value.toString("ascii", 4, 8) === "ftyp" && ["avif", "avis"].includes(value.toString("ascii", 8, 12)) },
  };

  const signature = signatures[mimeType];
  return signature?.valid(buffer) ? signature : null;
}
