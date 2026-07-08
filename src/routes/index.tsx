import { createFileRoute, Link } from "@tanstack/react-router";
import { BadgeCheck, ChevronLeft, ChevronRight, MessageCircle, ShieldCheck, ShoppingBag, Truck, Sparkles } from "lucide-react";
import { useEffect, useRef } from "react";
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
  const noveltyPool = (featured.length > 0 ? featured : allProducts).slice(0, 6);
  return (
    <Layout>
      <section className="relative overflow-hidden">
        <img src={bannerUrl || heroImg} alt="OKO+" width={1600} height={900} className="h-[60vh] max-h-[560px] min-h-[320px] w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 flex justify-center pb-8 md:pb-14">
          <Link to="/loja" className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-base font-black uppercase tracking-wide text-[var(--brand-blue)] shadow-2xl transition-transform hover:scale-105">
            <ShoppingBag className="h-5 w-5" /> Compra aqui
          </Link>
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

      {noveltyPool.length > 0 && (
        <NoveltiesCarousel items={noveltyPool} />
      )}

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
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 sm:gap-2 lg:grid-cols-4">
            {showcase.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>

    </Layout>
  );
}

function NoveltiesCarousel({ items }: { items: Array<{ id: string; name: string; image: string }> }) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!mq.matches) return; // no auto-scroll on touch devices
    let raf = 0;
    let last = performance.now();
    const speed = 30; // px/s
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (!pausedRef.current && el.scrollWidth > el.clientWidth) {
        const max = el.scrollWidth - el.clientWidth;
        let next = el.scrollLeft + speed * dt;
        if (next >= max - 1) next = 0;
        el.scrollLeft = next;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const pause = () => { pausedRef.current = true; };
    const resume = () => { pausedRef.current = false; };
    el.addEventListener("mouseenter", pause);
    el.addEventListener("mouseleave", resume);
    el.addEventListener("focusin", pause);
    el.addEventListener("focusout", resume);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("mouseenter", pause);
      el.removeEventListener("mouseleave", resume);
      el.removeEventListener("focusin", pause);
      el.removeEventListener("focusout", resume);
    };
  }, []);

  const scrollBy = (dir: 1 | -1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(240, el.clientWidth * 0.8), behavior: "smooth" });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-4 flex items-end justify-between">
        <h2 className="inline-flex items-center gap-2 text-2xl font-black">
          <Sparkles className="h-5 w-5 text-[var(--brand-green)]" /> Novidades
        </h2>
        <Link to="/loja" className="text-sm font-semibold text-[var(--brand-blue)]">Ver mais</Link>
      </div>
      <div className="relative rounded-3xl border border-border bg-card p-3">
        <button
          type="button"
          onClick={() => scrollBy(-1)}
          aria-label="Anterior"
          className="absolute left-2 top-1/2 z-10 hidden -translate-y-1/2 rounded-full bg-background/90 p-2 shadow-md hover:bg-background md:inline-flex"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => scrollBy(1)}
          aria-label="Seguinte"
          className="absolute right-2 top-1/2 z-10 hidden -translate-y-1/2 rounded-full bg-background/90 p-2 shadow-md hover:bg-background md:inline-flex"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
        <div
          ref={scrollerRef}
          className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ WebkitOverflowScrolling: "touch", overscrollBehaviorX: "contain" }}
        >
          {items.map((p) => (
            <Link
              key={p.id}
              to="/produto/$id"
              params={{ id: p.id }}
              className="relative block h-40 w-40 shrink-0 snap-start overflow-hidden rounded-2xl bg-muted sm:h-56 sm:w-56"
            >
              <img src={p.image} alt={p.name} loading="lazy" draggable={false} className="pointer-events-none h-full w-full object-cover transition-transform duration-500 hover:scale-105" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2">
                <div className="line-clamp-1 text-xs font-bold text-white">{p.name}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
