import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type OrderStatus = "pendente" | "paga" | "cancelada";
export type LogisticsStatus = "aguardando" | "preparando" | "enviado" | "entregue";

export type OrderItem = { name: string; qty: number; price: number };

export type Order = {
  id: string;
  code: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  customer_address: string | null;
  province: string | null;
  zone: string;
  payment_method: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  notes: string | null;
  report_generated_at: string | null;
  report_filename: string | null;
  created_at: string;
  logistics_status: LogisticsStatus;
  carrier: string | null;
  tracking_code: string | null;
  logistics_notes: string | null;
  traffic_source: string | null;
};

export const statusLabel: Record<OrderStatus, string> = {
  pendente: "Pendente",
  paga: "Paga",
  cancelada: "Cancelada",
};

type Row = Omit<Order, "items" | "subtotal" | "shipping" | "total" | "status"> & {
  items: unknown;
  subtotal: number | string;
  shipping: number | string;
  total: number | string;
  status: string;
};

function mapOrder(r: Row): Order {
  return {
    ...r,
    items: Array.isArray(r.items) ? (r.items as OrderItem[]) : [],
    subtotal: Number(r.subtotal),
    shipping: Number(r.shipping),
    total: Number(r.total),
    status: (["pendente", "paga", "cancelada"].includes(r.status) ? r.status : "pendente") as OrderStatus,
  };
}

export function useOrders() {
  return useQuery({
    queryKey: ["orders"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data as unknown as Row[]).map(mapOrder);
    },
  });
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  const { error } = await supabase.from("orders").update({ status }).eq("id", id);
  if (error) throw error;
}

export async function updateOrderLogistics(
  id: string,
  values: Pick<Order, "logistics_status" | "carrier" | "tracking_code" | "logistics_notes">,
) {
  const { error } = await supabase.from("orders").update(values).eq("id", id);
  if (error) throw error;
}

export async function deleteOrder(id: string) {
  const { error } = await supabase.from("orders").delete().eq("id", id);
  if (error) throw error;
}

export async function markReportGenerated(id: string, filename: string) {
  const { error } = await supabase
    .from("orders")
    .update({ report_generated_at: new Date().toISOString(), report_filename: filename })
    .eq("id", id);
  if (error) throw error;
}

export type NewOrder = {
  code: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  customer_address: string;
  province: string | null;
  zone: string;
  payment_method: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  notes: string | null;
  traffic_source: string | null;
};

/** Regista a encomenda e devolve-a já montada (o cliente anónimo não pode reler a linha). */
export async function createOrder(input: NewOrder): Promise<Order> {
  const { error } = await supabase.from("orders").insert({ ...input, status: "pendente" });
  if (error) throw error;
  return {
    id: input.code,
    ...input,
    status: "pendente",
    report_generated_at: null,
    report_filename: null,
    created_at: new Date().toISOString(),
    logistics_status: "aguardando",
    carrier: null,
    tracking_code: null,
    logistics_notes: null,
    traffic_source: input.traffic_source,
  };
}
