import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/Layout";

export const Route = createFileRoute("/termos")({
  head: () => ({ meta: [{"title": "Termos e Condições — OKOmais Angola"}, {"name": "description", "content": "Consulte as condições de compra e entrega da OKOmais Angola."}, {"property": "og:title", "content": "Termos e Condições — OKOmais Angola"}, {"property": "og:description", "content": "Consulte as condições de compra e entrega da OKOmais Angola."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: Terms,
});

function Terms() {
  return (
    <Layout>
      <article className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-3xl font-black">Termos e Condições</h1>
        <p className="mt-4 text-sm text-muted-foreground">Ao utilizar a OKOmais Angola aceita os termos descritos abaixo.</p>
        <Section title="1. Encomendas">Todas as encomendas estão sujeitas a confirmação e disponibilidade de stock. O cliente receberá confirmação pelo WhatsApp.</Section>
        <Section title="2. Preços e pagamento">Os preços são apresentados em Kwanzas (AOA) e podem ser alterados sem aviso prévio. Aceitamos transferência bancária, Multicaixa Express e pagamento em dinheiro na entrega (Luanda).</Section>
        <Section title="3. Entrega">As entregas em Luanda são efectuadas em 24-72h úteis. Para outras províncias o prazo é combinado caso a caso.</Section>
        <Section title="4. Devoluções">O cliente tem 7 dias para solicitar troca ou devolução, desde que o produto esteja em perfeito estado e na embalagem original.</Section>
        <Section title="5. Garantia">Todos os produtos têm garantia de satisfação. Em caso de defeito de fabrico aplicam-se as garantias do fabricante.</Section>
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