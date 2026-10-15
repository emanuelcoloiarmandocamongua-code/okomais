import { Link, useNavigate } from "@tanstack/react-router";
import { Eye, Heart, Plus, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ShareProduct } from "@/components/ShareProduct";
import type { Product } from "@/data/products";
import { formatKz, useEffectiveProduct, useStore } from "@/lib/store";

export function ProductCard({ product: raw }: { product: Product }) {
  const { addToCart, toggleWish, wishlist } = useStore();
  const product = useEffectiveProduct(raw);
  const navigate = useNavigate();
  const wished = wishlist.includes(product.id);
  const add = () => {
    addToCart(product);
    toast.success("Produto adicionado ao carrinho", { description: product.name });
  };

  return (
    <article className="group flex min-w-0 h-full flex-col bg-card">
      <div className="relative aspect-square overflow-hidden rounded-lg border border-border bg-background">
        <Link to="/produto/$id" params={{ id: product.id }} className="block h-full w-full" aria-label={`Ver ${product.name}`}>
          <img src={product.image} alt={product.name} loading="lazy" className="h-full w-full object-contain p-2 transition-transform duration-500 motion-safe:group-hover:scale-105 sm:p-4" />
        </Link>
        {product.featured && <span className="absolute left-2 top-2 bg-accent px-2 py-1 text-[10px] font-bold uppercase text-accent-foreground sm:left-3 sm:top-3">Novo</span>}
        <div className="absolute right-2 top-2 flex flex-col gap-2 sm:right-3 sm:top-3">
          <Button size="icon" onClick={add} aria-label={`Adicionar ${product.name} ao carrinho`} title="Adicionar ao carrinho" className="rounded-full shadow-sm"><Plus /></Button>
          <Button size="icon" onClick={() => navigate({ to: "/produto/$id", params: { id: product.id } })} aria-label={`Ver detalhes de ${product.name}`} title="Ver produto" className="rounded-full bg-secondary text-secondary-foreground hover:bg-secondary/90 shadow-sm"><Eye /></Button>
        </div>
        <Button size="icon" variant="ghost" onClick={() => toggleWish(product.id)} aria-label={wished ? "Retirar dos favoritos" : "Adicionar aos favoritos"} aria-pressed={wished} title="Favoritos" className="absolute bottom-2 left-2 rounded-full bg-background/90">
          <Heart className={wished ? "fill-primary text-primary" : "text-foreground"} />
        </Button>
        <div className="absolute bottom-2 right-2"><ShareProduct product={product} compact /></div>
      </div>
      <div className="flex flex-1 flex-col pt-3">
        <Link to="/produto/$id" params={{ id: product.id }} className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 hover:text-primary sm:min-h-12 sm:text-base sm:leading-6">{product.name}</Link>
        <div className="mt-2 text-lg font-extrabold text-primary sm:text-2xl">{formatKz(product.price)}</div>
        <Button onClick={add} className="mt-3 w-full rounded-md text-sm font-bold sm:h-11"><ShoppingBag /> Comprar</Button>
      </div>
    </article>
  );
}
