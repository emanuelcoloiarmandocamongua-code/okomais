import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronDown, Heart, MessageCircle, ShieldCheck, ShoppingCart, Star, Truck } from "lucide-react";
import { useState } from "react";
import { Layout } from "@/components/Layout";
import { RelatedCarousel } from "@/components/RelatedCarousel";
import { SaleDocButton } from "@/components/SaleDocButton";
import { ShareProduct } from "@/components/ShareProduct";
import { whatsappLink } from "@/components/WhatsAppButton";
import { sampleReviews } from "@/data/products";
import { useProduct, useProducts } from "@/lib/product-queries";
import { formatKz, useStore } from "@/lib/store";

export const Route = createFileRoute("/produto/$id")({
  head: () => ({ meta: [{ title: "Produto — OKOmais Angola" }, { name: "description", content: "Consulte detalhes, preço e entrega deste produto na OKOmais Angola." }, { property: "og:title", content: "Produto — OKOmais Angola" }, { property: "og:description", content: "Consulte detalhes, preço e entrega deste produto na OKOmais Angola." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  notFoundComponent: () => (
    <Layout>
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Produto não encontrado</h1>
        <Link to="/loja" className="mt-4 inline-block text-[var(--brand-blue)]">Voltar para a loja</Link>
      </div>
    </Layout>
  ),
  component: Detail,
});

function Detail() {
  const { id } = Route.useParams();
  const { data: product, isLoading } = useProduct(id);
  const { data: allProducts = [] } = useProducts();
  const { addToCart, toggleWish, wishlist } = useStore();
  const [active, setActive] = useState(0);
  const [descriptionOpen, setDescriptionOpen] = useState(false);

  if (isLoading) {
    return <Layout><div className="p-10 text-center text-muted-foreground">A carregar...</div></Layout>;
  }
  if (!product) {
    return (
      <Layout>
        <div className="mx-auto max-w-3xl px-4 py-20 text-center">
          <h1 className="text-2xl font-bold">Produto não encontrado</h1>
          <Link to="/loja" className="mt-4 inline-block text-[var(--brand-blue)]">Voltar para a loja</Link>
        </div>
      </Layout>
    );
  }

  const wished = wishlist.includes(product.id);
  const sameCategory = allProducts.filter((p) => p.category === product.category && p.id !== product.id);
  const others = allProducts.filter((p) => p.category !== product.category && p.id !== product.id);
  const related = [...sameCategory, ...others].slice(0, 10);
  const buyNowMsg = `Olá, vi este produto na OKOmais Angola e gostaria de fazer uma encomenda: ${product.name} — ${formatKz(product.price)}`;
  const gallery = [product.image, ...(product.images ?? [])].filter((v, i, a) => v && a.indexOf(v) === i);
  const mainSrc = gallery[Math.min(active, gallery.length - 1)] ?? product.image;

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-8">
        <nav className="mb-4 text-xs text-muted-foreground">
          <Link to="/" className="hover:text-foreground">Início</Link> / <Link to="/loja" className="hover:text-foreground">Loja</Link> / <span className="text-foreground">{product.name}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <div className="overflow-hidden rounded-3xl border border-border bg-muted">
              <img src={mainSrc} alt={product.name} className="aspect-square w-full object-cover" />
            </div>
            {gallery.length > 1 && (
              <div className="mt-3 grid grid-cols-5 gap-2">
                {gallery.map((src, i) => (
                  <button
                    key={src + i}
                    onClick={() => setActive(i)}
                    className={`overflow-hidden rounded-lg border-2 ${i === active ? "border-[var(--brand-blue)]" : "border-transparent"}`}
                  >
                    <img src={src} alt="" className="aspect-square w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
            {product.video && (
              <div className="mt-4">
                <h3 className="mb-2 text-sm font-bold">Vídeo do produto</h3>
                <video src={product.video} controls className="aspect-video w-full rounded-2xl bg-black" />
              </div>
            )}
          </div>
          <div>
            <div className="flex items-start justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-wide text-[var(--brand-blue)]">{product.category}</span>
            </div>
            <h1 className="mt-2 text-3xl font-black">{product.name}</h1>
            <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" /> {product.rating.toFixed(1)} ({product.reviews} avaliações)
            </div>
            <div className="mt-4 flex items-end gap-3">
              <span className="text-3xl font-black text-[var(--brand-blue)]">{formatKz(product.price)}</span>
              {product.oldPrice && <span className="text-base text-muted-foreground line-through">{formatKz(product.oldPrice)}</span>}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={whatsappLink(buyNowMsg)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[var(--brand-green)] px-5 py-3 text-sm font-bold text-primary-foreground shadow-[var(--shadow-soft)] hover:opacity-90">
                <MessageCircle className="h-4 w-4" /> Comprar Agora
              </a>
              <button onClick={() => addToCart(product)} className="inline-flex items-center gap-2 rounded-full bg-[var(--brand-blue)] px-5 py-3 text-sm font-bold text-primary-foreground hover:opacity-90">
                <ShoppingCart className="h-4 w-4" /> Adicionar ao Carrinho
              </button>
              <button onClick={() => toggleWish(product.id)} aria-label="Favoritos" className="grid h-12 w-12 place-items-center rounded-full border border-border hover:bg-muted">
                <Heart className={`h-5 w-5 ${wished ? "fill-[var(--brand-blue)] text-[var(--brand-blue)]" : ""}`} />
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-3">
              <SaleDocButton product={product} />
              <ShareProduct product={product} />
            </div>

            <div className="mt-6 grid gap-2 text-sm">
              <Trust icon={<Truck className="h-4 w-4" />} label="Entrega ao domicílio em Luanda" />
              <Trust icon={<ShieldCheck className="h-4 w-4" />} label="Pagamento e compra 100% seguros" />
              <Trust icon={<MessageCircle className="h-4 w-4" />} label="Suporte pelo WhatsApp: +244 935 001 937" />
            </div>
          </div>
        </div>

        <section className="mt-12 border-y border-border bg-card py-2">
          <button type="button" onClick={() => setDescriptionOpen((value) => !value)} className="flex w-full items-center justify-between gap-4 py-5 text-left" aria-expanded={descriptionOpen}>
            <span><span className="block text-xl font-black">Sobre este produto</span><span className="mt-1 block text-xs text-muted-foreground">Clique para ver todos os detalhes</span></span>
            <ChevronDown className={`h-6 w-6 text-[var(--brand-blue)] transition-transform ${descriptionOpen ? "rotate-180" : ""}`} />
          </button>
          {descriptionOpen && (
            <div className="border-t border-border py-6">
              <h3 className="mb-3 text-sm font-black uppercase text-[var(--brand-blue)]">Descrição e informações importantes</h3>
              <p className="max-w-4xl whitespace-pre-line text-sm font-medium leading-7 text-foreground">{product.description}</p>
              <div className="mt-5 grid gap-2 text-sm sm:grid-cols-2">
                <strong className="border-l-4 border-[var(--brand-blue)] bg-muted p-3">Entrega ao domicílio disponível</strong>
                <strong className="border-l-4 border-[var(--brand-blue)] bg-muted p-3">Suporte: +244 935 001 937</strong>
              </div>
            </div>
          )}
        </section>

        <section className="mt-12">
          <h2 className="text-xl font-black">Avaliações dos clientes</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {sampleReviews.map((r) => (
              <div key={r.author} className="rounded-2xl border border-border bg-card p-4">
                <div className="flex items-center gap-1 text-yellow-500">
                  {Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
                </div>
                <p className="mt-2 text-sm">{r.comment}</p>
                <p className="mt-2 text-xs text-muted-foreground">— {r.author} • {r.date}</p>
              </div>
            ))}
          </div>
        </section>

        <RelatedCarousel products={related} />
      </div>
    </Layout>
  );
}

function Trust({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2 text-muted-foreground">
      <span className="grid h-7 w-7 place-items-center rounded-full bg-[var(--brand-green)]/15 text-[var(--brand-green)]">{icon}</span>
      <span>{label}</span>
    </div>
  );
}