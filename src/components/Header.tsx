import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Heart, Menu, Search, ShoppingCart, User, Shield, LogOut, X, SlidersHorizontal, Truck, Phone, Clock, MessageCircle, Mail, ShieldCheck, MapPin, CreditCard } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { useCategories } from "@/lib/product-queries";

const staticNav = [
  { to: "/", label: "Início" },
  { to: "/loja", label: "Loja" },
  { to: "/sobre", label: "Sobre" },
  { to: "/contactos", label: "Contactos" },
];

export function Header() {
  const { cart, wishlist, mounted } = useStore();
  const { user, isAdmin, signOut } = useAuth();
  const { data: categories = [] } = useCategories();
  const cartCount = cart.reduce((s, x) => s + x.qty, 0);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("relevance");
  const [cat, setCat] = useState("");
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ to: "/loja", search: { q, cat: cat || undefined, sort } as never });
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="overflow-hidden bg-[var(--brand-blue)] text-primary-foreground text-xs">
        <div className="flex whitespace-nowrap py-1.5 animate-marquee">
          {[...Array(2)].map((_, dup) => (
            <div key={dup} className="flex shrink-0 items-center gap-8 pr-8">
              <span className="inline-flex items-center gap-1.5"><Truck className="h-3.5 w-3.5" /> Frete para toda Luanda</span>
              <span className="inline-flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> +244 955 422 203</span>
              <span className="inline-flex items-center gap-1.5"><MessageCircle className="h-3.5 w-3.5" /> WhatsApp 24/7</span>
              <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> Seg–Sáb • 08h–20h</span>
              <span className="inline-flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> geral@okomais.ao</span>
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" /> Compra 100% segura</span>
              <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> Entrega ao domicílio</span>
              <span className="inline-flex items-center gap-1.5"><CreditCard className="h-3.5 w-3.5" /> Multicaixa • Transferência</span>
            </div>
          ))}
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl grid-cols-3 items-center gap-3 px-4 py-3">
        <div className="flex items-center gap-1 justify-self-start">
          {isAdmin && (
            <Link to="/admin" className="hidden items-center gap-1 rounded-full bg-[var(--brand-green)] px-3 py-1.5 text-xs font-bold text-primary-foreground shadow-[var(--shadow-soft)] md:inline-flex" aria-label="Painel Admin">
              <Shield className="h-3.5 w-3.5" /> Admin
            </Link>
          )}
          {mounted && user ? (
            <button onClick={() => signOut()} className="hidden h-10 items-center gap-1 rounded-full px-3 text-xs font-semibold hover:bg-muted md:inline-flex" title={user.email ?? "Conta"}>
              <LogOut className="h-4 w-4" /> Sair
            </button>
          ) : mounted ? (
            <Link to="/auth" className="hidden h-10 items-center gap-1 rounded-full px-3 text-xs font-semibold hover:bg-muted md:inline-flex" aria-label="Entrar">
              <User className="h-4 w-4" /> Entrar
            </Link>
          ) : null}
          <button onClick={() => setOpen((o) => !o)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-muted" aria-label="Menu">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        <Link to="/" className="justify-self-center text-center leading-none">
          <span className="block text-2xl font-black md:text-5xl">OKOmais</span>
          <span className="mt-1 block text-[9px] font-extrabold uppercase tracking-[0.28em] text-[var(--brand-blue)] md:text-[10px]">Angola</span>
        </Link>
        <div className="flex items-center gap-1 justify-self-end">
          <Link to="/favoritos" className="relative hidden h-11 w-11 place-items-center rounded-full hover:bg-muted sm:grid" aria-label="Favoritos">
            <Heart className="h-5 w-5" />
            {mounted && wishlist.length > 0 && <Badge>{wishlist.length}</Badge>}
          </Link>
          <Link
            to="/carrinho"
            className="relative grid h-12 w-12 place-items-center rounded-full bg-[var(--brand-blue)] text-primary-foreground shadow-[var(--shadow-soft)] hover:opacity-90"
            aria-label="Carrinho"
          >
            <ShoppingCart className="h-6 w-6" />
            {mounted && cartCount > 0 && <Badge>{cartCount}</Badge>}
          </Link>
        </div>
      </div>

      <nav className="hidden border-t border-border md:block">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-end gap-1 px-4">
          {staticNav.map((n) => {
            const active = pathname === n.to;
            return (
              <Link key={n.to} to={n.to} className={`px-3 py-3 text-sm font-medium transition-colors hover:text-[var(--brand-blue)] ${active ? "text-[var(--brand-blue)]" : "text-foreground"}`}>
                {n.label}
              </Link>
            );
          })}
          <span className="mx-2 h-4 w-px bg-border" />
          {categories.map((c) => (
            <Link key={c.slug} to="/loja" search={{ cat: c.slug } as never} className="rounded-full px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted hover:text-[var(--brand-blue)]">
              {c.name}
            </Link>
          ))}
        </div>
      </nav>

      <div className="bg-background">
        <form onSubmit={submit} className="mx-auto max-w-7xl px-4 pb-3">
          <div className="flex overflow-hidden rounded-sm">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
               placeholder="O que procura hoje?"
              className="h-12 w-full bg-muted px-4 text-base outline-none placeholder:text-muted-foreground"
            />
            <button type="submit" aria-label="Procurar" className="grid w-16 shrink-0 place-items-center bg-[var(--brand-blue)] text-primary-foreground">
              <Search className="h-5 w-5" />
            </button>
          </div>
        </form>
      </div>


      <div className="border-t border-border bg-muted/30">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-2 text-xs">
          <span className="inline-flex items-center gap-1 font-semibold text-muted-foreground">
            <SlidersHorizontal className="h-3.5 w-3.5" /> Filtros:
          </span>
          <select
            value={cat}
            onChange={(e) => { setCat(e.target.value); navigate({ to: "/loja", search: { q, cat: e.target.value || undefined, sort } as never }); }}
            className="h-8 rounded-full border border-border bg-background px-3 text-xs outline-none"
          >
            <option value="">Todas as categorias</option>
            {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
          <select
            value={sort}
            onChange={(e) => { setSort(e.target.value); navigate({ to: "/loja", search: { q, cat: cat || undefined, sort: e.target.value } as never }); }}
            className="h-8 rounded-full border border-border bg-background px-3 text-xs outline-none"
          >
            <option value="relevance">Organizar por: Relevância</option>
            <option value="price-asc">Preço: menor → maior</option>
            <option value="price-desc">Preço: maior → menor</option>
            <option value="newest">Mais recentes</option>
            <option value="name">Nome A–Z</option>
          </select>
        </div>
      </div>

      {open && (
        <div className="border-t border-border bg-background md:hidden">
          <div className="flex flex-col p-2">
            {staticNav.map((n) => (
              <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted">
                {n.label}
              </Link>
            ))}
            <div className="mt-2 border-t border-border pt-2 px-3 text-xs font-bold uppercase text-muted-foreground">Categorias</div>
            {categories.map((c) => (
              <Link key={c.slug} to="/loja" search={{ cat: c.slug } as never} onClick={() => setOpen(false)} className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted">
                {c.name}
              </Link>
            ))}
            {isAdmin && (
              <Link to="/admin" onClick={() => setOpen(false)} className="mt-2 rounded-md bg-[var(--brand-green)] px-3 py-2 text-sm font-bold text-primary-foreground">
                Painel Admin
              </Link>
            )}
            {mounted && user ? (
              <button onClick={() => { signOut(); setOpen(false); }} className="mt-1 rounded-md px-3 py-2 text-left text-sm font-medium hover:bg-muted">Sair</button>
            ) : mounted ? (
              <Link to="/auth" onClick={() => setOpen(false)} className="mt-1 rounded-md px-3 py-2 text-sm font-medium hover:bg-muted">Entrar</Link>
            ) : null}
          </div>
        </div>
      )}
    </header>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-[var(--brand-green)] px-1 text-[10px] font-bold text-primary-foreground">
      {children}
    </span>
  );
}