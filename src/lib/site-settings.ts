import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const SIGNED_URL_TTL = 60 * 60 * 24 * 365 * 10; // 10 years

export type SettingKey = "hero_banner";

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

/** Server-verified admin PIN helpers. All PIN comparison happens in the database. */
export async function adminPinExists(): Promise<boolean> {
  const { data, error } = await supabase.rpc("admin_pin_exists" as never);
  if (error) throw error;
  return Boolean(data);
}

export async function verifyAdminPin(pin: string): Promise<boolean> {
  const { data, error } = await supabase.rpc("verify_admin_pin" as never, { _pin: pin } as never);
  if (error) throw error;
  return Boolean(data);
}

export async function setAdminPinRpc(currentPin: string | null, newPin: string): Promise<void> {
  const { error } = await supabase.rpc("set_admin_pin" as never, { _current_pin: currentPin, _new_pin: newPin } as never);
  if (error) throw error;
}

export async function clearAdminPinRpc(currentPin: string): Promise<void> {
  const { error } = await supabase.rpc("clear_admin_pin" as never, { _current_pin: currentPin } as never);
  if (error) throw error;
}