import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Circle, Package, Truck } from "lucide-react";
import { useState } from "react";
import { Layout } from "@/components/Layout";
import { whatsappLink } from "@/components/WhatsAppButton";

type Search = { id?: string };

export const Route = createFileRoute("/rastreamento")({
  validateSearch: (s: Record<string, unknown>): Search => ({ id: typeof s.id === "string" ? s.id : undefined }),
  head: () => ({ meta: [{"title": "Rastrear encomenda — OKOmais Angola"}, {"name": "description", "content": "Acompanhe a sua encomenda na OKOmais Angola."}, {"property": "og:title", "content": "Rastrear encomenda — OKOmais Angola"}, {"property": "og:description", "content": "Acompanhe a sua encomenda na OKOmais Angola."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: Track,
});

const steps = [
  { label: "Encomenda recebida", icon: CheckCircle2 },
  { label: "Em preparação", icon: Package },
  { label: "Em entrega", icon: Truck },
  { label: "Entregue", icon: CheckCircle2 },
];

function Track() {
  const { id } = Route.useSearch();
  const [code, setCode] = useState(id ?? "");
  const [active, setActive] = useState(id ?? "");
  const current = active ? (hash(active) % steps.length) : -1;

  return (
    <Layout>
      <div className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-3xl font-black">Rastrear encomenda</h1>
        <p className="mt-1 text-sm text-muted-foreground">Introduza o seu número de encomenda (ex: OKO123456).</p>

        <form onSubmit={(e) => { e.preventDefault(); setActive(code.trim().toUpperCase()); }} className="mt-5 flex gap-2">
          <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="OKO123456" className="h-11 flex-1 rounded-full border border-border bg-background px-4 text-sm outline-none focus:border-[var(--brand-blue)]" />
          <button className="rounded-full bg-[var(--brand-blue)] px-5 text-sm font-bold text-primary-foreground">Rastrear</button>
        </form>

        {active && (
          <div className="mt-8 rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-muted-foreground">Encomenda</div>
                <div className="text-xl font-black">{active}</div>
              </div>
              <span className="rounded-full bg-[var(--brand-green)]/15 px-3 py-1 text-xs font-bold text-[var(--brand-green)]">Activa</span>
            </div>
            <ol className="mt-6 space-y-4">
              {steps.map((s, i) => {
                const done = i <= current;
                const Icon = done ? s.icon : Circle;
                return (
                  <li key={s.label} className="flex items-center gap-3">
                    <span className={`grid h-9 w-9 place-items-center rounded-full ${done ? "bg-[var(--brand-green)] text-white" : "bg-muted text-muted-foreground"}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className={`text-sm ${done ? "font-bold" : "text-muted-foreground"}`}>{s.label}</span>
                  </li>
                );
              })}
            </ol>
            <a href={whatsappLink(`Olá OKOmais Angola, gostaria de saber o estado da encomenda ${active}.`)} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center rounded-full bg-[var(--whatsapp)] px-5 py-2.5 text-sm font-bold text-white">
              Falar com o suporte
            </a>
          </div>
        )}
      </div>
    </Layout>
  );
}

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}