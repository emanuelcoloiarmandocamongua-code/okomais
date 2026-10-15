import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Layout } from "@/components/Layout";
import { applyOverride, calcShipping, formatKz, getCouponDiscount, useStore } from "@/lib/store";

export const Route = createFileRoute("/carrinho")({
  head: () => ({ meta: [{"title": "Carrinho — OKOmais Angola"}, {"name": "description", "content": "Consulte os produtos, quantidades e total do seu carrinho OKOmais Angola."}, {"property": "og:title", "content": "Carrinho — OKOmais Angola"}, {"property": "og:description", "content": "Consulte os produtos, quantidades e total do seu carrinho OKOmais Angola."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: Cart,
});

function Cart() {
  const { cart: rawCart, overrides, mounted, setQty, removeFromCart, coupon, applyCoupon, removeCoupon } = useStore();
  const cart = mounted
    ? rawCart.map((x) => ({ ...x, product: applyOverride(x.product, overrides[x.product.id]) }))
    : rawCart;
  const [code, setCode] = useState("");
  const [zone, setZone] = useState<"luanda" | "fora">("luanda");
  const [err, setErr] = useState("");

  const subtotal = cart.reduce((s, x) => s + x.product.price * x.qty, 0);
  const shipping = cart.length ? calcShipping(subtotal, zone) : 0;
  const discount = subtotal * getCouponDiscount(coupon);
  const total = subtotal - discount + shipping;

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-8">
        <h1 className="text-3xl font-black">Carrinho</h1>
        {cart.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-border p-10 text-center">
            <p className="text-muted-foreground">O seu carrinho está vazio.</p>
            <Link to="/loja" className="mt-4 inline-block rounded-full bg-[var(--brand-blue)] px-5 py-2.5 text-sm font-bold text-primary-foreground">Ir à loja</Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
            <div className="space-y-3">
              {cart.map(({ product, qty }) => (
                <div key={product.id} className="grid grid-cols-[80px_1fr_auto] items-center gap-4 rounded-2xl border border-border bg-card p-3">
                  <img src={product.image} alt={product.name} className="h-20 w-20 rounded-xl object-cover" />
                  <div className="min-w-0">
                    <Link to="/produto/$id" params={{ id: product.id }} className="line-clamp-2 text-sm font-semibold hover:text-[var(--brand-blue)]">{product.name}</Link>
                    <div className="mt-1 text-sm font-bold text-[var(--brand-blue)]">{formatKz(product.price)}</div>
                    <div className="mt-2 inline-flex items-center rounded-full border border-border">
                      <button onClick={() => setQty(product.id, qty - 1)} className="grid h-8 w-8 place-items-center"><Minus className="h-3.5 w-3.5" /></button>
                      <span className="w-8 text-center text-sm font-bold">{qty}</span>
                      <button onClick={() => setQty(product.id, qty + 1)} className="grid h-8 w-8 place-items-center"><Plus className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>
                  <button onClick={() => removeFromCart(product.id)} aria-label="Remover" className="grid h-9 w-9 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            <aside className="h-fit space-y-4 rounded-2xl border border-border bg-card p-5">
              <h2 className="text-lg font-bold">Resumo</h2>

              <div>
                <label className="text-xs font-semibold text-muted-foreground">Zona de entrega</label>
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <button onClick={() => setZone("luanda")} className={`rounded-lg border px-3 py-2 text-sm ${zone === "luanda" ? "border-[var(--brand-blue)] bg-[var(--brand-blue)]/10 font-bold" : "border-border"}`}>Luanda</button>
                  <button onClick={() => setZone("fora")} className={`rounded-lg border px-3 py-2 text-sm ${zone === "fora" ? "border-[var(--brand-blue)] bg-[var(--brand-blue)]/10 font-bold" : "border-border"}`}>Outras</button>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground">Cupão de desconto</label>
                {coupon ? (
                  <div className="mt-1 flex items-center justify-between rounded-lg bg-[var(--brand-green)]/15 px-3 py-2 text-sm">
                    <span className="font-bold text-[var(--brand-green)]">{coupon} aplicado</span>
                    <button onClick={removeCoupon} className="text-xs text-muted-foreground hover:text-foreground">Remover</button>
                  </div>
                ) : (
                  <div className="mt-1 flex gap-2">
                    <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="OKO10" className="h-10 flex-1 rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-[var(--brand-blue)]" />
                    <button onClick={() => { setErr(applyCoupon(code) ? "" : "Cupão inválido"); }} className="rounded-lg bg-[var(--brand-blue)] px-4 text-sm font-bold text-primary-foreground">Aplicar</button>
                  </div>
                )}
                {err && <p className="mt-1 text-xs text-destructive">{err}</p>}
                <p className="mt-1 text-[11px] text-muted-foreground">Experimente: OKO10, OKO20, BEMVINDO</p>
              </div>

              <div className="space-y-1 border-t border-border pt-3 text-sm">
                <Row label="Subtotal" value={formatKz(subtotal)} />
                {discount > 0 && <Row label={`Desconto (${Math.round(getCouponDiscount(coupon) * 100)}%)`} value={`- ${formatKz(discount)}`} />}
                <Row label="Frete" value={shipping === 0 ? "Grátis" : formatKz(shipping)} />
                <div className="flex justify-between border-t border-border pt-2 text-base font-black">
                  <span>Total</span><span className="text-[var(--brand-blue)]">{formatKz(total)}</span>
                </div>
              </div>

              <Link to="/checkout" className="block rounded-full bg-[var(--brand-green)] py-3 text-center text-sm font-bold text-primary-foreground shadow-[var(--shadow-soft)]">
                Finalizar compra
              </Link>
            </aside>
          </div>
        )}
      </div>
    </Layout>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between text-muted-foreground"><span>{label}</span><span className="text-foreground">{value}</span></div>;
}