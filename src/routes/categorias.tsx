import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout } from "@/components/Layout";
import { useCategories, useProducts } from "@/lib/product-queries";

export const Route = createFileRoute("/categorias")({
  head: () => ({ meta: [{ title: "Categorias — OKO+" }, { name: "description", content: "Categorias da loja OKO+." }] }),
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
            const count = products.filter((p) => p.category === c.slug).length;
            return (
              <Link key={c.slug} to="/loja" search={{ cat: c.slug } as never} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 transition-all hover:border-[var(--brand-blue)] hover:shadow-[var(--shadow-soft)]">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[var(--brand-blue)]/10 text-3xl">{c.icon}</span>
                <div className="min-w-0">
                  <div className="truncate text-base font-bold">{c.name}</div>
                  <div className="text-xs text-muted-foreground">{count} produto{count === 1 ? "" : "s"}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </Layout>
  );
}