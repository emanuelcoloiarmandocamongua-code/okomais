import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import { whatsappLink, WHATSAPP_PHONE } from "./WhatsAppButton";

describe("store WhatsApp links", () => {
  test("opens the official store number over HTTPS", () => {
    const url = new URL(whatsappLink());
    assert.equal(WHATSAPP_PHONE, "244955422203");
    assert.equal(url.protocol, "https:");
    assert.equal(url.hostname, "wa.me");
    assert.equal(url.pathname, "/244955422203");
  });

  test("preserves a product name in the prefilled message", () => {
    const message = "Olá, quero comprar: Piscina Intex";
    const url = new URL(whatsappLink(message));
    assert.equal(url.searchParams.get("text"), message);
  });
});