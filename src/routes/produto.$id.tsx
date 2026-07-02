import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Heart, MessageCircle, Pencil, ShieldCheck, ShoppingCart, Star, Truck } from "lucide-react";
import { useState } from "react";
import { Layout } from "@/components/Layout";
import { ProductEditor } from "@/components/ProductEditor";
import { RelatedCarousel } from "@/components/RelatedCarousel";
import { whatsappLink } from "@/components/WhatsAppButton";
import { findProduct, products, sampleReviews } from "@/data/products";
import { formatKz, useEffectiveProduct, useStore } from "@/lib/store";

export const Route = createFileRoute("/produto/$id")({
  loader: ({ params }) => {
    const product = findProduct(params.id);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.product.name} — OKO+` },
          { name: "description", content: loaderData.product.description },
          { property: "og:title", content: loaderData.product.name },
          { property: "og:image", content: loaderData.product.image },
        ]
      : [],
  }),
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
  const { product: raw } = Route.useLoaderData();
  const product = useEffectiveProduct(raw);
  const { addToCart, toggleWish, wishlist } = useStore();
  const wished = wishlist.includes(product.id);
  const sameCategory = products.filter((p) => p.category === product.category && p.id !== product.id);
  const others = products.filter((p) => p.category !== product.category && p.id !== product.id);
  const related = [...sameCategory, ...others].slice(0, 10);
  const buyNowMsg = `Olá, vi este produto na OKO+ e gostaria de fazer uma encomenda: ${product.name} — ${formatKz(product.price)}`;
  const gallery = [product.image, ...(product.images ?? [])].filter((v, i, a) => a.indexOf(v) === i);
  const [active, setActive] = useState(0);
  const [editing, setEditing] = useState(false);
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
              <button
                onClick={() => setEditing(true)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold hover:bg-muted"
                aria-label="Editar produto"
              >
                <Pencil className="h-3.5 w-3.5" /> Editar
              </button>
            </div>
            <h1 className="mt-2 text-3xl font-black">{product.name}</h1>
            <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" /> {product.rating.toFixed(1)} ({product.reviews} avaliações)
            </div>
            <div className="mt-4 flex items-end gap-3">
              <span className="text-3xl font-black text-[var(--brand-blue)]">{formatKz(product.price)}</span>
              {product.oldPrice && <span className="text-base text-muted-foreground line-through">{formatKz(product.oldPrice)}</span>}
            </div>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{product.description}</p>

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

            <div className="mt-6 grid gap-2 text-sm">
              <Trust icon={<Truck className="h-4 w-4" />} label="Entrega ao domicílio em Luanda" />
              <Trust icon={<ShieldCheck className="h-4 w-4" />} label="Pagamento e compra 100% seguros" />
              <Trust icon={<MessageCircle className="h-4 w-4" />} label="Suporte pelo WhatsApp: +244 955 422 203" />
            </div>
          </div>
        </div>

        <section className="mt-12 rounded-3xl border border-border bg-card p-6">
          <h2 className="text-xl font-black">Sobre este produto</h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
            {product.description}
          </p>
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
        {editing && <ProductEditor product={product} onClose={() => setEditing(false)} />}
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