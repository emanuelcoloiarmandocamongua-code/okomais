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
        <h1 className="text-center text-2xl font-extrabold sm:text-3xl">Coleções OKOmais Angola</h1>
        <p className="mt-2 text-center text-sm text-muted-foreground">Produtos selecionados para si</p>
        <div className="mt-8 grid grid-cols-3 gap-x-4 gap-y-8 sm:gap-8">
          {categories.map((c) => {
            const categoryProducts = products.filter((p) => p.category === c.slug);
            const count = categoryProducts.length;
            const cover = categoryProducts[0]?.image;
            return (
              <Link key={c.slug} to="/loja" search={{ cat: c.slug } as never} className="group text-center">
                {cover ? <img src={cover} alt={c.name} className="aspect-square w-full bg-background object-contain p-1 transition-transform duration-500 motion-safe:group-hover:scale-105" /> : <div className="aspect-square w-full bg-accent" />}
                
                <div className="pt-3 text-foreground group-hover:text-primary">
                  <div className="break-words text-xs font-bold sm:text-lg">{c.name}</div>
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