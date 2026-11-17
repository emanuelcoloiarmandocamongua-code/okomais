import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, ArrowDown, ArrowUp, ClipboardList, Package } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

type ProductStock = {
  id: string;
  name: string;
  stock: number;
  low_stock_threshold: number;
  active: boolean;
};

type Movement = {
  id: string;
  product_name: string;
  quantity_change: number;
  stock_before: number;
  stock_after: number;
  reason: string;
  created_at: string;
};

export function AdminInventory() {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [deltas, setDeltas] = useState<Record<string, string>>({});
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const productsQuery = useQuery({
    queryKey: ["admin-inventory-products"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("id, name, stock, low_stock_threshold, active")
        .order("name");
      if (error) throw error;
      return data as ProductStock[];
    },
  });

  const movementsQuery = useQuery({
    queryKey: ["admin-inventory-movements"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("inventory_movements")
        .select("id, product_name, quantity_change, stock_before, stock_after, reason, created_at")
        .order("created_at", { ascending: false })
        .limit(30);
      if (error) throw error;
      return data as Movement[];
    },
  });

  async function adjustStock(product: ProductStock) {
    const delta = Number(deltas[product.id]);
    const reason = reasons[product.id]?.trim() ?? "";
    if (!Number.isInteger(delta) || delta === 0) {
      toast.error("Indique uma quantidade inteira diferente de zero");
      return;
    }
    if (!reason) {
      toast.error("Indique o motivo do ajuste");
      return;
    }

    setSavingId(product.id);
    try {
      const { error } = await supabase.rpc("adjust_product_stock", {
        _product_id: product.id,
        _delta: delta,
        _reason: reason,
      });
      if (error) throw error;
      toast.success(`Stock de ${product.name} atualizado`);
      setDeltas((current) => ({ ...current, [product.id]: "" }));
      setReasons((current) => ({ ...current, [product.id]: "" }));
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-inventory-products"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-inventory-movements"] }),
        queryClient.invalidateQueries({ queryKey: ["products"] }),
      ]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível atualizar o stock");
    } finally {
      setSavingId(null);
    }
  }

  if (!isAdmin) return null;

  const products = productsQuery.data ?? [];
  const lowStockCount = products.filter((product) => product.stock <= product.low_stock_threshold).length;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold"><Package className="h-5 w-5 text-primary" /> Controlo de stock</h2>
          <p className="mt-1 text-sm text-muted-foreground">Ajuste quantidades e consulte o histórico de movimentos.</p>
        </div>
        <div className="inline-flex items-center gap-2 text-sm font-semibold">
          <AlertTriangle className="h-4 w-4 text-secondary" />
          {lowStockCount} {lowStockCount === 1 ? "produto com stock baixo" : "produtos com stock baixo"}
        </div>
      </div>

      {productsQuery.isLoading ? (
        <p className="py-8 text-center text-sm text-muted-foreground">A carregar produtos...</p>
      ) : productsQuery.error ? (
        <p role="alert" className="py-8 text-center text-sm text-destructive">Não foi possível carregar o stock.</p>
      ) : products.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">Ainda não existem produtos registados.</p>
      ) : (
        <div className="overflow-x-auto border-y border-border">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-muted/50 text-xs text-muted-foreground">
              <tr><th className="p-3">Produto</th><th className="p-3">Disponível</th><th className="p-3">Ajuste</th><th className="p-3">Motivo</th><th className="p-3"></th></tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const isLow = product.stock <= product.low_stock_threshold;
                return (
                  <tr key={product.id} className="border-t border-border align-middle">
                    <td className="p-3">
                      <div className="font-semibold">{product.name}</div>
                      <div className="text-xs text-muted-foreground">Avisar com {product.low_stock_threshold} unidades ou menos{!product.active ? " · Inativo" : ""}</div>
                    </td>
                    <td className="p-3">
                      <span className={isLow ? "font-bold text-destructive" : "font-semibold"}>{product.stock}</span>
                      {isLow && <span className="ml-2 text-xs text-destructive">Stock baixo</span>}
                    </td>
                    <td className="p-3">
                      <label className="sr-only" htmlFor={`stock-delta-${product.id}`}>Quantidade a ajustar para {product.name}</label>
                      <input
                        id={`stock-delta-${product.id}`}
                        type="number"
                        step="1"
                        value={deltas[product.id] ?? ""}
                        onChange={(event) => setDeltas((current) => ({ ...current, [product.id]: event.target.value }))}
                        placeholder="+/- unidades"
                        className="h-9 w-32 rounded-md border border-input bg-background px-2"
                      />
                    </td>
                    <td className="p-3">
                      <label className="sr-only" htmlFor={`stock-reason-${product.id}`}>Motivo do ajuste de {product.name}</label>
                      <input
                        id={`stock-reason-${product.id}`}
                        value={reasons[product.id] ?? ""}
                        onChange={(event) => setReasons((current) => ({ ...current, [product.id]: event.target.value }))}
                        placeholder="Ex.: reposição"
                        className="h-9 w-40 rounded-md border border-input bg-background px-2"
                      />
                    </td>
                    <td className="p-3 text-right">
                      <Button size="sm" onClick={() => void adjustStock(product)} disabled={savingId === product.id}>
                        {savingId === product.id ? "A guardar..." : "Registar"}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div>
        <h3 className="mb-3 flex items-center gap-2 text-base font-bold"><ClipboardList className="h-4 w-4 text-primary" /> Movimentos recentes</h3>
        {movementsQuery.isLoading ? (
          <p className="text-sm text-muted-foreground">A carregar histórico...</p>
        ) : movementsQuery.error ? (
          <p role="alert" className="text-sm text-destructive">Não foi possível carregar o histórico de stock.</p>
        ) : (movementsQuery.data ?? []).length === 0 ? (
          <p className="text-sm text-muted-foreground">Ainda não há movimentos de stock.</p>
        ) : (
          <ul className="divide-y divide-border border-y border-border">
            {movementsQuery.data?.map((movement) => (
              <li key={movement.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <div>
                  <p className="font-semibold">{movement.product_name}</p>
                  <p className="text-xs text-muted-foreground">{movement.reason} · {new Date(movement.created_at).toLocaleString("pt-AO")}</p>
                </div>
                <span className="inline-flex items-center gap-1 font-semibold">
                  {movement.quantity_change > 0 ? <ArrowUp className="h-4 w-4 text-primary" /> : <ArrowDown className="h-4 w-4 text-destructive" />}
                  {movement.quantity_change > 0 ? "+" : ""}{movement.quantity_change} · {movement.stock_before} → {movement.stock_after}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}