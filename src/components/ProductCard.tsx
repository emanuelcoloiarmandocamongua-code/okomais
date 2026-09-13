import { Link, useNavigate } from "@tanstack/react-router";
import { Eye, Heart, Plus } from "lucide-react";
import { ShareProduct } from "@/components/ShareProduct";
import type { Product } from "@/data/products";
import { formatKz, useEffectiveProduct, useStore } from "@/lib/store";

export function ProductCard({ product: raw }: { product: Product }) {
  const { addToCart, toggleWish, wishlist } = useStore();
  const product = useEffectiveProduct(raw);
  const navigate = useNavigate();
  const wished = wishlist.includes(product.id);

  return (
    <article className="group flex h-full flex-col overflow-hidden border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-soft)]">
      <div className="relative aspect-[4/5] overflow-hidden bg-background">
        <Link to="/produto/$id" params={{ id: product.id }} className="block h-full w-full">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-contain p-2 transition-transform duration-500 group-hover:scale-105 sm:p-3"
          />
        </Link>
        <div className="absolute right-2 top-2 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => addToCart(product)}
            aria-label="Adicionar ao carrinho"
            className="grid h-11 w-11 place-items-center rounded-full bg-[var(--brand-blue)] text-primary-foreground shadow-md transition-transform hover:scale-105"
          >
            <Plus className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => navigate({ to: "/produto/$id", params: { id: product.id } })}
            aria-label="Ver produto"
            className="grid h-11 w-11 place-items-center rounded-full bg-[var(--brand-blue)] text-primary-foreground shadow-md transition-transform hover:scale-105"
          >
            <Eye className="h-5 w-5" />
          </button>
        </div>
        <div className="absolute left-2 top-2 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => toggleWish(product.id)}
            aria-label="Adicionar aos favoritos"
            className="grid h-9 w-9 place-items-center rounded-full bg-background/90 shadow-sm hover:bg-background"
          >
            <Heart className={`h-4 w-4 ${wished ? "fill-[var(--brand-blue)] text-[var(--brand-blue)]" : "text-foreground"}`} />
          </button>
          <ShareProduct product={product} compact />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-1 border-t border-border p-3">
        <span className="text-[10px] font-black uppercase tracking-wide text-[var(--brand-blue)]">OKOmais Angola</span>
        <Link to="/produto/$id" params={{ id: product.id }} className="line-clamp-2 text-sm font-semibold leading-snug hover:text-[var(--brand-blue)] sm:text-base">
          {product.name}
        </Link>
        <div className="mt-auto pt-2 text-lg font-black text-[var(--brand-blue)]">{formatKz(product.price)}</div>
        <span className="text-xs font-semibold text-muted-foreground">Disponível para entrega</span>
      </div>
    </article>
  );
}
