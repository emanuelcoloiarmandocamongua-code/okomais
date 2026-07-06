import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, MessageCircle, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import heroImg from "@/assets/hero.jpg";
import { Layout } from "@/components/Layout";
import { ProductCard } from "@/components/ProductCard";
import { useCategories, useProducts } from "@/lib/product-queries";
import { useSetting } from "@/lib/site-settings";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "OKO+ — Loja online em Angola" },
      { name: "description", content: "Compra fácil e rápida. Frete para toda Luanda. Atendimento pelo WhatsApp. Encomendas: +244 955 422 203." },
    ],
  }),
  component: Index,
});

function Index() {
  const { data: categories = [] } = useCategories();
  const { data: allProducts = [] } = useProducts();
  const { data: bannerUrl } = useSetting<string>("hero_banner");
  const featured = allProducts.filter((p) => p.featured).slice(0, 8);
  const showcase = featured.length > 0 ? featured : allProducts.slice(0, 8);
  return (
    <Layout>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[var(--gradient-hero)] opacity-95" />
        <img src={bannerUrl || heroImg} alt="Piscinas Intex e Bestway em Angola" width={1600} height={900} className="absolute inset-0 h-full w-full object-cover opacity-30" />
        <div className="relative mx-auto grid max-w-7xl gap-8 px-4 py-14 md:grid-cols-2 md:py-20">
          <div className="text-primary-foreground">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
              <Truck className="h-3.5 w-3.5" /> Frete disponível • Entrega ao domicílio
            </span>
            <h1 className="mt-4 text-6xl font-black leading-none tracking-tight md:text-8xl">
              OKO<span className="text-[color:var(--brand-green)]">+</span>
            </h1>
            <p className="mt-3 text-xl font-semibold md:text-2xl">
              Piscinas Intex &amp; Bestway — e tudo o que precisa num só lugar!
            </p>
            <ul className="mt-6 grid gap-2 text-sm md:text-base">
              <li>🛒 Compra fácil e rápida</li>
              <li>🚚 Frete para toda Luanda</li>
              <li>📱 Atendimento pelo WhatsApp</li>
              <li>🔒 Compra 100% segura</li>
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/loja" className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-[var(--brand-blue)] shadow-lg transition-transform hover:scale-105">
                <ShoppingBag className="h-4 w-4" /> Comprar agora
              </Link>
              <Link to="/categorias" className="inline-flex items-center gap-2 rounded-full border-2 border-white/70 px-5 py-3 text-sm font-bold text-white hover:bg-white/10">
                Ver categorias <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <p className="mt-6 text-sm text-white/90">Encomendas: <span className="font-bold">+244 955 422 203</span></p>
          </div>
          <div className="hidden md:block" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: <Truck className="h-5 w-5" />, t: "Entrega rápida", s: "Em toda Luanda" },
            { icon: <ShieldCheck className="h-5 w-5" />, t: "Pagamento seguro", s: "Compra protegida" },
            { icon: <MessageCircle className="h-5 w-5" />, t: "Suporte WhatsApp", s: "+244 955 422 203" },
            { icon: <BadgeCheck className="h-5 w-5" />, t: "Garantia", s: "Satisfação 100%" },
          ].map((f) => (
            <div key={f.t} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--brand-green)]/15 text-[var(--brand-green)]">{f.icon}</span>
              <div>
                <div className="text-sm font-bold">{f.t}</div>
                <div className="text-xs text-muted-foreground">{f.s}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-6">
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-2xl font-black">Categorias</h2>
          <Link to="/categorias" className="text-sm font-semibold text-[var(--brand-blue)]">Ver todas</Link>
        </div>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {categories.map((c) => (
            <Link key={c.slug} to="/loja" search={{ cat: c.slug } as never} className="flex flex-col items-center gap-2 rounded-2xl border border-border bg-card p-4 text-center transition-all hover:border-[var(--brand-blue)] hover:shadow-[var(--shadow-soft)]">
              <span className="text-3xl">{c.icon}</span>
              <span className="text-xs font-semibold">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-2xl font-black">Produtos em destaque</h2>
          <Link to="/loja" className="text-sm font-semibold text-[var(--brand-blue)]">Ver loja</Link>
        </div>
        {showcase.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">
            Ainda sem produtos. O administrador pode adicioná-los no <Link to="/admin" className="font-semibold text-[var(--brand-blue)]">painel admin</Link>.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {showcase.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="rounded-3xl bg-[var(--gradient-hero)] p-8 text-center text-primary-foreground md:p-12">
          <h3 className="text-2xl font-black md:text-3xl">Promoção da semana — até 30% OFF</h3>
          <p className="mt-2 text-white/90">Use o cupão <span className="rounded-md bg-white/20 px-2 py-0.5 font-bold">OKO20</span> na finalização da compra.</p>
          <Link to="/loja" className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-[var(--brand-blue)]">
            Aproveitar agora <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </Layout>
  );
}
