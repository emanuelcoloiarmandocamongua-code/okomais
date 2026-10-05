import { loadLogoDataUrl } from "./pdf-logo";
import { formatKz } from "./store";

export type ContractData = {
  orderId: string;
  date: Date;
  nome: string;
  telefone: string;
  endereco: string;
  zona: string;
  pagamento: string;
  items: { name: string; qty: number; price: number }[];
  subtotal: number;
  shipping: number;
  total: number;
};

export const OKO_PHONE = "244955422203";

export async function buildContractPdf(d: ContractData): Promise<{ blob: Blob; filename: string }> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const M = 48;
  let y = 56;

  doc.setFillColor(11, 108, 214);
  doc.rect(0, 0, W, 90, "F");
  const logo = await loadLogoDataUrl();
  if (logo) {
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(M - 8, 16, 124, 58, 8, 8, "F");
    try { doc.addImage(logo, "PNG", M, 24, 108, 42, undefined, "FAST"); } catch { /* ignora */ }
  } else {
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(28);
    doc.text("OKOmais Angola", M, 52);
  }
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text("Contrato de Encomenda", M, 72);
  doc.text(`WhatsApp: +244 955 422 203`, W - M, 52, { align: "right" });
  doc.text("Luanda, Angola", W - M, 72, { align: "right" });

  y = 130;
  doc.setTextColor(20, 20, 20);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(`Encomenda ${d.orderId}`, M, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(d.date.toLocaleString("pt-PT"), W - M, y, { align: "right" });

  y += 26;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Dados do cliente", M, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const lines = [
    `Nome: ${d.nome}`,
    `Telefone: ${d.telefone}`,
    `Endereco de entrega: ${d.endereco}`,
    `Zona: ${d.zona === "luanda" ? "Luanda" : "Outras provincias"}`,
    `Metodo de pagamento: ${d.pagamento}`,
  ];
  for (const l of lines) {
    y += 16;
    doc.text(doc.splitTextToSize(l, W - M * 2) as string[], M, y);
  }

  y += 30;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Itens", M, y);
  y += 14;
  doc.setFillColor(240, 244, 248);
  doc.rect(M, y - 10, W - M * 2, 22, "F");
  doc.setFontSize(9);
  doc.text("Produto", M + 8, y + 5);
  doc.text("Qtd", W - M - 190, y + 5);
  doc.text("Preco unit.", W - M - 140, y + 5);
  doc.text("Total", W - M - 8, y + 5, { align: "right" });
  y += 24;

  doc.setFont("helvetica", "normal");
  for (const it of d.items) {
    const name = doc.splitTextToSize(it.name, 240) as string[];
    doc.text(name, M + 8, y + 5);
    doc.text(String(it.qty), W - M - 190, y + 5);
    doc.text(formatKz(it.price), W - M - 140, y + 5);
    doc.text(formatKz(it.price * it.qty), W - M - 8, y + 5, { align: "right" });
    y += Math.max(20, name.length * 12 + 8);
    doc.setDrawColor(230, 234, 238);
    doc.line(M, y - 6, W - M, y - 6);
    if (y > 700) { doc.addPage(); y = 60; }
  }

  y += 16;
  const row = (label: string, value: string, bold = false) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(bold ? 12 : 10);
    doc.text(label, W - M - 200, y);
    doc.text(value, W - M, y, { align: "right" });
    y += bold ? 22 : 16;
  };
  row("Subtotal", formatKz(d.subtotal));
  row("Frete", d.shipping === 0 ? "Gratis" : formatKz(d.shipping));
  row("TOTAL", formatKz(d.total), true);

  y += 14;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Condicoes", M, y);
  y += 14;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  const terms =
    "1. Este documento confirma a intencao de compra do cliente junto da OKOmais Angola. " +
    "2. A entrega e feita ao domicilio, em Luanda em 24-48h uteis e nas restantes provincias em 3-7 dias uteis. " +
    "3. O pagamento e efectuado pelo metodo indicado acima e confirmado por WhatsApp. " +
    "4. Os precos estao expressos em Kwanzas (Kz) e incluem os impostos aplicaveis. " +
    "5. O cliente dispoe de 7 dias para reclamacao de defeitos de fabrico. " +
    "6. Duvidas e apoio pelo WhatsApp +244 955 422 203.";
  doc.text(doc.splitTextToSize(terms, W - M * 2) as string[], M, y);

  y += 90;
  doc.setDrawColor(150, 150, 150);
  doc.line(M, y, M + 180, y);
  doc.line(W - M - 180, y, W - M, y);
  doc.setFontSize(9);
  doc.text("OKOmais Angola (Vendedor)", M, y + 14);
  doc.text(d.nome || "Cliente", W - M - 180, y + 14);

  return { blob: doc.output("blob") as Blob, filename: `Contrato-${d.orderId}.pdf` };
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function shareContract(blob: Blob, filename: string, text: string): Promise<boolean> {
  try {
    const file = new File([blob], filename, { type: "application/pdf" });
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    if (nav.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], text, title: filename });
      return true;
    }
  } catch {
    /* utilizador cancelou ou nao suportado */
  }
  return false;
}
