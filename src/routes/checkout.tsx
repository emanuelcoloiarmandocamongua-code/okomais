import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Copy, MessageCircle, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EXPRESS_PAYMENT, receiptMessage } from "@/lib/manual-payment";
import { toast } from "sonner";
import { Layout } from "@/components/Layout";
import { whatsappLink } from "@/components/WhatsAppButton";
import { buildContractPdf, downloadBlob } from "@/lib/contract-pdf";
import { createOrder, type Order } from "@/lib/orders";
import { buildOrderDocx, downloadDocx } from "@/lib/sale-docx";
import { calcShipping, formatKz, getCouponDiscount, useStore } from "@/lib/store";
import { getSavedTrafficSource } from "@/lib/social-attribution";


export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{"title": "Finalizar compra — OKOmais Angola"}, {"name": "description", "content": "Finalize a sua encomenda na OKOmais Angola com os dados de entrega e pagamento."}, {"property": "og:title", "content": "Finalizar compra — OKOmais Angola"}, {"property": "og:description", "content": "Finalize a sua encomenda na OKOmais Angola com os dados de entrega e pagamento."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: Checkout,
});

function Checkout() {
  const { cart, coupon, clearCart } = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nome: "",
    telefone: "",
    email: "",
    endereco: "",
    provincia: "Luanda",
    observacoes: "",
    zona: "luanda" as "luanda" | "fora",
    pagamento: "transferencia",
  });

  const subtotal = cart.reduce((s, x) => s + x.product.price * x.qty, 0);
  const shipping = calcShipping(subtotal, form.zona);
  const discount = subtotal * getCouponDiscount(coupon);
  const total = subtotal - discount + shipping;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const whatsappWindow = window.open("about:blank", "_blank");
    if (whatsappWindow) whatsappWindow.opener = null;
    const orderId = "OKM" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
    const date = new Date();
    const items = cart.map((x) => `• ${x.qty}× ${x.product.name} — ${formatKz(x.product.price * x.qty)}`).join("\n");
    const msg =
      `Olá OKOmais Angola, gostaria de confirmar a minha encomenda *${orderId}*.\n\n` +
      `*Cliente:* ${form.nome}\n*Telefone:* ${form.telefone}\n*Endereço:* ${form.endereco}\n*Pagamento:* ${form.pagamento}\n\n` +
      `*Itens:*\n${items}\n\n*Subtotal:* ${formatKz(subtotal)}\n*Frete:* ${shipping === 0 ? "Grátis" : formatKz(shipping)}\n` +
      (discount ? `*Desconto:* -${formatKz(discount)}\n` : "") +
      `*Total:* ${formatKz(total)}\n\n` +
      `📄 Contrato da encomenda gerado e descarregado: *Contrato-${orderId}.pdf*.`;

    let order: Order | null = null;
    try {
      order = await createOrder({
        code: orderId,
        customer_name: form.nome,
        customer_phone: form.telefone,
        customer_email: form.email.trim() || null,
        customer_address: form.endereco,
        province: form.provincia.trim() || null,
        zone: form.zona,
        payment_method: form.pagamento,
        items: cart.map((x) => ({ name: x.product.name, qty: x.qty, price: x.product.price })),
        subtotal,
        shipping,
        total,
        notes: form.observacoes.trim() || null,
        traffic_source: getSavedTrafficSource(),
      });
    } catch {
      whatsappWindow?.close();
      toast.error("Não foi possível registar a encomenda. Verifique a ligação e tente novamente.");
      return;
    }

    if (order) {
      try {
        const { blob, filename } = await buildOrderDocx(order);
        downloadDocx(blob, filename);
        toast.success("Relatório da compra gerado (Word)", { description: filename });
      } catch {
        toast.error("Não foi possível gerar o relatório em Word");
      }
    }


    try {
      const { blob, filename } = await buildContractPdf({
        orderId,
        date,
        nome: form.nome,
        telefone: form.telefone,
        endereco: form.endereco,
        zona: form.zona,
        pagamento: form.pagamento,
        items: cart.map((x) => ({ name: x.product.name, qty: x.qty, price: x.product.price })),
        subtotal,
        shipping,
        total,
      });
      downloadBlob(blob, filename);
      toast.success("Contrato em PDF gerado", { description: filename });
    } catch {
      toast.error("Não foi possível gerar o contrato em PDF");
    }

    const url = whatsappLink(msg);
    try { localStorage.setItem("oko_last_order", JSON.stringify({ orderId, total, date: date.toISOString() })); } catch {}
    clearCart();
    if (whatsappWindow) {
      whatsappWindow.location.href = url;
      navigate({ to: "/rastreamento", search: { id: orderId } as never });
    } else {
      window.location.assign(url);
    }
  };


  if (cart.length === 0) {
    return (
      <Layout>
        <div className="mx-auto max-w-3xl px-4 py-20 text-center">
          <h1 className="text-2xl font-bold">Carrinho vazio</h1>
          <Link to="/loja" className="mt-4 inline-block text-[var(--brand-blue)]">Voltar à loja</Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="text-3xl font-black">Finalizar compra</h1>
        <form onSubmit={submit} className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4 rounded-2xl border border-border bg-card p-5">
            <Field label="Nome completo" value={form.nome} onChange={(v) => setForm({ ...form, nome: v })} required />
            <Field label="Telefone (WhatsApp)" value={form.telefone} onChange={(v) => setForm({ ...form, telefone: v })} required placeholder="+244 ..." />
            <Field label="E-mail (opcional)" value={form.email} onChange={(v) => setForm({ ...form, email: v })} placeholder="nome@email.com" />
            <Field label="Endereço de entrega" value={form.endereco} onChange={(v) => setForm({ ...form, endereco: v })} required />
            <Field label="Província / cidade" value={form.provincia} onChange={(v) => setForm({ ...form, provincia: v })} required />
            <div>
              <label className="text-xs font-semibold text-muted-foreground">Observações (opcional)</label>
              <textarea
                value={form.observacoes}
                onChange={(e) => setForm({ ...form, observacoes: e.target.value })}
                rows={3}
                placeholder="Referência da morada, horário de entrega..."
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-[var(--brand-blue)]"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground">Zona</label>
              <div className="mt-1 grid grid-cols-2 gap-2">
                <Toggle active={form.zona === "luanda"} onClick={() => setForm({ ...form, zona: "luanda" })}>Luanda</Toggle>
                <Toggle active={form.zona === "fora"} onClick={() => setForm({ ...form, zona: "fora" })}>Outras províncias</Toggle>
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground">Método de pagamento</label>
              <div className="mt-1 grid grid-cols-2 gap-2">
                {["transferencia", "multicaixa", "dinheiro", EXPRESS_PAYMENT.method].map((p) => (
                  <Toggle key={p} active={form.pagamento === p} onClick={() => setForm({ ...form, pagamento: p })}>{p}</Toggle>
                ))}
              </div>
              {form.pagamento === EXPRESS_PAYMENT.method && (
                <div className="mt-4 space-y-3 border-l-2 border-primary pl-4">
                  <h2 className="flex items-center gap-2 font-bold text-primary"><Smartphone className="h-5 w-5" /> Multicaixa Express</h2>
                  <p className="text-sm">No Express, transfira para este número e confirme o nome do destinatário antes de pagar.</p>
                  <div className="flex items-center gap-2">
                    <strong className="text-xl">{EXPRESS_PAYMENT.displayNumber}</strong>
                    <Button type="button" variant="ghost" size="icon" aria-label="Copiar número Express" title="Copiar número" onClick={async () => {
                      try { await navigator.clipboard.writeText(EXPRESS_PAYMENT.number); toast.success("Número copiado"); }
                      catch { toast.error("Não foi possível copiar. Use o número apresentado."); }
                    }}><Copy /></Button>
                  </div>
                  <p className="text-sm">Valor a pagar: <strong className="text-primary">{formatKz(total)}</strong></p>
                  <p className="text-xs font-semibold text-muted-foreground">Pagamento pendente — sujeito à confirmação da loja.</p>
                  <Button asChild variant="outline" className="h-auto min-h-10 whitespace-normal text-center">
                    <a href={whatsappLink(receiptMessage(formatKz(total)))} target="_blank" rel="noopener noreferrer"><MessageCircle /> Enviar comprovativo no WhatsApp</a>
                  </Button>
                </div>
              )}
            </div>
          </div>

          <aside className="h-fit space-y-3 rounded-2xl border border-border bg-card p-5">
            <h2 className="text-lg font-bold">Resumo</h2>
            <div className="space-y-2 text-sm">
              {cart.map((x) => (
                <div key={x.product.id} className="flex justify-between gap-2">
                  <span className="line-clamp-1 text-muted-foreground">{x.qty}× {x.product.name}</span>
                  <span>{formatKz(x.product.price * x.qty)}</span>
                </div>
              ))}
            </div>
            <div className="space-y-1 border-t border-border pt-3 text-sm">
              <Row label="Subtotal" value={formatKz(subtotal)} />
              {discount > 0 && <Row label="Desconto" value={`- ${formatKz(discount)}`} />}
              <Row label="Frete" value={shipping === 0 ? "Grátis" : formatKz(shipping)} />
              <div className="flex justify-between border-t border-border pt-2 text-base font-black">
                <span>Total</span><span className="text-[var(--brand-blue)]">{formatKz(total)}</span>
              </div>
            </div>
            <Button type="submit" className="h-auto w-full rounded-full bg-secondary py-3 text-center text-sm font-bold text-secondary-foreground">
              Confirmar pelo WhatsApp
            </Button>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="block text-center text-xs text-muted-foreground hover:text-foreground">
              Precisa de ajuda? Fale connosco
            </a>
          </aside>
        </form>
      </div>
    </Layout>
  );
}

function Field({ label, value, onChange, required, placeholder }: { label: string; value: string; onChange: (v: string) => void; required?: boolean; placeholder?: string }) {
  return (
    <div>
      <label className="text-xs font-semibold text-muted-foreground">{label}</label>
      <input value={value} onChange={(e) => onChange(e.target.value)} required={required} placeholder={placeholder} className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-[var(--brand-blue)]" />
    </div>
  );
}
function Toggle({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return <Button type="button" variant="outline" aria-pressed={active} onClick={onClick} className={`h-auto min-h-10 whitespace-normal rounded-lg px-3 py-2 text-sm capitalize ${active ? "border-primary bg-primary/10 font-bold" : "border-border"}`}>{children}</Button>;
}
function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between text-muted-foreground"><span>{label}</span><span className="text-foreground">{value}</span></div>;
}