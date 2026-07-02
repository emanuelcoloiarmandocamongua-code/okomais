import { Link } from "@tanstack/react-router";
import { Heart, ShoppingCart, Star } from "lucide-react";
import type { Product } from "@/data/products";
import { formatKz, useEffectiveProduct, useStore } from "@/lib/store";

export function ProductCard({ product: raw }: { product: Product }) {
  const { addToCart, toggleWish, wishlist } = useStore();
  const product = useEffectiveProduct(raw);
  const wished = wishlist.includes(product.id);
  const discount = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all hover:shadow-[var(--shadow-soft)]">
      <Link to="/produto/$id" params={{ id: product.id }} className="relative block aspect-square overflow-hidden bg-muted">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {discount > 0 && (
          <span className="absolute left-2 top-2 rounded-full bg-[var(--brand-green)] px-2 py-0.5 text-xs font-bold text-primary-foreground">
            -{discount}%
          </span>
        )}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            toggleWish(product.id);
          }}
          aria-label="Adicionar aos favoritos"
          className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full bg-background/90 shadow-sm hover:bg-background"
        >
          <Heart className={`h-4 w-4 ${wished ? "fill-[var(--brand-blue)] text-[var(--brand-blue)]" : "text-foreground"}`} />
        </button>
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <Link to="/produto/$id" params={{ id: product.id }} className="line-clamp-2 text-sm font-semibold hover:text-[var(--brand-blue)]">
          {product.name}
        </Link>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
          <span>{product.rating.toFixed(1)}</span>
          <span>({product.reviews})</span>
        </div>
        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          <div className="min-w-0">
            <div className="text-base font-bold text-[var(--brand-blue)]">{formatKz(product.price)}</div>
            {product.oldPrice && (
              <div className="text-xs text-muted-foreground line-through">{formatKz(product.oldPrice)}</div>
            )}
          </div>
          <button
            onClick={() => addToCart(product)}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--brand-blue)] text-primary-foreground transition-transform hover:scale-105"
            aria-label="Adicionar ao carrinho"
          >
            <ShoppingCart className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}