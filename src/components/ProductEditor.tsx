import { useState } from "react";
import { Plus, RotateCcw, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/data/products";
import { useStore } from "@/lib/store";

export function ProductEditor({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const { setOverride, resetOverride } = useStore();
  const [name, setName] = useState(product.name);
  const [description, setDescription] = useState(product.description);
  const [price, setPrice] = useState<number>(product.price);
  const [oldPrice, setOldPrice] = useState<number>(product.oldPrice ?? 0);
  const [image, setImage] = useState(product.image);
  const [images, setImages] = useState<string[]>(product.images ?? []);
  const [video, setVideo] = useState(product.video ?? "");
  const [newImg, setNewImg] = useState("");

  const readFile = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.onerror = reject;
      r.readAsDataURL(file);
    });

  const onMainFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setImage(await readFile(f));
  };

  const onExtraFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const dataUrls = await Promise.all(files.map(readFile));
    setImages((prev) => [...prev, ...dataUrls]);
    e.target.value = "";
  };

  const onVideoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setVideo(await readFile(f));
  };

  const save = () => {
    setOverride(product.id, {
      name: name.trim() || product.name,
      description: description.trim() || product.description,
      price: Number.isFinite(price) ? price : product.price,
      oldPrice: oldPrice > 0 ? oldPrice : undefined,
      image,
      images: images.length ? images : undefined,
      video: video || undefined,
    });
    toast.success("Alterações guardadas neste dispositivo.");
    onClose();
  };

  const reset = () => {
    resetOverride(product.id);
    toast.success("Produto restaurado ao original.");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-3" role="dialog">
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-background p-5 shadow-xl">
        <button
          onClick={onClose}
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full hover:bg-muted"
          aria-label="Fechar"
        >
          <X className="h-5 w-5" />
        </button>
        <h2 className="text-xl font-black">Editar produto</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          As alterações ficam guardadas apenas neste dispositivo (navegador).
        </p>

        <div className="mt-4 grid gap-4">
          <Field label="Nome">
            <input value={name} onChange={(e) => setName(e.target.value)} className="input" />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Preço (Kz)">
              <input type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} className="input" />
            </Field>
            <Field label="Preço antigo (Kz, opcional)">
              <input type="number" value={oldPrice} onChange={(e) => setOldPrice(Number(e.target.value))} className="input" />
            </Field>
          </div>

          <Field label="Descrição">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={5}
              className="input min-h-[110px]"
            />
          </Field>

          <Field label="Imagem principal">
            <div className="flex items-center gap-3">
              <img src={image} alt="" className="h-20 w-20 rounded-xl object-cover" />
              <label className="cursor-pointer rounded-full border border-border px-3 py-2 text-xs font-semibold hover:bg-muted">
                Carregar do dispositivo
                <input type="file" accept="image/*" className="hidden" onChange={onMainFile} />
              </label>
            </div>
            <input
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="ou cole um URL de imagem"
              className="input mt-2"
            />
          </Field>

          <Field label="Galeria (fotos adicionais)">
            <div className="grid grid-cols-4 gap-2">
              {images.map((src, i) => (
                <div key={i} className="relative">
                  <img src={src} alt="" className="aspect-square w-full rounded-lg object-cover" />
                  <button
                    type="button"
                    onClick={() => setImages((p) => p.filter((_, x) => x !== i))}
                    className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/70 text-white"
                    aria-label="Remover"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <label className="cursor-pointer rounded-full border border-border px-3 py-2 text-xs font-semibold hover:bg-muted">
                <Plus className="mr-1 inline h-3 w-3" /> Adicionar fotos
                <input type="file" accept="image/*" multiple className="hidden" onChange={onExtraFiles} />
              </label>
              <div className="flex flex-1 gap-2">
                <input
                  value={newImg}
                  onChange={(e) => setNewImg(e.target.value)}
                  placeholder="URL da imagem"
                  className="input flex-1"
                />
                <button
                  type="button"
                  onClick={() => { if (newImg) { setImages((p) => [...p, newImg]); setNewImg(""); } }}
                  className="rounded-full bg-[var(--brand-blue)] px-3 text-xs font-bold text-primary-foreground"
                >
                  Adicionar
                </button>
              </div>
            </div>
          </Field>

          <Field label="Vídeo do produto (opcional)">
            <div className="flex flex-wrap items-center gap-2">
              <label className="cursor-pointer rounded-full border border-border px-3 py-2 text-xs font-semibold hover:bg-muted">
                Carregar vídeo
                <input type="file" accept="video/*" className="hidden" onChange={onVideoFile} />
              </label>
              {video && (
                <button
                  type="button"
                  onClick={() => setVideo("")}
                  className="rounded-full border border-border px-3 py-2 text-xs font-semibold hover:bg-muted"
                >
                  Remover vídeo
                </button>
              )}
            </div>
            <input
              value={video}
              onChange={(e) => setVideo(e.target.value)}
              placeholder="ou cole um URL (mp4, webm)"
              className="input mt-2"
            />
            {video && (
              <video src={video} controls className="mt-2 aspect-video w-full rounded-xl bg-black" />
            )}
          </Field>
        </div>

        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-semibold hover:bg-muted"
          >
            <RotateCcw className="h-4 w-4" /> Restaurar original
          </button>
          <button onClick={onClose} className="rounded-full border border-border px-4 py-2 text-sm font-semibold hover:bg-muted">
            Cancelar
          </button>
          <button
            onClick={save}
            className="rounded-full bg-[var(--brand-green)] px-5 py-2 text-sm font-bold text-primary-foreground shadow-[var(--shadow-soft)] hover:opacity-90"
          >
            Guardar alterações
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}