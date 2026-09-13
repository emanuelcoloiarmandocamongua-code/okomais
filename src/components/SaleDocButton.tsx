import { FileText, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Product } from "@/data/products";
import { downloadBlob, shareContract } from "@/lib/contract-pdf";
import { buildSaleDocPdf } from "@/lib/product-pdf";
import { formatKz } from "@/lib/store";

export function SaleDocButton({ product }: { product: Product }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ nome: "", telefone: "", endereco: "", email: "", qty: 1, observacoes: "" });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { blob, filename } = await buildSaleDocPdf({
        product,
        qty: Math.max(1, Number(form.qty) || 1),
        client: { nome: form.nome, telefone: form.telefone, endereco: form.endereco, email: form.email },
        observacoes: form.observacoes,
      });
      downloadBlob(blob, filename);
      await shareContract(blob, filename, `Documento de venda OKOmais Angola — ${product.name}`);
      toast.success("Documento de venda gerado", { description: filename });
      setOpen(false);
    } catch {
      toast.error("Não foi possível gerar o documento");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-3 text-sm font-bold hover:bg-muted"
      >
        <FileText className="h-4 w-4" /> Documento de venda (PDF)
      </button>

      {open && (
        <div className="fixed inset-0 z-50 grid place-items-end bg-black/50 p-0 sm:place-items-center sm:p-4" onClick={() => setOpen(false)}>
          <form
            onSubmit={submit}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full space-y-3 overflow-y-auto rounded-t-3xl bg-card p-5 shadow-xl sm:max-w-md sm:rounded-3xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black">Documento de venda</h3>
              <button type="button" onClick={() => setOpen(false)} aria-label="Fechar" className="grid h-9 w-9 place-items-center rounded-full hover:bg-muted">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-sm text-muted-foreground">{product.name} — {formatKz(product.price)}</p>

            <F label="Nome do cliente" value={form.nome} onChange={(v) => setForm({ ...form, nome: v })} required />
            <F label="Telefone" value={form.telefone} onChange={(v) => setForm({ ...form, telefone: v })} required placeholder="+244 ..." />
            <F label="E-mail (opcional)" value={form.email} onChange={(v) => setForm({ ...form, email: v })} />
            <F label="Endereço de entrega" value={form.endereco} onChange={(v) => setForm({ ...form, endereco: v })} required />
            <div>
              <label className="text-xs font-semibold text-muted-foreground">Quantidade</label>
              <input
                type="number"
                min={1}
                value={form.qty}
                onChange={(e) => setForm({ ...form, qty: Number(e.target.value) })}
                className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-[var(--brand-blue)]"
              />
            </div>
            <F label="Observações (opcional)" value={form.observacoes} onChange={(v) => setForm({ ...form, observacoes: v })} />

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-full bg-[var(--brand-blue)] py-3 text-sm font-bold text-primary-foreground disabled:opacity-60"
            >
              {busy ? "A gerar..." : "Gerar PDF"}
            </button>
          </form>
        </div>
      )}
    </>
  );
}

function F({ label, value, onChange, required, placeholder }: { label: string; value: string; onChange: (v: string) => void; required?: boolean; placeholder?: string }) {
  return (
    <div>
      <label className="text-xs font-semibold text-muted-foreground">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        placeholder={placeholder}
        className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-[var(--brand-blue)]"
      />
    </div>
  );
}
