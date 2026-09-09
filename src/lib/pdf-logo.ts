import logoUrl from "@/assets/oko-logo.png";

let cached: string | null = null;

/** Carrega o logótipo da loja como data URL para embutir nos PDFs. */
export async function loadLogoDataUrl(): Promise<string | null> {
  if (cached) return cached;
  try {
    const res = await fetch(logoUrl);
    const blob = await res.blob();
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
    cached = dataUrl;
    return dataUrl;
  } catch {
    return null;
  }
}

export { logoUrl };
