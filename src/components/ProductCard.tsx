import { Link, useNavigate } from "@tanstack/react-router";
import { Eye, Heart, Plus, Star } from "lucide-react";
import type { Product } from "@/data/products";
import { formatKz, useEffectiveProduct, useStore } from "@/lib/store";

export function ProductCard({ product: raw }: { product: Product }) {
  const { addToCart, toggleWish, wishlist } = useStore();
  const product = useEffectiveProduct(raw);
  const navigate = useNavigate();
  const wished = wishlist.includes(product.id);

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-all hover:shadow-[var(--shadow-soft)]">
      <Link to="/produto/$id" params={{ id: product.id }} className="relative block aspect-square overflow-hidden bg-muted">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            toggleWish(product.id);
          }}
          aria-label="Adicionar aos favoritos"
          className="absolute right-1.5 top-1.5 grid h-8 w-8 place-items-center rounded-full bg-background/90 shadow-sm hover:bg-background"
        >
          <Heart className={`h-4 w-4 ${wished ? "fill-[var(--brand-blue)] text-[var(--brand-blue)]" : "text-foreground"}`} />
        </button>
        <div className="absolute bottom-1.5 right-1.5 flex gap-1.5">
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); navigate({ to: "/produto/$id", params: { id: product.id } }); }}
            aria-label="Ver produto"
            className="grid h-9 w-9 place-items-center rounded-full bg-background/95 text-foreground shadow-md hover:bg-background"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); addToCart(product); }}
            aria-label="Adicionar ao carrinho"
            className="grid h-9 w-9 place-items-center rounded-full bg-[var(--brand-blue)] text-primary-foreground shadow-md transition-transform hover:scale-105"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-2">
        <Link to="/produto/$id" params={{ id: product.id }} className="line-clamp-2 text-xs font-semibold leading-snug hover:text-[var(--brand-blue)] sm:text-sm">
          {product.name}
        </Link>
        <div className="flex items-center gap-1 text-[10px] text-muted-foreground sm:text-xs">
          <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
          <span>{product.rating.toFixed(1)}</span>
          <span>({product.reviews})</span>
        </div>
        <div className="mt-auto pt-1 text-sm font-black text-[var(--brand-blue)] sm:text-base">{formatKz(product.price)}</div>
      </div>
    </div>
  );
}