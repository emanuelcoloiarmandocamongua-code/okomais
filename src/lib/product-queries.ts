import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Product } from "@/data/products";

export type DbCategory = {
  id: string;
  slug: string;
  name: string;
  icon: string | null;
  sort_order: number;
};

type DbProduct = {
  id: string;
  name: string;
  slug: string | null;
  category_slug: string | null;
  price: number | string;
  old_price: number | string | null;
  description: string | null;
  image: string | null;
  images: unknown;
  video: string | null;
  stock: number;
  low_stock_threshold: number;
  rating: number | string;
  reviews: number;
  featured: boolean;
  active: boolean;
};

export function mapProduct(p: DbProduct): Product {
  const imgs = Array.isArray(p.images) ? (p.images as string[]) : [];
  return {
    id: p.id,
    name: p.name,
    price: Number(p.price),
    oldPrice: p.old_price != null ? Number(p.old_price) : undefined,
    category: p.category_slug ?? "diversos",
    image: p.image || imgs[0] || "https://placehold.co/600x600?text=OKO%2B",
    images: imgs.length > 0 ? imgs : p.image ? [p.image] : [],
    video: p.video ?? undefined,
    description: p.description ?? "",
    rating: Number(p.rating) || 0,
    reviews: p.reviews || 0,
    stock: p.stock || 0,
    lowStockThreshold: p.low_stock_threshold ?? 3,
    featured: p.featured,
  };
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .order("sort_order");
      if (error) throw error;
      return (data ?? []) as DbCategory[];
    },
  });
}

export function useProducts(opts?: { featured?: boolean; category?: string }) {
  return useQuery({
    queryKey: ["products", opts],
    queryFn: async () => {
      let q = supabase.from("products").select("*").eq("active", true);
      if (opts?.featured) q = q.eq("featured", true);
      if (opts?.category) q = q.eq("category_slug", opts.category);
      const { data, error } = await q.order("created_at", { ascending: false });
      if (error) throw error;
      return (data as DbProduct[]).map(mapProduct);
    },
  });
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: ["product", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      return data ? mapProduct(data as DbProduct) : null;
    },
    enabled: !!id,
  });
}