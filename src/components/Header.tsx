import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Heart, Menu, Search, ShoppingCart, User, Shield, LogOut, X } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/auth";

const nav = [
  { to: "/", label: "Início" },
  { to: "/loja", label: "Loja" },
  { to: "/categorias", label: "Categorias" },
  { to: "/sobre", label: "Sobre" },
  { to: "/contactos", label: "Contactos" },
  { to: "/rastreamento", label: "Rastrear" },
];

export function Header() {
  const { cart, wishlist, mounted } = useStore();
  const { user, isAdmin, signOut } = useAuth();
  const cartCount = cart.reduce((s, x) => s + x.qty, 0);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ to: "/loja", search: { q } as never });
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="bg-[var(--brand-blue)] text-primary-foreground text-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5">
          <span className="truncate">🚚 Frete disponível • Entrega ao domicílio em Luanda</span>
          <span className="hidden sm:inline">📞 +244 955 422 203</span>
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-3 md:gap-6">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[var(--gradient-hero)] text-lg font-black text-primary-foreground shadow-[var(--shadow-soft)] md:h-12 md:w-12">O</span>
          <span className="text-2xl font-black tracking-tight md:text-3xl">OKO<span className="text-[var(--brand-green)]">+</span></span>
        </Link>
        <form onSubmit={submit} className="hidden flex-1 md:block">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Pesquisar produtos..."
              className="h-10 w-full rounded-full border border-border bg-muted/40 pl-10 pr-4 text-sm outline-none focus:border-[var(--brand-blue)] focus:bg-background"
            />
          </div>
        </form>
        <div className="flex items-center gap-1">
          {isAdmin && (
            <Link
              to="/admin"
              className="hidden items-center gap-1 rounded-full bg-[var(--brand-green)] px-3 py-1.5 text-xs font-bold text-primary-foreground shadow-[var(--shadow-soft)] md:inline-flex"
              aria-label="Painel Admin"
            >
              <Shield className="h-3.5 w-3.5" /> Admin
            </Link>
          )}
          {mounted && user ? (
            <button
              onClick={() => signOut()}
              className="hidden h-10 items-center gap-1 rounded-full px-3 text-xs font-semibold hover:bg-muted md:inline-flex"
              title={user.email ?? "Conta"}
            >
              <LogOut className="h-4 w-4" /> Sair
            </button>
          ) : mounted ? (
            <Link
              to="/auth"
              className="hidden h-10 items-center gap-1 rounded-full px-3 text-xs font-semibold hover:bg-muted md:inline-flex"
              aria-label="Entrar"
            >
              <User className="h-4 w-4" /> Entrar
            </Link>
          ) : null}
          <Link to="/favoritos" className="relative grid h-11 w-11 place-items-center rounded-full hover:bg-muted" aria-label="Favoritos">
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
          <button onClick={() => setOpen((o) => !o)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-muted md:hidden" aria-label="Menu">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      <nav className="hidden border-t border-border md:block">
        <div className="mx-auto flex max-w-7xl items-center gap-1 px-4">
          {nav.map((n) => {
            const active = pathname === n.to;
            return (
              <Link
                key={n.to}
                to={n.to}
                className={`relative px-4 py-3 text-sm font-medium transition-colors hover:text-[var(--brand-blue)] ${
                  active ? "text-[var(--brand-blue)]" : "text-foreground"
                }`}
              >
                {n.label}
                {active && <span className="absolute inset-x-2 -bottom-px h-0.5 bg-[var(--brand-blue)]" />}
              </Link>
            );
          })}
        </div>
      </nav>
      {open && (
        <div className="border-t border-border bg-background md:hidden">
          <form onSubmit={submit} className="border-b border-border p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Pesquisar produtos..."
                className="h-10 w-full rounded-full border border-border bg-muted/40 pl-10 pr-4 text-sm outline-none focus:border-[var(--brand-blue)] focus:bg-background"
              />
            </div>
          </form>
          <div className="flex flex-col p-2">
            {nav.map((n) => (
              <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted">
                {n.label}
              </Link>
            ))}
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