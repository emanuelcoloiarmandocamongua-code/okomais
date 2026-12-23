import { describe, expect, it } from "vitest";
import { getBannerMediaType, normalizeBannerSetting } from "./site-settings";

describe("banner media settings", () => {
  it("keeps existing plain image URLs compatible", () => {
    expect(normalizeBannerSetting("https://store.example/banner.jpg")).toEqual({
      url: "https://store.example/banner.jpg",
      mediaType: "image",
    });
  });

  it("detects legacy video URLs and reads the new setting format", () => {
    expect(normalizeBannerSetting("https://store.example/intro.mp4?token=abc")?.mediaType).toBe("video");
    expect(normalizeBannerSetting({ url: "https://store.example/promo", mediaType: "video" })).toEqual({
      url: "https://store.example/promo",
      mediaType: "video",
    });
  });

  it("accepts common image formats and MP4/WebM videos, while rejecting unsupported video types", () => {
    expect(getBannerMediaType({ type: "image/jpeg", size: 1024 })).toBe("image");
    expect(getBannerMediaType({ type: "video/mp4", size: 1024 })).toBe("video");
    expect(getBannerMediaType({ type: "video/webm", size: 1024 })).toBe("video");
    expect(() => getBannerMediaType({ type: "video/quicktime", size: 1024 })).toThrow("MP4/WebM");
    expect(() => getBannerMediaType({ type: "video/mp4", size: 51 * 1024 * 1024 })).toThrow("50 MB");
  });
});