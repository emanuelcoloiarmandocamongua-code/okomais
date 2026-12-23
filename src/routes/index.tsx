import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { BadgeCheck, MessageCircle, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import heroImg from "@/assets/hero.jpg";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/Layout";
import { ProductCard } from "@/components/ProductCard";
import { useCategories, useProducts } from "@/lib/product-queries";
import { normalizeBannerSetting, useSetting } from "@/lib/site-settings";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "OKOmais Angola — Loja online" },
      { name: "description", content: "Compra fácil e rápida. Frete para toda Luanda. Atendimento pelo WhatsApp. Encomendas: +244 955 422 203." },
      { property: "og:title", content: "OKOmais Angola — Loja online" },
      { property: "og:description", content: "Novidades, produtos selecionados e entrega ao domicílio em Angola." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  const { data: categories = [] } = useCategories();
  const { data: allProducts = [] } = useProducts();
  const { data: heroBannerValue } = useSetting<unknown>("hero_banner");
  const { data: secondaryBannerValue } = useSetting<unknown>("secondary_banner");
  const heroBanner = normalizeBannerSetting(heroBannerValue);
  const secondaryBanner = normalizeBannerSetting(secondaryBannerValue);
  const featured = allProducts.filter((p) => p.featured).slice(0, 8);
  const showcase = featured.length > 0 ? featured : allProducts.slice(0, 8);
  const noveltyPool = (featured.length > 0 ? featured : allProducts).slice(0, 6);
  const bestSellers = [...allProducts].sort((a, b) => (b.reviews * b.rating) - (a.reviews * a.rating)).slice(0, 6);
  const promoProduct = allProducts.find((product) => product.featured) ?? allProducts[0];
  const [collection, setCollection] = useState("novidades");
  return (
    <Layout>
      <section aria-label="Banner inicial OKOmais Angola" className="relative overflow-hidden">
        {heroBanner?.mediaType === "video" ? (
          <video
            src={heroBanner.url}
            poster={heroImg}
            controls
            muted
            playsInline
            preload="metadata"
            aria-label="Vídeo de apresentação da OKOmais Angola"
            className="h-[42vh] max-h-[520px] min-h-[280px] w-full object-cover"
          />
        ) : (
          <img
            src={heroBanner?.url ?? heroImg}
            alt="Produtos OKOmais Angola"
            width={1920}
            height={1088}
            fetchPriority="high"
            className="h-[42vh] max-h-[520px] min-h-[280px] w-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-scrim/30 to-transparent" />
        <div className={`absolute inset-x-0 bottom-0 flex justify-center ${heroBanner?.mediaType === "video" ? "pb-14 md:pb-16" : "pb-8 md:pb-14"}`}>
           <Button asChild size="lg" className="h-12 rounded-md px-8 text-base font-bold uppercase shadow-lg"><Link to="/loja">
            <ShoppingBag className="h-5 w-5" /> Compra aqui
          </Link></Button>
        </div>
      </section>

      <section aria-labelledby="promo-banner-heading" className="mx-auto max-w-7xl px-4 pb-8 pt-6 sm:pt-8">
        <div className="grid overflow-hidden rounded-3xl border border-border bg-primary text-primary-foreground shadow-sm md:min-h-[280px] md:grid-cols-[1.05fr_0.95fr]">
          <div className="relative flex flex-col items-start justify-center overflow-hidden p-7 sm:p-10">
            <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full border border-primary-foreground/15" />
            <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-14 size-44 rounded-full border border-primary-foreground/15" />
            <span className="relative rounded-full border border-primary-foreground/25 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em]">Destaque OKOmais</span>
            <h2 id="promo-banner-heading" className="relative mt-4 max-w-lg text-2xl font-black leading-tight sm:text-3xl">Descubra algo especial para si.</h2>
            <p className="relative mt-3 max-w-md text-sm leading-6 text-primary-foreground/80">Explore a loja e encontre produtos seleccionados para a sua casa, família e momentos de lazer.</p>
            <Button asChild className="relative mt-6 bg-background text-primary hover:bg-background/90">
              <Link to="/loja">Explorar produtos</Link>
            </Button>
          </div>
          <div className="relative min-h-52 overflow-hidden bg-muted md:min-h-full">
            {secondaryBanner?.mediaType === "video" ? (
              <video
                src={secondaryBanner.url}
                poster={promoProduct?.image ?? heroImg}
                controls
                playsInline
                preload="none"
                aria-label="Vídeo publicitário da OKOmais Angola"
                className="absolute inset-0 size-full object-cover"
              />
            ) : secondaryBanner ? (
              <img src={secondaryBanner.url} alt="Publicidade OKOmais Angola" loading="lazy" width={960} height={600} className="absolute inset-0 size-full object-cover" />
            ) : promoProduct ? (
              <img src={promoProduct.image} alt={promoProduct.name} loading="lazy" width={960} height={600} className="absolute inset-0 size-full object-contain bg-background p-5 sm:p-8" />
            ) : (
              <div aria-hidden="true" className="absolute inset-0 bg-linear-to-br from-primary/20 via-background to-secondary/20" />
            )}
          </div>
        </div>
      </section>

      {allProducts.length > 0 && <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="mb-6 text-center"><h1 className="text-2xl font-extrabold sm:text-3xl">OKOmais Angola</h1><p className="mt-2 text-sm text-muted-foreground sm:text-base">Sua loja online em Angola</p></div>
        <div role="tablist" aria-label="Coleções de produtos" className="mb-6 grid grid-cols-3 border-b border-border">
          {[{ id: "novidades", title: "Novidades" }, { id: "vendidos", title: "Mais vendidos" }, { id: "colecao", title: "Coleção" }].map((tab) => <Button key={tab.id} role="tab" id={`tab-${tab.id}`} aria-selected={collection === tab.id} aria-controls="collection-products" variant="ghost" onClick={() => setCollection(tab.id)} className={`h-12 rounded-none border-b-2 px-1 text-xs sm:text-base ${collection === tab.id ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}>{tab.title}</Button>)}
        </div>
        <div id="collection-products" role="tabpanel" aria-labelledby={`tab-${collection}`} className="grid grid-cols-2 gap-0 sm:grid-cols-3 lg:grid-cols-4">{(collection === "novidades" ? noveltyPool : collection === "vendidos" ? bestSellers : showcase).map((p) => <ProductCard key={p.id} product={p} />)}</div>
      </section>}

      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: <Truck className="h-5 w-5" />, t: "Entrega rápida", s: "Em toda Luanda" },
            { icon: <ShieldCheck className="h-5 w-5" />, t: "Pagamento seguro", s: "Compra protegida" },
            { icon: <MessageCircle className="h-5 w-5" />, t: "Suporte WhatsApp", s: "+244 955 422 203" },
            { icon: <BadgeCheck className="h-5 w-5" />, t: "Garantia", s: "Satisfação 100%" },
          ].map((f) => (
            <div key={f.t} className="flex items-center gap-3 p-4">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--brand-green)]/15 text-[var(--brand-green)]">{f.icon}</span>
              <div>
                <div className="text-sm font-bold">{f.t}</div>
                <div className="text-xs text-muted-foreground">{f.s}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-extrabold sm:text-3xl">Coleção exclusiva OKOmais</h2>
          <p className="mt-2 text-sm text-muted-foreground">Produtos selecionados para si</p>
        </div>
         <div className="grid grid-cols-3 gap-x-4 gap-y-7 lg:grid-cols-5">
          {categories.map((c) => (
             <Link key={c.slug} to="/loja" search={{ cat: c.slug } as never} className="group text-center">
               {allProducts.find((p) => p.category === c.slug)?.image && <img src={allProducts.find((p) => p.category === c.slug)?.image} alt={c.name} className="aspect-square w-full bg-background object-contain p-1 transition-transform duration-500 motion-safe:group-hover:scale-105" />}
               
               <span className="mt-3 block break-words text-xs font-bold text-foreground group-hover:text-primary sm:text-base">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {bestSellers.length > 0 && <ProductCollection title="Mais vendidos na semana" subtitle="Os favoritos dos nossos clientes" items={bestSellers} />}

      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="mb-4 flex items-end justify-between">
           <div><h2 className="text-2xl font-black">Coleção em destaque</h2><p className="text-sm text-muted-foreground">Uma seleção feita para si</p></div>
          <Link to="/loja" className="text-sm font-semibold text-[var(--brand-blue)]">Ver loja</Link>
        </div>
        {showcase.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">
            Ainda sem produtos. O administrador pode adicioná-los no <Link to="/admin" className="font-semibold text-[var(--brand-blue)]">painel admin</Link>.
          </div>
        ) : (
            <div className="grid grid-cols-2 gap-0 sm:grid-cols-3 lg:grid-cols-4">
            {showcase.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>

    </Layout>
  );
}

function ProductCollection({ title, subtitle, items }: { title: string; subtitle: string; items: Array<Parameters<typeof ProductCard>[0]["product"]> }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-5 flex items-end justify-between gap-3">
        <div><h2 className="text-2xl font-black">{title}</h2><p className="text-sm text-muted-foreground">{subtitle}</p></div>
        <Link to="/loja" className="shrink-0 text-sm font-bold text-[var(--brand-blue)]">Ver mais</Link>
      </div>
       <div className="grid grid-cols-2 gap-0 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  );
}
