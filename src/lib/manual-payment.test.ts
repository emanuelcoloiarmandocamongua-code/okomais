import { describe, expect, test } from "bun:test";
import { EXPRESS_PAYMENT, pendingOrderCount, receiptMessage } from "./manual-payment";

describe("Manual Express payment", () => {
  test("uses the store number requested by the owner", () => {
    expect(EXPRESS_PAYMENT.number).toBe("955422203");
  });
  test("payment selection does not confirm payment", () => {
    expect(EXPRESS_PAYMENT.initialStatus).toBe("pendente");
  });
  test("receipt message contains the payment total", () => {
    expect(receiptMessage("14 500 Kz")).toContain("14 500 Kz");
  });
  test("the admin notification counts pending purchases only", () => {
    expect(pendingOrderCount([{ status: "pendente" }, { status: "paga" }, { status: "cancelada" }, { status: "pendente" }])).toBe(2);
  });
});