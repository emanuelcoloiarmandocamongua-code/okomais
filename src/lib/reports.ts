import { downloadBlob } from "./contract-pdf";
import { loadLogoDataUrl } from "./pdf-logo";
import type { Order } from "./orders";
import { formatKz } from "./store";

export type SalesSummary = {
  total: number;
  paid: number;
  pending: number;
  cancelled: number;
  paidRevenue: number;
  pendingRevenue: number;
  totalRevenue: number;
  avgTicket: number;
};

export function summarize(orders: Order[]): SalesSummary {
  const paidList = orders.filter((o) => o.status === "paga");
  const pendingList = orders.filter((o) => o.status === "pendente");
  const paidRevenue = paidList.reduce((s, o) => s + o.total, 0);
  return {
    total: orders.length,
    paid: paidList.length,
    pending: pendingList.length,
    cancelled: orders.filter((o) => o.status === "cancelada").length,
    paidRevenue,
    pendingRevenue: pendingList.reduce((s, o) => s + o.total, 0),
    totalRevenue: orders.filter((o) => o.status !== "cancelada").reduce((s, o) => s + o.total, 0),
    avgTicket: paidList.length ? paidRevenue / paidList.length : 0,
  };
}

/** Top produtos por receita (apenas encomendas nao canceladas). */
export function topProducts(orders: Order[], limit = 10) {
  const map = new Map<string, { name: string; qty: number; revenue: number }>();
  for (const o of orders) {
    if (o.status === "cancelada") continue;
    for (const it of o.items) {
      const cur = map.get(it.name) ?? { name: it.name, qty: 0, revenue: 0 };
      cur.qty += it.qty;
      cur.revenue += it.qty * it.price;
      map.set(it.name, cur);
    }
  }
  return [...map.values()].sort((a, b) => b.revenue - a.revenue).slice(0, limit);
}

const fmtDate = (s: string) => new Date(s).toLocaleDateString("pt-PT");

export async function exportSalesPdf(orders: Order[], period: string) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 40;
  const s = summarize(orders);

  doc.setFillColor(11, 108, 214);
  doc.rect(0, 0, W, 96, "F");
  const logo = await loadLogoDataUrl();
  if (logo) {
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(M - 8, 18, 132, 60, 8, 8, "F");
    try {
      doc.addImage(logo, "PNG", M, 26, 116, 44, undefined, "FAST");
    } catch {
      /* ignora */
    }
  } else {
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(26);
    doc.text("OKOmais Angola", M, 56);
  }
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text("Relatorio de Vendas", W - M, 40, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(period, W - M, 58, { align: "right" });
  doc.text(new Date().toLocaleString("pt-PT"), W - M, 74, { align: "right" });

  let y = 130;
  doc.setTextColor(20, 20, 20);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Resumo", M, y);
  y += 16;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const lines = [
    `Encomendas: ${s.total}  |  Pagas: ${s.paid}  |  Pendentes: ${s.pending}  |  Canceladas: ${s.cancelled}`,
    `Receita paga: ${formatKz(s.paidRevenue)}`,
    `Receita pendente: ${formatKz(s.pendingRevenue)}`,
    `Receita total (sem canceladas): ${formatKz(s.totalRevenue)}`,
    `Ticket medio (pagas): ${formatKz(s.avgTicket)}`,
  ];
  for (const l of lines) {
    doc.text(l, M, y);
    y += 15;
  }

  y += 14;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Encomendas", M, y);
  y += 12;

  const header = () => {
    doc.setFillColor(240, 244, 248);
    doc.rect(M, y - 10, W - M * 2, 20, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("Codigo", M + 6, y + 4);
    doc.text("Data", M + 90, y + 4);
    doc.text("Cliente", M + 155, y + 4);
    doc.text("Estado", W - M - 150, y + 4);
    doc.text("Total", W - M - 6, y + 4, { align: "right" });
    y += 24;
    doc.setFont("helvetica", "normal");
  };
  header();

  for (const o of orders) {
    if (y > H - 70) {
      doc.addPage();
      y = 60;
      header();
    }
    doc.setFontSize(9);
    doc.text(o.code, M + 6, y);
    doc.text(fmtDate(o.created_at), M + 90, y);
    doc.text((doc.splitTextToSize(o.customer_name, 150) as string[])[0] ?? "-", M + 155, y);
    doc.text(o.status, W - M - 150, y);
    doc.text(formatKz(o.total), W - M - 6, y, { align: "right" });
    y += 16;
    doc.setDrawColor(235, 238, 242);
    doc.line(M, y - 6, W - M, y - 6);
  }

  const tops = topProducts(orders);
  if (tops.length > 0) {
    if (y > H - 160) {
      doc.addPage();
      y = 60;
    }
    y += 20;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Produtos mais vendidos", M, y);
    y += 18;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    for (const t of tops) {
      doc.text(`${t.qty}x  ${(doc.splitTextToSize(t.name, 330) as string[])[0]}`, M, y);
      doc.text(formatKz(t.revenue), W - M, y, { align: "right" });
      y += 14;
    }
  }

  const filename = `Relatorio-Vendas-${new Date().toISOString().slice(0, 10)}.pdf`;
  downloadBlob(doc.output("blob") as Blob, filename);
  return filename;
}

export async function exportSalesXlsx(orders: Order[], period: string) {
  const XLSX = await import("xlsx");
  const s = summarize(orders);

  const resumo = [
    ["Relatorio de Vendas OKOmais Angola"],
    ["Periodo", period],
    ["Gerado em", new Date().toLocaleString("pt-PT")],
    [],
    ["Encomendas", s.total],
    ["Pagas", s.paid],
    ["Pendentes", s.pending],
    ["Canceladas", s.cancelled],
    ["Receita paga (Kz)", s.paidRevenue],
    ["Receita pendente (Kz)", s.pendingRevenue],
    ["Receita total sem canceladas (Kz)", s.totalRevenue],
    ["Ticket medio pagas (Kz)", s.avgTicket],
  ];

  const encomendas = orders.map((o) => ({
    Codigo: o.code,
    Data: fmtDate(o.created_at),
    Cliente: o.customer_name,
    Telefone: o.customer_phone,
    Endereco: o.customer_address ?? "",
    Zona: o.zone,
    Pagamento: o.payment_method,
    Estado: o.status,
    Itens: o.items.map((i) => `${i.qty}x ${i.name}`).join(" | "),
    "Subtotal (Kz)": o.subtotal,
    "Frete (Kz)": o.shipping,
    "Total (Kz)": o.total,
  }));

  const produtos = topProducts(orders, 100).map((t) => ({
    Produto: t.name,
    Quantidade: t.qty,
    "Receita (Kz)": t.revenue,
  }));

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(resumo), "Resumo");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(encomendas), "Encomendas");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(produtos), "Produtos");

  const out = XLSX.write(wb, { bookType: "xlsx", type: "array" }) as ArrayBuffer;
  const filename = `Relatorio-Vendas-${new Date().toISOString().slice(0, 10)}.xlsx`;
  downloadBlob(
    new Blob([out], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
    filename,
  );
  return filename;
}
