import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { MessageCircle } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { pendingOrderCount } from "@/lib/manual-payment";

export function AdminOrderNotice() {
  const { user, isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const { data = 0 } = useQuery({
    queryKey: ["admin-order-notice", user?.id],
    enabled: isAdmin && Boolean(user),
    refetchInterval: 15000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("admin_order_notifications")
        .select("id", { count: "exact" })
        .is("read_at", null);
      if (error) throw error;
      return data?.length ?? 0;
    },
  });

  useEffect(() => {
    if (!isAdmin || !user) return;
    const channel = supabase
      .channel(`admin-header-orders-${user.id}-${crypto.randomUUID()}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "admin_order_notifications" }, () => {
        void queryClient.invalidateQueries({ queryKey: ["admin-order-notice", user.id] });
      })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [isAdmin, queryClient, user]);

  if (!isAdmin) return null;
  return (
    <Link to="/admin" aria-label={data ? `Entrar no painel: ${data} novas encomendas` : "Entrar no painel administrativo"}
      title={data ? `${data} novas encomendas` : "Painel administrativo"}
      className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full text-primary hover:bg-accent">
      <MessageCircle className="h-5 w-5" />
      {data > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-secondary px-1 text-[10px] font-bold text-secondary-foreground">{data > 99 ? "99+" : data}</span>}
    </Link>
  );
}