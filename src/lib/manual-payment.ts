export const EXPRESS_PAYMENT = {
  number: "955422203",
  displayNumber: "955 422 203",
  method: "Multicaixa Express",
  initialStatus: "pendente",
} as const;

export function receiptMessage(total: string): string {
  return `Olá OKOmais Angola, quero enviar o comprovativo do pagamento por Multicaixa Express para ${EXPRESS_PAYMENT.displayNumber}. Total: ${total}. Vou anexar o comprovativo e o número da encomenda nesta conversa.`;
}

export function pendingOrderCount(orders: { status: string }[]): number {
  return orders.filter((order) => order.status === "pendente").length;
}