import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import { EXPRESS_PAYMENT, pendingOrderCount, receiptMessage } from "./manual-payment";

describe("Manual Express payment", () => {
  test("uses the store number requested by the owner", () => {
    assert.equal(EXPRESS_PAYMENT.number, "955422203");
  });
  test("payment selection does not confirm payment", () => {
    assert.equal(EXPRESS_PAYMENT.initialStatus, "pendente");
  });
  test("receipt message contains the payment total", () => {
    assert.ok(receiptMessage("14 500 Kz").includes("14 500 Kz"));
  });
  test("the admin notification counts pending purchases only", () => {
    assert.equal(pendingOrderCount([{ status: "pendente" }, { status: "paga" }, { status: "cancelada" }, { status: "pendente" }] ), 2);
  });
});