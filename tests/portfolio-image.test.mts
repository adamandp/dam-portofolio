import test from "node:test";
import assert from "node:assert/strict";
import { canOptimizePortfolioImage, portfolioImageHost, portfolioImagePath } from "../lib/portfolio-image.ts";
test("only local and trusted portfolio bucket images are optimized", () => {
  assert.equal(canOptimizePortfolioImage("/assets/dam.jpeg"), true);
  assert.equal(canOptimizePortfolioImage("https://" + portfolioImageHost + portfolioImagePath + "1/cover.png"), true);
  assert.equal(canOptimizePortfolioImage("https://" + portfolioImageHost + "/other-bucket/cover.png"), false);
  assert.equal(canOptimizePortfolioImage("https://" + portfolioImageHost + portfolioImagePath + "cover.png?token=secret"), false);
  assert.equal(canOptimizePortfolioImage("https://playground.adamandp.com/portfolio-assets/projects/1.png"), false);
  assert.equal(canOptimizePortfolioImage("//example.org/cover.png"), false);
});
