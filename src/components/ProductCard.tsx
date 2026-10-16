import { Link } from "@tanstack/react-router";
import { Eye, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { Product } from "@/data/products";
import { formatKz, useEffectiveProduct, useStore } from "@/lib/store";

export function ProductCard({ product: raw }: { product: Product }) {
  const { addToCart } = useStore();
  const product = useEffectiveProduct(raw);

  return (
    <article className="group flex h-full min-w-0 flex-col border border-border bg-card">
      <div className="relative aspect-[1/1.12] overflow-hidden bg-background">
        <Link to="/produto/$id" params={{ id: product.id }} className="block h-full w-full" aria-label={`Ver ${product.name}`}>
          <img src={product.image} alt={product.name} loading="lazy" className="h-full w-full object-contain p-3 transition-transform duration-500 motion-safe:group-hover:scale-105 sm:p-6" />
        </Link>
        <div className="absolute right-2 top-2 flex flex-col gap-2 sm:right-3 sm:top-3">
          <Button size="icon" disabled={product.stock <= 0} onClick={() => { addToCart(product); toast.success("Adicionado ao carrinho", { description: product.name }); }} aria-label={`Adicionar ${product.name} ao carrinho`} title="Adicionar ao carrinho" className="h-9 w-9 rounded-full shadow-md sm:h-11 sm:w-11 [&_svg]:size-5 sm:[&_svg]:size-6"><Plus strokeWidth={1.5} /></Button>
          <Button asChild size="icon" className="h-9 w-9 rounded-full shadow-md sm:h-11 sm:w-11 [&_svg]:size-5 sm:[&_svg]:size-6"><Link to="/produto/$id" params={{ id: product.id }} aria-label={`Ver detalhes de ${product.name}`} title="Ver produto"><Eye strokeWidth={1.5} /></Link></Button>
        </div>
      </div>
      <div className="flex flex-1 flex-col px-3 pb-5 pt-3 sm:px-5 sm:pb-7">
        <span className="mb-2 truncate text-[10px] uppercase text-muted-foreground sm:text-xs">{product.category.replaceAll("-", " ")}</span>
        <Link to="/produto/$id" params={{ id: product.id }} className="line-clamp-3 min-h-[3.75rem] text-sm font-medium leading-5 hover:text-primary sm:min-h-[4.5rem] sm:text-lg sm:leading-6">{product.name}</Link>
        <div className="mt-3 break-words text-base font-extrabold text-foreground sm:text-xl">{formatKz(product.price)}</div>
        <span className="mt-4 flex items-center gap-1.5 text-xs text-secondary sm:text-sm"><span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" />{product.stock > 0 ? "Em estoque" : "Indisponível"}</span>
        <Button asChild variant="link" className="mt-2 h-8 justify-start px-0 text-xs sm:text-sm"><Link to="/produto/$id" params={{ id: product.id }}>Comprar <span aria-hidden="true">→</span></Link></Button>
      </div>
    </article>
  );
}
