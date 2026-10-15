import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/Layout";

export const Route = createFileRoute("/privacidade")({
  head: () => ({ meta: [{"title": "Política de Privacidade — OKOmais Angola"}, {"name": "description", "content": "Saiba como a OKOmais Angola trata os seus dados pessoais."}, {"property": "og:title", "content": "Política de Privacidade — OKOmais Angola"}, {"property": "og:description", "content": "Saiba como a OKOmais Angola trata os seus dados pessoais."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: Privacy,
});

function Privacy() {
  return (
    <Layout>
      <article className="mx-auto max-w-3xl px-4 py-12 prose-sm">
        <h1 className="text-3xl font-black">Política de Privacidade</h1>
        <p className="mt-4 text-sm text-muted-foreground">Última actualização: {new Date().toLocaleDateString("pt-PT")}.</p>
        <Section title="1. Dados que recolhemos">A OKOmais Angola recolhe os dados necessários para processar as suas encomendas: nome, telefone, endereço de entrega e detalhes do pedido.</Section>
        <Section title="2. Como usamos os dados">Utilizamos os seus dados para confirmar e entregar a sua encomenda, prestar suporte ao cliente e melhorar a sua experiência de compra.</Section>
        <Section title="3. Partilha de dados">Não vendemos nem partilhamos os seus dados com terceiros, excepto parceiros de entrega estritamente necessários para a logística.</Section>
        <Section title="4. Os seus direitos">Pode solicitar a actualização ou eliminação dos seus dados a qualquer momento, contactando-nos pelo WhatsApp +244 955 422 203 ou e-mail ola@okoplus.ao.</Section>
        <Section title="5. Segurança">Aplicamos medidas técnicas e organizativas para proteger a sua informação contra acesso não autorizado.</Section>
      </article>
    </Layout>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{children}</p>
    </section>
  );
}