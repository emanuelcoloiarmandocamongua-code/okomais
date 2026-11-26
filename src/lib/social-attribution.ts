const TRAFFIC_SOURCE_KEY = "oko_traffic_source";
const MAX_SOURCE_LENGTH = 40;

type StorageLike = Pick<Storage, "getItem" | "setItem">;

const SOCIAL_HOSTS: Record<string, string> = {
  "tiktok.com": "tiktok",
  "instagram.com": "instagram",
  "facebook.com": "facebook",
  "fb.com": "facebook",
  "youtube.com": "youtube",
  "youtu.be": "youtube",
  "x.com": "x",
  "twitter.com": "x",
  "threads.net": "threads",
  "pinterest.com": "pinterest",
  "linkedin.com": "linkedin",
  "snapchat.com": "snapchat",
  "whatsapp.com": "whatsapp",
  "wa.me": "whatsapp",
};

function normalizeSource(value: string | null | undefined): string | null {
  if (!value) return null;
  const normalized = value.trim().toLowerCase().replace(/[^a-z0-9._-]/g, "").slice(0, MAX_SOURCE_LENGTH);
  return normalized || null;
}

function sourceFromReferrer(referrer: string): string | null {
  try {
    const host = new URL(referrer).hostname.toLowerCase();
    for (const [domain, source] of Object.entries(SOCIAL_HOSTS)) {
      if (host === domain || host.endsWith(`.${domain}`)) return source;
    }
  } catch {
    return null;
  }
  return null;
}

export function resolveTrafficSource(url: string, referrer = ""): string | null {
  try {
    const parsedUrl = new URL(url, "https://okomais.lovable.app");
    const taggedSource = normalizeSource(parsedUrl.searchParams.get("utm_source") ?? parsedUrl.searchParams.get("source"));
    return taggedSource ?? sourceFromReferrer(referrer);
  } catch {
    return sourceFromReferrer(referrer);
  }
}

function getBrowserStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function getSavedTrafficSource(storage = getBrowserStorage()): string | null {
  if (!storage) return null;
  try {
    return normalizeSource(storage.getItem(TRAFFIC_SOURCE_KEY));
  } catch {
    return null;
  }
}

export function captureTrafficSource(
  url: string,
  referrer = "",
  storage = getBrowserStorage(),
): string | null {
  const detectedSource = resolveTrafficSource(url, referrer);
  if (!storage) return detectedSource;
  if (detectedSource) {
    try {
      storage.setItem(TRAFFIC_SOURCE_KEY, detectedSource);
      return detectedSource;
    } catch {
      return detectedSource;
    }
  }
  return getSavedTrafficSource(storage);
}