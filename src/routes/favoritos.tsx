import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout } from "@/components/Layout";
import { ProductCard } from "@/components/ProductCard";
import { useProducts } from "@/lib/product-queries";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/favoritos")({
  head: () => ({ meta: [{"title": "Favoritos — OKOmais Angola"}, {"name": "description", "content": "Consulte os seus produtos favoritos na OKOmais Angola."}, {"property": "og:title", "content": "Favoritos — OKOmais Angola"}, {"property": "og:description", "content": "Consulte os seus produtos favoritos na OKOmais Angola."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: Fav,
});

function Fav() {
  const { wishlist } = useStore();
  const { data: products = [] } = useProducts();
  const items = products.filter((p) => wishlist.includes(p.id));
  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-8">
        <h1 className="text-3xl font-black">Lista de desejos</h1>
        {items.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">
            Ainda não adicionou produtos aos favoritos.
            <div className="mt-4"><Link to="/loja" className="text-[var(--brand-blue)]">Explorar a loja</Link></div>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {items.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </Layout>
  );
}