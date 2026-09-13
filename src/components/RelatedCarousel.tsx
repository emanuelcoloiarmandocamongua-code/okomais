import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, MessageCircle, ShoppingCart, Star } from "lucide-react";
import type { Product } from "@/data/products";
import { applyOverride, formatKz, useStore } from "@/lib/store";
import { whatsappLink } from "@/components/WhatsAppButton";

export function RelatedCarousel({ products, title = "Produtos relacionados" }: { products: Product[]; title?: string }) {
  const { addToCart, overrides, mounted } = useStore();
  const trackRef = useRef<HTMLDivElement>(null);

  if (products.length === 0) return null;

  const scrollBy = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-card]");
    const step = card ? card.offsetWidth + 16 : el.clientWidth * 0.9;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <section className="mt-12">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <h2 className="truncate text-xl font-black sm:text-2xl">{title}</h2>
        <div className="hidden gap-2 sm:flex">
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            aria-label="Anterior"
            className="grid h-10 w-10 place-items-center rounded-full border border-border bg-card hover:bg-muted"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(1)}
            aria-label="Seguinte"
            className="grid h-10 w-10 place-items-center rounded-full border border-border bg-card hover:bg-muted"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="-mx-4 mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 pb-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {products.map((raw) => {
          const p = mounted ? applyOverride(raw, overrides[raw.id]) : raw;
          const discount = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
          const buyMsg = `Olá OKOmais Angola, quero comprar: ${p.name} — ${formatKz(p.price)}`;
          return (
            <article
              key={p.id}
              data-card
              className="flex w-[72vw] max-w-[280px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm sm:w-[260px]"
            >
              <Link to="/produto/$id" params={{ id: p.id }} className="relative block aspect-square overflow-hidden bg-muted">
                <img src={p.image} alt={p.name} loading="lazy" className="h-full w-full object-cover" />
                {discount > 0 && (
                  <span className="absolute left-2 top-2 rounded-full bg-[var(--brand-green)] px-2 py-0.5 text-xs font-bold text-primary-foreground">
                    -{discount}%
                  </span>
                )}
              </Link>
              <div className="flex flex-1 flex-col gap-2 p-3">
                <Link to="/produto/$id" params={{ id: p.id }} className="line-clamp-2 text-sm font-semibold hover:text-[var(--brand-blue)]">
                  {p.name}
                </Link>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                  <span>{p.rating.toFixed(1)}</span>
                  <span>({p.reviews})</span>
                </div>
                <div className="mt-1 flex items-end gap-2">
                  <span className="text-base font-black text-[var(--brand-blue)]">{formatKz(p.price)}</span>
                  {p.oldPrice && <span className="text-xs text-muted-foreground line-through">{formatKz(p.oldPrice)}</span>}
                </div>
                <div className="mt-auto grid gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(p);
                      toast.success(`${p.name} adicionado ao carrinho!`, {
                        description: "Pode continuar a comprar ou finalizar a encomenda.",
                      });
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--brand-blue)] px-3 py-2 text-xs font-bold text-primary-foreground hover:opacity-90"
                  >
                    <ShoppingCart className="h-3.5 w-3.5" /> Adicionar
                  </button>
                  <a
                    href={whatsappLink(buyMsg)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--brand-green)] px-3 py-2 text-xs font-bold text-primary-foreground hover:opacity-90"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> Comprar Agora
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}