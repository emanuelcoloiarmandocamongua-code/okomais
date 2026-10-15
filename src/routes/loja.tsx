import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { Layout } from "@/components/Layout";
import { ProductCard } from "@/components/ProductCard";
import { useCategories, useProducts } from "@/lib/product-queries";

type Search = { q?: string; cat?: string; sort?: string };

export const Route = createFileRoute("/loja")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    q: typeof s.q === "string" ? s.q : undefined,
    cat: typeof s.cat === "string" ? s.cat : undefined,
    sort: typeof s.sort === "string" ? s.sort : undefined,
  }),
  head: () => ({ meta: [{"title": "Loja — OKOmais Angola"}, {"name": "description", "content": "Explore todos os produtos da OKOmais Angola."}, {"property": "og:title", "content": "Loja — OKOmais Angola"}, {"property": "og:description", "content": "Explore todos os produtos da OKOmais Angola."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: Loja,
});

function Loja() {
  const { q, cat, sort } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: categories = [] } = useCategories();
  const { data: products = [], isLoading } = useProducts();

  const filtered = useMemo(() => {
    const ql = (q ?? "").trim().toLowerCase();
    const list = products.filter((p) => {
      if (cat && p.category !== cat) return false;
      if (ql && !p.name.toLowerCase().includes(ql) && !p.description.toLowerCase().includes(ql)) return false;
      return true;
    });
    const sorted = [...list];
    if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
    else if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name, "pt"));
    else if (sort === "newest") sorted.reverse();
    return sorted;
  }, [q, cat, sort, products]);

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-8">
        <h1 className="text-3xl font-black">Loja</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {filtered.length} produto{filtered.length === 1 ? "" : "s"}
          {q ? ` para "${q}"` : ""}
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            onClick={() => navigate({ search: { q, sort } as never })}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${!cat ? "border-[var(--brand-blue)] bg-[var(--brand-blue)] text-primary-foreground" : "border-border bg-card"}`}
          >Todas</button>
          {categories.map((c) => (
            <button
              key={c.slug}
              onClick={() => navigate({ search: { q, cat: c.slug, sort } as never })}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${cat === c.slug ? "border-[var(--brand-blue)] bg-[var(--brand-blue)] text-primary-foreground" : "border-border bg-card"}`}
            >{c.icon} {c.name}</button>
          ))}
        </div>

        {isLoading ? (
          <div className="mt-10 text-center text-muted-foreground">A carregar produtos...</div>
        ) : filtered.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">
            Nenhum produto encontrado.
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-x-2 gap-y-7 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4">
            {filtered.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </Layout>
  );
}