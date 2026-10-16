import { Link, useNavigate } from "@tanstack/react-router";
import { Heart, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Product } from "@/data/products";
import { formatKz, useEffectiveProduct, useStore } from "@/lib/store";

export function ProductCard({ product: raw }: { product: Product }) {
  const { toggleWish, wishlist } = useStore();
  const product = useEffectiveProduct(raw);
  const navigate = useNavigate();
  const wished = wishlist.includes(product.id);
  const open = () => navigate({ to: "/produto/$id", params: { id: product.id } });

  return (
    <article className="group flex min-w-0 h-full flex-col bg-card">
      <div className="relative aspect-square overflow-hidden rounded-xl border border-border bg-background">
        <Link to="/produto/$id" params={{ id: product.id }} className="block h-full w-full" aria-label={`Ver ${product.name}`}>
          <img src={product.image} alt={product.name} loading="lazy" className="h-full w-full object-contain p-3 transition-transform duration-500 motion-safe:group-hover:scale-105 sm:p-4" />
        </Link>
        <Button size="icon" variant="ghost" onClick={() => toggleWish(product.id)} aria-label={wished ? "Retirar dos favoritos" : "Adicionar aos favoritos"} aria-pressed={wished} className="absolute right-2 top-2 h-8 w-8 rounded-full bg-background/90">
          <Heart className={wished ? "fill-primary text-primary" : "text-foreground"} />
        </Button>
      </div>
      <div className="flex flex-1 flex-col pt-3">
        <Link to="/produto/$id" params={{ id: product.id }} className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 hover:text-primary sm:text-base">{product.name}</Link>
        <div className="mt-1 text-lg font-extrabold text-primary sm:text-xl">{formatKz(product.price)}</div>
        <Button onClick={open} className="mt-3 h-11 w-full rounded-full text-sm font-bold"><ShoppingBag /> Comprar</Button>
      </div>
    </article>
  );
}
