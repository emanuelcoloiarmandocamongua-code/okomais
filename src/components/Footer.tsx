import { Link } from "@tanstack/react-router";
import { MapPin, Phone, Mail, ShieldCheck, Truck, MessageCircle, BadgeCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-border bg-muted/30">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--gradient-hero)] font-black text-primary-foreground">O</span>
            <span className="text-xl font-black">OKO<span className="text-[var(--brand-green)]">+</span></span>
          </div>
          <p className="text-sm text-muted-foreground">Tudo o que precisa num só lugar. Compra fácil, rápida e segura em Angola.</p>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Loja</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/loja" className="hover:text-foreground">Todos os produtos</Link></li>
            <li><Link to="/categorias" className="hover:text-foreground">Categorias</Link></li>
            <li><Link to="/favoritos" className="hover:text-foreground">Favoritos</Link></li>
            <li><Link to="/rastreamento" className="hover:text-foreground">Rastrear pedido</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Empresa</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/sobre" className="hover:text-foreground">Sobre nós</Link></li>
            <li><Link to="/contactos" className="hover:text-foreground">Contactos</Link></li>
            <li><Link to="/privacidade" className="hover:text-foreground">Política de Privacidade</Link></li>
            <li><Link to="/termos" className="hover:text-foreground">Termos e Condições</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Contacte-nos</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-center gap-2"><Phone className="h-4 w-4" /> +244 935 001 937</li>
            <li className="flex items-center gap-2"><Mail className="h-4 w-4" /> ola@okoplus.ao</li>
            <li className="flex items-center gap-2"><MapPin className="h-4 w-4" /> Luanda, Angola</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto grid max-w-7xl gap-4 px-4 py-6 text-sm text-muted-foreground sm:grid-cols-2 md:grid-cols-4">
          <Trust icon={<Truck className="h-4 w-4" />} label="Entrega rápida em Luanda" />
          <Trust icon={<ShieldCheck className="h-4 w-4" />} label="Pagamento seguro" />
          <Trust icon={<MessageCircle className="h-4 w-4" />} label="Suporte via WhatsApp" />
          <Trust icon={<BadgeCheck className="h-4 w-4" />} label="Garantia de satisfação" />
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} OKO+. Todos os direitos reservados.
      </div>
    </footer>
  );
}

function Trust({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="grid h-8 w-8 place-items-center rounded-full bg-[var(--brand-green)]/15 text-[var(--brand-green)]">{icon}</span>
      <span>{label}</span>
    </div>
  );
}