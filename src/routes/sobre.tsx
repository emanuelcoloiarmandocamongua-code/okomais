import { createFileRoute } from "@tanstack/react-router";
import { BadgeCheck, MessageCircle, ShieldCheck, Truck } from "lucide-react";
import { Layout } from "@/components/Layout";

export const Route = createFileRoute("/sobre")({
  head: () => ({ meta: [{"title": "Sobre nós — OKOmais Angola"}, {"name": "description", "content": "Conheça a loja OKOmais Angola e o nosso atendimento em Luanda."}, {"property": "og:title", "content": "Sobre nós — OKOmais Angola"}, {"property": "og:description", "content": "Conheça a loja OKOmais Angola e o nosso atendimento em Luanda."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: About,
});

function About() {
  return (
    <Layout>
      <div className="mx-auto max-w-4xl px-4 py-12">
        <h1 className="text-4xl font-black">Sobre a OKOmais Angola</h1>
        <p className="mt-4 text-muted-foreground">
          A <strong>OKOmais Angola</strong> é uma loja online angolana criada para tornar a sua compra fácil, rápida e segura.
          Reunimos numa só plataforma os produtos que precisa no dia a dia — eletrónica, moda, casa, beleza e muito mais —
          com entrega ao domicílio em Luanda e suporte directo pelo WhatsApp.
        </p>
        <p className="mt-3 text-muted-foreground">
          O nosso compromisso é simples: qualidade, preço justo e atendimento próximo. Encomendas pelo número
          <strong> +244 955 422 203</strong>.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <Card icon={<Truck className="h-5 w-5" />} title="Entrega rápida" text="Levamos a sua encomenda ao domicílio em toda Luanda." />
          <Card icon={<ShieldCheck className="h-5 w-5" />} title="Compra segura" text="Pagamento protegido e dados confidenciais." />
          <Card icon={<MessageCircle className="h-5 w-5" />} title="Suporte WhatsApp" text="Atendimento personalizado a qualquer momento." />
          <Card icon={<BadgeCheck className="h-5 w-5" />} title="Garantia" text="Garantia de satisfação em todos os produtos." />
        </div>
      </div>
    </Layout>
  );
}

function Card({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--brand-blue)]/10 text-[var(--brand-blue)]">{icon}</div>
      <h3 className="mt-3 font-bold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{text}</p>
    </div>
  );
}