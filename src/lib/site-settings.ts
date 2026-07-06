import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const SIGNED_URL_TTL = 60 * 60 * 24 * 365 * 10; // 10 years

export type SettingKey = "hero_banner" | "admin_pin";

export async function getSetting<T = unknown>(key: SettingKey): Promise<T | null> {
  const { data, error } = await supabase.from("site_settings").select("value").eq("key", key).maybeSingle();
  if (error) throw error;
  return (data?.value as T) ?? null;
}

export async function setSetting(key: SettingKey, value: unknown) {
  const { error } = await supabase.from("site_settings").upsert({ key, value: value as never, updated_at: new Date().toISOString() });
  if (error) throw error;
}

export function useSetting<T = unknown>(key: SettingKey) {
  return useQuery({
    queryKey: ["site_setting", key],
    queryFn: () => getSetting<T>(key),
  });
}

/** Upload a file to the site-images bucket and return a long-lived signed URL. */
export async function uploadImage(file: File, folder = "gallery"): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("site-images").upload(path, file, {
    contentType: file.type || "image/jpeg",
    upsert: false,
  });
  if (error) throw error;
  const { data, error: signErr } = await supabase.storage.from("site-images").createSignedUrl(path, SIGNED_URL_TTL);
  if (signErr || !data) throw signErr ?? new Error("Falha a assinar URL");
  return data.signedUrl;
}

/** Hash a PIN string using WebCrypto SHA-256. */
export async function hashPin(pin: string): Promise<string> {
  const bytes = new TextEncoder().encode(pin);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}