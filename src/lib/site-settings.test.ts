import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import { getBannerMediaType, normalizeBannerSetting } from "./site-settings";

describe("banner media settings", () => {
  it("keeps existing plain image URLs compatible", () => {
    assert.deepEqual(normalizeBannerSetting("https://store.example/banner.jpg"), {
      url: "https://store.example/banner.jpg",
      mediaType: "image",
    });
  });

  it("detects legacy video URLs and reads the new setting format", () => {
    assert.equal(normalizeBannerSetting("https://store.example/intro.mp4?token=abc")?.mediaType, "video");
    assert.deepEqual(normalizeBannerSetting({ url: "https://store.example/promo", mediaType: "video" }), {
      url: "https://store.example/promo",
      mediaType: "video",
    });
  });

  it("accepts common image formats and MP4/WebM videos, while rejecting unsupported video types", () => {
    assert.equal(getBannerMediaType({ type: "image/jpeg", size: 1024 }), "image");
    assert.equal(getBannerMediaType({ type: "video/mp4", size: 1024 }), "video");
    assert.equal(getBannerMediaType({ type: "video/webm", size: 1024 }), "video");
    assert.throws(() => getBannerMediaType({ type: "video/quicktime", size: 1024 }), /MP4\/WebM/);
    assert.throws(() => getBannerMediaType({ type: "video/mp4", size: 51 * 1024 * 1024 }), /50 MB/);
  });
});