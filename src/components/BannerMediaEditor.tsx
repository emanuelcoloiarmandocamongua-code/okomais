import { useState } from "react";
import type { ChangeEvent } from "react";
import { Film, Image as ImageIcon, RotateCcw, Upload } from "lucide-react";
import { toast } from "sonner";
import { setSetting, normalizeBannerSetting, uploadBannerMedia, useSetting, type SettingKey } from "@/lib/site-settings";

export function BannerMediaEditor({
  settingKey,
  title,
  description,
}: {
  settingKey: SettingKey;
  title: string;
  description: string;
}) {
  const { data, refetch } = useSetting<unknown>(settingKey);
  const [saving, setSaving] = useState(false);
  const banner = normalizeBannerSetting(data);
  const inputId = `banner-file-${settingKey}`;

  async function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    setSaving(true);
    try {
      const uploaded = await uploadBannerMedia(file);
      await setSetting(settingKey, uploaded);
      await refetch();
      toast.success("Banner actualizado");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível actualizar o banner.");
    } finally {
      setSaving(false);
      input.value = "";
    }
  }

  async function resetBanner() {
    setSaving(true);
    try {
      await setSetting(settingKey, null);
      await refetch();
      toast.success("Banner padrão reposto");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível repor o banner.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
      <div>
        <h3 className="text-lg font-bold">{title}</h3>
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      </div>

      <div className="relative aspect-[16/7] min-h-36 overflow-hidden rounded-xl border border-border bg-muted">
        {banner?.mediaType === "video" ? (
          <video src={banner.url} controls playsInline preload="none" className="h-full w-full object-cover" aria-label={`${title} — pré-visualização do vídeo`} />
        ) : banner ? (
          <img src={banner.url} alt={`${title} actual`} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
            {settingKey === "hero_banner" ? <ImageIcon className="size-6" /> : <Film className="size-6" />}
            <span>{settingKey === "hero_banner" ? "A loja usa o banner inicial padrão." : "Adicione uma campanha para preencher este espaço."}</span>
          </div>
        )}
        {banner && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-background/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-foreground shadow-sm">
            {banner.mediaType === "video" ? <Film className="size-3" /> : <ImageIcon className="size-3" />}
            {banner.mediaType === "video" ? "Vídeo" : "Imagem"}
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <label
          htmlFor={inputId}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 ${saving ? "pointer-events-none opacity-50" : ""}`}
        >
          <Upload className="size-4" />
          {saving ? "A guardar…" : banner ? "Substituir conteúdo" : "Adicionar conteúdo"}
        </label>
        <input
          id={inputId}
          type="file"
          accept="image/*,video/mp4,video/webm"
          className="sr-only"
          onChange={onFileChange}
          disabled={saving}
        />
        {banner && (
          <button
            type="button"
            onClick={resetBanner}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2 text-sm font-semibold hover:bg-muted disabled:opacity-50"
          >
            <RotateCcw className="size-4" /> Repor padrão
          </button>
        )}
      </div>
      <p className="text-[11px] text-muted-foreground">Imagens ou vídeos curtos MP4/WebM, até 50 MB.</p>
    </section>
  );
}