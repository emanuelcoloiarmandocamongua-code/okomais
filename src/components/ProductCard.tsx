import { Link, useNavigate } from "@tanstack/react-router";
import { Eye, Heart, ShoppingBag } from "lucide-react";
import { ShareProduct } from "@/components/ShareProduct";
import type { Product } from "@/data/products";
import { formatKz, useEffectiveProduct, useStore } from "@/lib/store";

export function ProductCard({ product: raw }: { product: Product }) {
  const { addToCart, toggleWish, wishlist } = useStore();
  const product = useEffectiveProduct(raw);
  const navigate = useNavigate();
  const wished = wishlist.includes(product.id);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-soft)]">
      <div className="relative aspect-[4/5] overflow-hidden bg-background">
        <Link to="/produto/$id" params={{ id: product.id }} className="block h-full w-full">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-contain p-3 transition-transform duration-500 group-hover:scale-105 sm:p-4"
          />
        </Link>
        {product.featured && (
          <span className="absolute left-3 top-3 rounded-full bg-[var(--brand-blue)] px-3 py-1 text-[10px] font-black uppercase tracking-wider text-primary-foreground shadow-md">
            Novo
          </span>
        )}
        <div className="absolute right-3 top-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => toggleWish(product.id)}
            aria-label="Adicionar aos favoritos"
            className="grid h-9 w-9 place-items-center rounded-full bg-background/90 shadow-md backdrop-blur transition-transform hover:scale-110"
          >
            <Heart className={`h-4 w-4 ${wished ? "fill-[var(--brand-blue)] text-[var(--brand-blue)]" : "text-foreground"}`} />
          </button>
          <button
            type="button"
            onClick={() => navigate({ to: "/produto/$id", params: { id: product.id } })}
            aria-label="Ver produto"
            className="grid h-9 w-9 place-items-center rounded-full bg-background/90 shadow-md backdrop-blur transition-transform hover:scale-110"
          >
            <Eye className="h-4 w-4 text-foreground" />
          </button>
          <ShareProduct product={product} compact />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 border-t border-border p-3 sm:p-4">
        <Link to="/produto/$id" params={{ id: product.id }} className="line-clamp-2 text-sm font-semibold leading-snug hover:text-[var(--brand-blue)] sm:text-base">
          {product.name}
        </Link>
        <div className="text-xl font-black tracking-tight text-[var(--brand-blue)] sm:text-2xl">{formatKz(product.price)}</div>
        <span className="text-[11px] font-semibold text-muted-foreground">Disponível para entrega em Luanda</span>
        <button
          type="button"
          onClick={() => addToCart(product)}
          className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--brand-blue)] px-4 py-2.5 text-sm font-black text-primary-foreground shadow-md transition-all hover:brightness-110 active:scale-[0.98]"
        >
          <ShoppingBag className="h-4 w-4" /> Comprar
        </button>
      </div>
    </article>
  );
}
