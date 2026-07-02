import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Product } from "../data/products";

export type CartItem = { product: Product; qty: number };

export type ProductOverride = Partial<
  Pick<Product, "name" | "description" | "price" | "oldPrice" | "image" | "images" | "video">
>;

type Store = {
  cart: CartItem[];
  wishlist: string[];
  coupon: string | null;
  overrides: Record<string, ProductOverride>;
  mounted: boolean;
  addToCart: (p: Product, qty?: number) => void;
  removeFromCart: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clearCart: () => void;
  toggleWish: (id: string) => void;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
  setOverride: (id: string, patch: ProductOverride) => void;
  resetOverride: (id: string) => void;
};

const Ctx = createContext<Store | null>(null);

const COUPONS: Record<string, number> = { OKO10: 0.1, OKO20: 0.2, BEMVINDO: 0.15 };

function load<T>(k: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const v = window.localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(() => load("oko_cart", []));
  const [wishlist, setWishlist] = useState<string[]>(() => load("oko_wish", []));
  const [coupon, setCoupon] = useState<string | null>(() => load("oko_coupon", null));
  const [overrides, setOverrides] = useState<Record<string, ProductOverride>>(() =>
    load("oko_overrides", {} as Record<string, ProductOverride>),
  );
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  useEffect(() => { localStorage.setItem("oko_cart", JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem("oko_wish", JSON.stringify(wishlist)); }, [wishlist]);
  useEffect(() => { localStorage.setItem("oko_coupon", JSON.stringify(coupon)); }, [coupon]);
  useEffect(() => { localStorage.setItem("oko_overrides", JSON.stringify(overrides)); }, [overrides]);

  const value: Store = {
    cart,
    wishlist,
    coupon,
    overrides,
    mounted,
    addToCart: (p, qty = 1) =>
      setCart((c) => {
        const i = c.findIndex((x) => x.product.id === p.id);
        if (i >= 0) {
          const next = [...c];
          next[i] = { ...next[i], qty: next[i].qty + qty };
          return next;
        }
        return [...c, { product: p, qty }];
      }),
    removeFromCart: (id) => setCart((c) => c.filter((x) => x.product.id !== id)),
    setQty: (id, qty) =>
      setCart((c) => c.map((x) => (x.product.id === id ? { ...x, qty: Math.max(1, qty) } : x))),
    clearCart: () => setCart([]),
    toggleWish: (id) =>
      setWishlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id])),
    applyCoupon: (code) => {
      const c = code.trim().toUpperCase();
      if (COUPONS[c] != null) {
        setCoupon(c);
        return true;
      }
      return false;
    },
    removeCoupon: () => setCoupon(null),
    setOverride: (id, patch) =>
      setOverrides((o) => ({ ...o, [id]: { ...(o[id] ?? {}), ...patch } })),
    resetOverride: (id) =>
      setOverrides((o) => {
        const next = { ...o };
        delete next[id];
        return next;
      }),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function applyOverride(p: Product, ov?: ProductOverride): Product {
  if (!ov) return p;
  return { ...p, ...ov, images: ov.images ?? p.images, video: ov.video ?? p.video };
}

export function useEffectiveProduct(p: Product): Product {
  const { overrides, mounted } = useStore();
  if (!mounted) return p;
  return applyOverride(p, overrides[p.id]);
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used inside StoreProvider");
  return v;
}

export function getCouponDiscount(code: string | null): number {
  if (!code) return 0;
  return COUPONS[code] ?? 0;
}

export function formatKz(n: number): string {
  const rounded = Math.round(n);
  const s = String(Math.abs(rounded)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${rounded < 0 ? "-" : ""}${s} Kz`;
}

export function calcShipping(subtotal: number, zone: "luanda" | "fora" = "luanda"): number {
  if (subtotal >= 50000) return 0;
  return zone === "luanda" ? 2500 : 6000;
}