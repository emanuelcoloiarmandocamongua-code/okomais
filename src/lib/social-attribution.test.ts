import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import { captureTrafficSource, resolveTrafficSource } from "./social-attribution";

describe("social traffic attribution", () => {
  test("recognizes TikTok campaign links", () => {
    assert.equal(resolveTrafficSource("https://okomais.lovable.app/?utm_source=tiktok&utm_medium=social"), "tiktok");
  });

  test("recognizes TikTok in-app browser referrals", () => {
    assert.equal(resolveTrafficSource("https://okomais.lovable.app/loja", "https://www.tiktok.com/@creator/video/1"), "tiktok");
  });

  test("keeps a referral through later pages in the same browsing session", () => {
    const values = new Map<string, string>();
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => { values.set(key, value); },
    };

    captureTrafficSource("https://okomais.lovable.app/?utm_source=tiktok", "", storage);
    assert.equal(captureTrafficSource("https://okomais.lovable.app/checkout", "", storage), "tiktok");
  });

  test("accepts other tagged social sources without storing unsafe characters", () => {
    assert.equal(resolveTrafficSource("https://okomais.lovable.app/?utm_source=creator%20network"), "creatornetwork");
  });
});