import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout } from "@/components/Layout";
import { useCategories, useProducts } from "@/lib/product-queries";

export const Route = createFileRoute("/categorias")({
  head: () => ({ meta: [{ title: "Categorias — OKOmais Angola" }, { name: "description", content: "Explore todas as coleções da OKOmais Angola." }, { property: "og:title", content: "Categorias — OKOmais Angola" }, { property: "og:description", content: "Explore todas as coleções da OKOmais Angola." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Cats,
});

function Cats() {
  const { data: categories = [] } = useCategories();
  const { data: products = [] } = useProducts();
  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-8">
        <h1 className="text-3xl font-black">Categorias</h1>
        <p className="mt-1 text-sm text-muted-foreground">Explore por categoria</p>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-3">
          {categories.map((c) => {
            const categoryProducts = products.filter((p) => p.category === c.slug);
            const count = categoryProducts.length;
            const cover = categoryProducts[0]?.image;
            return (
              <Link key={c.slug} to="/loja" search={{ cat: c.slug } as never} className="group text-center">
                {cover ? <img src={cover} alt={c.name} className="aspect-square w-full rounded-lg border border-border bg-background object-contain p-3 transition-transform duration-500 motion-safe:group-hover:scale-105" /> : <div className="aspect-square w-full bg-accent" />}
                
                <div className="pt-3 text-foreground group-hover:text-primary">
                  <div className="text-base font-black">{c.name}</div>
                  <div className="text-xs opacity-80">{count} produto{count === 1 ? "" : "s"}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </Layout>
  );
}