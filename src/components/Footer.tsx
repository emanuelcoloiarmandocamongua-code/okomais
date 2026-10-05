import { Link } from "@tanstack/react-router";
import { MapPin, Phone, Mail, ShieldCheck, Truck, MessageCircle, BadgeCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-16 bg-[var(--brand-blue)] text-primary-foreground">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="mb-3 leading-none"><div className="text-3xl font-black">OKOmais</div><div className="mt-1 text-xs font-bold uppercase tracking-[0.28em] opacity-80">Angola</div></div>
          <p className="text-sm opacity-90">Tudo o que precisa num só lugar. Compra fácil, rápida e segura em Angola.</p>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-bold uppercase tracking-wide">Comprar</h4>
          <ul className="space-y-2 text-sm opacity-90">
            <li><Link to="/loja" className="hover:underline">Todos os produtos</Link></li>
            <li><Link to="/categorias" className="hover:underline">Categorias</Link></li>
            <li><Link to="/favoritos" className="hover:underline">Favoritos</Link></li>
            <li><Link to="/rastreamento" className="hover:underline">Rastrear pedido</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-bold uppercase tracking-wide">Empresa</h4>
          <ul className="space-y-2 text-sm opacity-90">
            <li><Link to="/sobre" className="hover:underline">Sobre nós</Link></li>
            <li><Link to="/contactos" className="hover:underline">Contactos</Link></li>
            <li><Link to="/privacidade" className="hover:underline">Política de Privacidade</Link></li>
            <li><Link to="/termos" className="hover:underline">Termos e Condições</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-xl font-black">Contacte-nos</h4>
          <p className="mb-3 text-sm opacity-90">Estamos aqui para ajudar de segunda a sábado, das 8h00 às 20h00.</p>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2"><Phone className="h-4 w-4" /> +244 955 422 203</li>
            <li className="flex items-center gap-2"><Mail className="h-4 w-4" /> geral@okomais.ao</li>
            <li className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4" /> Luanda, Angola</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/20">
        <div className="mx-auto grid max-w-7xl gap-4 px-4 py-6 text-sm sm:grid-cols-2 md:grid-cols-4">
          <Trust icon={<Truck className="h-4 w-4" />} label="Entrega rápida em Luanda" />
          <Trust icon={<ShieldCheck className="h-4 w-4" />} label="Pagamento seguro" />
          <Trust icon={<MessageCircle className="h-4 w-4" />} label="Suporte via WhatsApp" />
          <Trust icon={<BadgeCheck className="h-4 w-4" />} label="Garantia de satisfação" />
        </div>
      </div>
      <div className="border-t border-white/20 py-4 text-center text-xs opacity-80">
        © {new Date().getFullYear()} OKOmais Angola. Todos os direitos reservados.
      </div>
    </footer>
  );
}

function Trust({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="grid h-8 w-8 place-items-center rounded-full bg-white/15">{icon}</span>
      <span>{label}</span>
    </div>
  );
}
