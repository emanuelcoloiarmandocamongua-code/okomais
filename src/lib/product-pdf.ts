import type { Product } from "@/data/products";
import { loadLogoDataUrl } from "./pdf-logo";
import { formatKz } from "./store";

export type SaleClient = {
  nome: string;
  telefone: string;
  endereco?: string;
  email?: string;
};

export type SaleDocData = {
  product: Product;
  qty: number;
  client: SaleClient;
  docId?: string;
  date?: Date;
  observacoes?: string;
};

/** Documento de venda (PDF) com logótipo, dados do produto e do cliente. */
export async function buildSaleDocPdf(d: SaleDocData): Promise<{ blob: Blob; filename: string }> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const M = 48;
  const docId = d.docId ?? "VD" + Math.floor(100000 + Math.random() * 900000);
  const date = d.date ?? new Date();
  const total = d.product.price * d.qty;

  // Cabecalho
  doc.setFillColor(11, 108, 214);
  doc.rect(0, 0, W, 104, "F");

  const logo = await loadLogoDataUrl();
  if (logo) {
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(M - 8, 20, 132, 64, 8, 8, "F");
    try {
      doc.addImage(logo, "PNG", M, 30, 116, 44, undefined, "FAST");
    } catch {
      /* ignora falha de imagem */
    }
  } else {
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(28);
    doc.text("OKOmais Angola", M, 58);
  }

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text("Documento de Venda", W - M, 42, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("OKOmais Angola - Loja Online | Luanda, Angola", W - M, 62, { align: "right" });
  doc.text("WhatsApp: +244 935 001 937", W - M, 78, { align: "right" });

  let y = 140;
  doc.setTextColor(20, 20, 20);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(`Documento ${docId}`, M, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(date.toLocaleString("pt-PT"), W - M, y, { align: "right" });

  // Cliente
  y += 28;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Dados do cliente", M, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const clientLines = [
    `Nome: ${d.client.nome || "-"}`,
    `Telefone: ${d.client.telefone || "-"}`,
    d.client.email ? `E-mail: ${d.client.email}` : null,
    `Endereco: ${d.client.endereco || "-"}`,
  ].filter(Boolean) as string[];
  for (const l of clientLines) {
    y += 16;
    doc.text(doc.splitTextToSize(l, W - M * 2) as string[], M, y);
  }

  // Produto
  y += 30;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Dados do produto", M, y);
  y += 14;
  doc.setFillColor(240, 244, 248);
  doc.rect(M, y - 10, W - M * 2, 22, "F");
  doc.setFontSize(9);
  doc.text("Produto", M + 8, y + 5);
  doc.text("Qtd", W - M - 190, y + 5);
  doc.text("Preco unit.", W - M - 140, y + 5);
  doc.text("Total", W - M - 8, y + 5, { align: "right" });
  y += 26;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const nameLines = doc.splitTextToSize(d.product.name, 230) as string[];
  doc.text(nameLines, M + 8, y);
  doc.text(String(d.qty), W - M - 190, y);
  doc.text(formatKz(d.product.price), W - M - 140, y);
  doc.text(formatKz(total), W - M - 8, y, { align: "right" });
  y += Math.max(18, nameLines.length * 12);
  doc.setDrawColor(230, 234, 238);
  doc.line(M, y, W - M, y);

  y += 22;
  doc.setFontSize(9);
  doc.setTextColor(90, 90, 90);
  doc.text(`Categoria: ${d.product.category}`, M, y);
  y += 14;
  const desc = (d.product.description || "Sem descricao disponivel.").replace(/\s+/g, " ");
  doc.text(doc.splitTextToSize(`Descricao: ${desc}`, W - M * 2) as string[], M, y);
  y += Math.min(80, Math.ceil(desc.length / 95) * 12 + 12);

  // Total
  doc.setTextColor(20, 20, 20);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("TOTAL", W - M - 200, y);
  doc.text(formatKz(total), W - M, y, { align: "right" });
  y += 26;

  if (d.observacoes) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(doc.splitTextToSize(`Observacoes: ${d.observacoes}`, W - M * 2) as string[], M, y);
    y += 24;
  }

  // Condicoes
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Condicoes", M, y);
  y += 14;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  const terms =
    "1. Este documento comprova a venda do produto acima indicado pela OKOmais Angola. " +
    "2. Entrega ao domicilio: Luanda em 24-48h uteis; restantes provincias em 3-7 dias uteis. " +
    "3. Precos em Kwanzas (Kz), impostos aplicaveis incluidos. " +
    "4. Garantia de satisfacao: 7 dias para reclamacao de defeitos de fabrico. " +
    "5. Apoio ao cliente pelo WhatsApp +244 935 001 937.";
  doc.text(doc.splitTextToSize(terms, W - M * 2) as string[], M, y);

  y += 90;
  doc.setDrawColor(150, 150, 150);
  doc.line(M, y, M + 180, y);
  doc.line(W - M - 180, y, W - M, y);
  doc.setFontSize(9);
  doc.text("OKOmais Angola (Vendedor)", M, y + 14);
  doc.text(d.client.nome || "Cliente", W - M - 180, y + 14);

  return { blob: doc.output("blob") as Blob, filename: `Venda-${docId}.pdf` };
}
