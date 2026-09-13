import { Check, Copy, Facebook, Link2, Megaphone, MessageCircle, Send, Share2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Product } from "@/data/products";
import { formatKz } from "@/lib/store";

export function productUrl(id: string) {
  const origin = typeof window !== "undefined" ? window.location.origin : "https://okomais.lovable.app";
  return `${origin}/produto/${id}`;
}

export function adText(p: Product) {
  return (
    `🔥 ${p.name}\n` +
    `Apenas ${formatKz(p.price)}${p.oldPrice ? ` (antes ${formatKz(p.oldPrice)})` : ""}\n\n` +
    `✅ Entrega ao domicílio em Luanda\n✅ Pagamento seguro\n✅ Garantia de satisfação\n\n` +
    `Encomendas pelo WhatsApp: +244 935 001 937\n` +
    `Ver produto: ${productUrl(p.id)}\n\n#OKOmais #Angola #Luanda #Compras`
  );
}

export function ShareProduct({ product, compact }: { product: Product; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState("");
  const url = productUrl(product.id);
  const short = `${product.name} — ${formatKz(product.price)} na OKOmais Angola`;

  const nativeShare = async () => {
    const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
    if (nav.share) {
      try {
        await nav.share({ title: product.name, text: short, url });
        return;
      } catch {
        /* cancelado */
      }
    }
    setOpen(true);
  };

  const copy = async (text: string, tag: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(tag);
      toast.success(tag === "link" ? "Ligação copiada" : "Texto do anúncio copiado");
      setTimeout(() => setCopied(""), 2000);
    } catch {
      toast.error("Não foi possível copiar");
    }
  };

  const links = [
    { label: "WhatsApp", icon: MessageCircle, href: `https://wa.me/?text=${encodeURIComponent(`${short}\n${url}`)}` },
    { label: "Facebook", icon: Facebook, href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
    { label: "Telegram", icon: Send, href: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(short)}` },
    { label: "X", icon: X, href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(short)}&url=${encodeURIComponent(url)}` },
  ];

  return (
    <>
      {compact ? (
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); void nativeShare(); }}
          aria-label="Partilhar produto"
          className="grid h-9 w-9 place-items-center rounded-full bg-background/90 shadow-sm hover:bg-background"
        >
          <Share2 className="h-4 w-4 text-foreground" />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-3 text-sm font-bold hover:bg-muted"
        >
          <Share2 className="h-4 w-4" /> Partilhar / Anúncio
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-50 grid place-items-end bg-black/50 p-0 sm:place-items-center sm:p-4" onClick={() => setOpen(false)}>
          <div
            className="max-h-[90vh] w-full overflow-y-auto rounded-t-3xl bg-card p-5 shadow-xl sm:max-w-lg sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black">Partilhar produto</h3>
              <button onClick={() => setOpen(false)} aria-label="Fechar" className="grid h-9 w-9 place-items-center rounded-full hover:bg-muted">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">{product.name}</p>

            <div className="mt-4 grid grid-cols-4 gap-2">
              {links.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-1 rounded-2xl border border-border p-3 text-xs font-semibold hover:bg-muted"
                >
                  <l.icon className="h-5 w-5 text-[var(--brand-blue)]" />
                  {l.label}
                </a>
              ))}
            </div>

            <button
              onClick={() => copy(url, "link")}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-border py-3 text-sm font-bold hover:bg-muted"
            >
              {copied === "link" ? <Check className="h-4 w-4 text-[var(--brand-green)]" /> : <Link2 className="h-4 w-4" />} Copiar ligação
            </button>

            <div className="mt-5 rounded-2xl border border-border bg-muted/40 p-4">
              <h4 className="flex items-center gap-2 text-sm font-black">
                <Megaphone className="h-4 w-4 text-[var(--brand-green)]" /> Criar anúncio
              </h4>
              <p className="mt-1 text-xs text-muted-foreground">Texto pronto para publicar no Facebook, Instagram ou estados do WhatsApp.</p>
              <pre className="mt-3 max-h-44 overflow-y-auto whitespace-pre-wrap rounded-xl bg-background p-3 text-xs leading-relaxed">{adText(product)}</pre>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  onClick={() => copy(adText(product), "ad")}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--brand-blue)] px-4 py-2 text-xs font-bold text-primary-foreground"
                >
                  {copied === "ad" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} Copiar anúncio
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(adText(product))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--brand-green)] px-4 py-2 text-xs font-bold text-primary-foreground"
                >
                  <MessageCircle className="h-4 w-4" /> Publicar no WhatsApp
                </a>
                <a
                  href={product.image}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs font-bold hover:bg-background"
                >
                  Descarregar imagem
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
