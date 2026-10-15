import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { useState } from "react";
import { Layout } from "@/components/Layout";
import { whatsappLink } from "@/components/WhatsAppButton";

export const Route = createFileRoute("/contactos")({
  head: () => ({ meta: [{"title": "Contactos — OKOmais Angola"}, {"name": "description", "content": "Fale com a OKOmais Angola. Encomendas: +244 955 422 203."}, {"property": "og:title", "content": "Contactos — OKOmais Angola"}, {"property": "og:description", "content": "Fale com a OKOmais Angola. Encomendas: +244 955 422 203."}, {"property": "og:type", "content": "website"}, {"name": "twitter:card", "content": "summary"}] }),
  component: Contact,
});

function Contact() {
  const [f, setF] = useState({ nome: "", email: "", msg: "" });
  const [sent, setSent] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const url = whatsappLink(`Olá OKOmais Angola, sou ${f.nome} (${f.email}). ${f.msg}`);
    window.open(url, "_blank");
    setSent(true);
  };
  return (
    <Layout>
      <div className="mx-auto max-w-5xl px-4 py-12">
        <h1 className="text-4xl font-black">Contactos</h1>
        <p className="mt-2 text-muted-foreground">Estamos à sua disposição. Fale connosco pelo canal que preferir.</p>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="space-y-3">
            <Info icon={<Phone className="h-4 w-4" />} title="Telefone / WhatsApp" value="+244 955 422 203" />
            <Info icon={<Mail className="h-4 w-4" />} title="E-mail" value="ola@okoplus.ao" />
            <Info icon={<MapPin className="h-4 w-4" />} title="Localização" value="Luanda, Angola" />
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[var(--whatsapp)] px-5 py-3 text-sm font-bold text-white">
              <MessageCircle className="h-4 w-4" /> Falar no WhatsApp
            </a>
          </div>
          <form onSubmit={submit} className="space-y-3 rounded-2xl border border-border bg-card p-5">
            <h2 className="text-lg font-bold">Envie a sua mensagem</h2>
            <input required value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} placeholder="Nome" className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-[var(--brand-blue)]" />
            <input required type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="E-mail" className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-[var(--brand-blue)]" />
            <textarea required value={f.msg} onChange={(e) => setF({ ...f, msg: e.target.value })} placeholder="Mensagem" rows={5} className="w-full rounded-lg border border-border bg-background p-3 text-sm outline-none focus:border-[var(--brand-blue)]" />
            <button type="submit" className="w-full rounded-full bg-[var(--brand-blue)] py-3 text-sm font-bold text-primary-foreground">Enviar via WhatsApp</button>
            {sent && <p className="text-center text-xs text-[var(--brand-green)]">Mensagem enviada — abrimos o WhatsApp para si.</p>}
          </form>
        </div>
      </div>
    </Layout>
  );
}

function Info({ icon, title, value }: { icon: React.ReactNode; title: string; value: string }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4">
      <span className="grid h-9 w-9 place-items-center rounded-lg bg-[var(--brand-blue)]/10 text-[var(--brand-blue)]">{icon}</span>
      <div>
        <div className="text-xs font-semibold text-muted-foreground">{title}</div>
        <div className="font-bold">{value}</div>
      </div>
    </div>
  );
}