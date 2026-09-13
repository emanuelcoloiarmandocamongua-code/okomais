import logoUrl from "@/assets/oko-logo.png";
import type { Order } from "./orders";
import { formatKz } from "./store";

export const OKO_WHATSAPP = "244935001937";

const STORE = {
  name: "OKOmais Angola",
  tagline: "Tudo o que precisa num só lugar",
  phone: "+244 935 001 937",
  address: "Luanda, Angola",
};

export function reportFilename(order: Order) {
  return `OKOmais Angola-Relatorio-${order.code}.docx`;
}

export function paymentLabel(order: Order) {
  if (order.status === "paga") return "PAGO";
  if (order.status === "cancelada") return "ENCOMENDA CANCELADA";
  return "PAGAMENTO PENDENTE";
}

async function loadLogo(): Promise<ArrayBuffer | null> {
  try {
    const res = await fetch(logoUrl);
    if (!res.ok) return null;
    return await res.arrayBuffer();
  } catch {
    return null;
  }
}

/** Gera o relatório/comprovativo da encomenda em Word (.docx). */
export async function buildOrderDocx(order: Order): Promise<{ blob: Blob; filename: string }> {
  const {
    Document,
    Packer,
    Paragraph,
    TextRun,
    Table,
    TableRow,
    TableCell,
    ImageRun,
    AlignmentType,
    BorderStyle,
    WidthType,
    ShadingType,
    HeadingLevel,
  } = await import("docx");

  const border = { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" };
  const borders = { top: border, bottom: border, left: border, right: border };
  const margins = { top: 80, bottom: 80, left: 120, right: 120 };

  const cell = (text: string, opts?: { bold?: boolean; width: number; fill?: string; right?: boolean }) =>
    new TableCell({
      borders,
      margins,
      width: { size: opts?.width ?? 2340, type: WidthType.DXA },
      shading: opts?.fill ? { fill: opts.fill, type: ShadingType.CLEAR } : undefined,
      children: [
        new Paragraph({
          alignment: opts?.right ? AlignmentType.RIGHT : AlignmentType.LEFT,
          children: [new TextRun({ text, bold: opts?.bold })],
        }),
      ],
    });

  const info = (label: string, value: string) =>
    new TableRow({
      children: [
        cell(label, { bold: true, width: 3000, fill: "EEF4FC" }),
        cell(value || "—", { width: 6360 }),
      ],
    });

  const logo = await loadLogo();
  const dt = new Date(order.created_at);

  const header: (InstanceType<typeof Paragraph>)[] = [];
  if (logo) {
    header.push(
      new Paragraph({
        children: [
          new ImageRun({
            type: "png",
            data: logo,
            transformation: { width: 150, height: 60 },
            altText: { title: "OKOmais Angola", description: "Logotipo OKOmais Angola", name: "OKOmais Angola" },
          }),
        ],
      }),
    );
  } else {
    header.push(new Paragraph({ children: [new TextRun({ text: "OKOmais Angola", bold: true, size: 44 })] }));
  }

  const itemRows = order.items.map(
    (it) =>
      new TableRow({
        children: [
          cell(it.name, { width: 4360 }),
          cell(String(it.qty), { width: 1000, right: true }),
          cell(formatKz(it.price), { width: 2000, right: true }),
          cell(formatKz(it.price * it.qty), { width: 2000, right: true }),
        ],
      }),
  );

  const totalRow = (label: string, value: string, bold = false) =>
    new TableRow({
      children: [
        cell(label, { width: 7360, bold, right: true }),
        cell(value, { width: 2000, bold, right: true }),
      ],
    });

  const doc = new Document({
    styles: { default: { document: { run: { font: "Arial", size: 22 } } } },
    sections: [
      {
        properties: {
          page: {
            size: { width: 12240, height: 15840 },
            margin: { top: 1000, right: 1000, bottom: 1000, left: 1000 },
          },
        },
        children: [
          ...header,
          new Paragraph({
            children: [new TextRun({ text: `${STORE.tagline} — ${STORE.address} — WhatsApp ${STORE.phone}`, color: "666666" })],
            spacing: { after: 240 },
          }),
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            children: [new TextRun({ text: `Relatório da compra ${order.code}`, bold: true, size: 32 })],
            spacing: { after: 120 },
          }),
          new Paragraph({
            children: [new TextRun({ text: paymentLabel(order), bold: true, size: 28, color: order.status === "paga" ? "137A3C" : order.status === "cancelada" ? "B42318" : "B45309" })],
            spacing: { after: 240 },
          }),
          new Paragraph({ children: [new TextRun({ text: "Dados do cliente", bold: true, size: 26 })], spacing: { after: 120 } }),
          new Table({
            width: { size: 9360, type: WidthType.DXA },
            columnWidths: [3000, 6360],
            rows: [
              info("Nome completo", order.customer_name),
              info("Telefone / WhatsApp", order.customer_phone),
              info("E-mail", order.customer_email ?? ""),
              info("Morada de entrega", order.customer_address ?? ""),
              info("Província / cidade", order.province ?? (order.zone === "luanda" ? "Luanda" : "Outras províncias")),
            ],
          }),
          new Paragraph({ children: [new TextRun({ text: "Produtos", bold: true, size: 26 })], spacing: { before: 300, after: 120 } }),
          new Table({
            width: { size: 9360, type: WidthType.DXA },
            columnWidths: [4360, 1000, 2000, 2000],
            rows: [
              new TableRow({
                children: [
                  cell("Produto", { bold: true, width: 4360, fill: "D5E8F0" }),
                  cell("Qtd", { bold: true, width: 1000, fill: "D5E8F0", right: true }),
                  cell("Preço unit.", { bold: true, width: 2000, fill: "D5E8F0", right: true }),
                  cell("Total", { bold: true, width: 2000, fill: "D5E8F0", right: true }),
                ],
              }),
              ...itemRows,
            ],
          }),
          new Paragraph({ text: "", spacing: { after: 120 } }),
          new Table({
            width: { size: 9360, type: WidthType.DXA },
            columnWidths: [7360, 2000],
            rows: [
              totalRow("Subtotal", formatKz(order.subtotal)),
              totalRow("Entrega", order.shipping === 0 ? "Grátis" : formatKz(order.shipping)),
              totalRow("TOTAL FINAL", formatKz(order.total), true),
            ],
          }),
          new Paragraph({ children: [new TextRun({ text: "Informações da encomenda", bold: true, size: 26 })], spacing: { before: 300, after: 120 } }),
          new Table({
            width: { size: 9360, type: WidthType.DXA },
            columnWidths: [3000, 6360],
            rows: [
              info("Número da encomenda", order.code),
              info("Data e hora", dt.toLocaleString("pt-PT")),
              info("Método de pagamento", order.payment_method),
              info("Estado da encomenda", paymentLabel(order)),
              info("Observações", order.notes ?? ""),
            ],
          }),
          new Paragraph({
            children: [new TextRun({ text: "Documento gerado automaticamente pelo sistema de vendas OKOmais Angola.", color: "666666", size: 18 })],
            spacing: { before: 360 },
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  return { blob, filename: reportFilename(order) };
}

export function downloadDocx(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function openDocx(blob: Blob) {
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank");
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

/** Tenta partilhar o ficheiro (WhatsApp inclusive); devolve true se partilhou. */
export async function shareDocx(blob: Blob, filename: string, text: string) {
  try {
    const file = new File([blob], filename, {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    if (nav.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], text, title: filename });
      return true;
    }
  } catch {
    /* ignora */
  }
  return false;
}

export function whatsappOrderMessage(order: Order) {
  const items = order.items.map((i) => `• ${i.qty}× ${i.name} — ${formatKz(i.price * i.qty)}`).join("\n");
  return (
    `*OKOmais Angola* — Relatório da compra *${order.code}*\n\n` +
    `*Cliente:* ${order.customer_name}\n*Data:* ${new Date(order.created_at).toLocaleString("pt-PT")}\n\n` +
    `*Itens:*\n${items}\n\n` +
    `*Subtotal:* ${formatKz(order.subtotal)}\n*Entrega:* ${order.shipping === 0 ? "Grátis" : formatKz(order.shipping)}\n` +
    `*Total:* ${formatKz(order.total)}\n*Pagamento:* ${order.payment_method}\n*Estado:* ${paymentLabel(order)}\n\n` +
    `Documento Word: ${reportFilename(order)}`
  );
}

export function customerWhatsappLink(order: Order) {
  const digits = order.customer_phone.replace(/\D/g, "");
  const num = digits.startsWith("244") ? digits : `244${digits.replace(/^0+/, "")}`;
  return `https://wa.me/${num}?text=${encodeURIComponent(whatsappOrderMessage(order))}`;
}

/** Abre a janela de impressão com um resumo do relatório. */
export function printOrderReport(order: Order) {
  const rows = order.items
    .map(
      (i) =>
        `<tr><td>${i.name}</td><td style="text-align:right">${i.qty}</td><td style="text-align:right">${formatKz(i.price)}</td><td style="text-align:right">${formatKz(i.price * i.qty)}</td></tr>`,
    )
    .join("");
  const html = `<!doctype html><html lang="pt"><head><meta charset="utf-8"><title>${reportFilename(order)}</title>
  <style>body{font-family:Arial,sans-serif;padding:32px;color:#111}h1{color:#0b6cd6;margin:0 0 4px}
  table{width:100%;border-collapse:collapse;margin-top:12px}td,th{border:1px solid #ccc;padding:6px 8px;font-size:13px}
  .badge{display:inline-block;padding:4px 10px;border-radius:999px;background:#fef3c7;color:#92400e;font-weight:700}
  .paid{background:#dcfce7;color:#166534}</style></head><body>
  <h1>OKOmais Angola</h1><div>Luanda, Angola — WhatsApp ${STORE.phone}</div>
  <h2>Relatório da compra ${order.code}</h2>
  <p><span class="badge ${order.status === "paga" ? "paid" : ""}">${paymentLabel(order)}</span></p>
  <p><b>Cliente:</b> ${order.customer_name}<br><b>Telefone:</b> ${order.customer_phone}<br>
  <b>E-mail:</b> ${order.customer_email ?? "—"}<br><b>Morada:</b> ${order.customer_address ?? "—"}<br>
  <b>Província/cidade:</b> ${order.province ?? (order.zone === "luanda" ? "Luanda" : "Outras províncias")}<br>
  <b>Data:</b> ${new Date(order.created_at).toLocaleString("pt-PT")}<br>
  <b>Pagamento:</b> ${order.payment_method}<br><b>Observações:</b> ${order.notes ?? "—"}</p>
  <table><tr><th>Produto</th><th>Qtd</th><th>Preço unit.</th><th>Total</th></tr>${rows}
  <tr><td colspan="3" style="text-align:right"><b>Subtotal</b></td><td style="text-align:right">${formatKz(order.subtotal)}</td></tr>
  <tr><td colspan="3" style="text-align:right"><b>Entrega</b></td><td style="text-align:right">${order.shipping === 0 ? "Grátis" : formatKz(order.shipping)}</td></tr>
  <tr><td colspan="3" style="text-align:right"><b>TOTAL</b></td><td style="text-align:right"><b>${formatKz(order.total)}</b></td></tr></table>
  </body></html>`;
  const w = window.open("", "_blank");
  if (!w) return false;
  w.document.write(html);
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 400);
  return true;
}
