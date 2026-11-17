import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, CheckCheck, ClipboardList } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

type OrderNotice = {
  id: string;
  order_code: string;
  order_id: string;
  created_at: string;
  read_at: string | null;
};

export function AdminOrderInbox() {
  const { isAdmin, user } = useAuth();
  const queryClient = useQueryClient();
  const queryKey = ["admin-order-inbox", user?.id];
  const { data: notices = [], isLoading, error } = useQuery({
    queryKey,
    enabled: isAdmin && Boolean(user),
    refetchInterval: 15000,
    queryFn: async () => {
      const { data, error: queryError } = await supabase
        .from("admin_order_notifications")
        .select("id, order_code, order_id, created_at, read_at")
        .order("created_at", { ascending: false })
        .limit(30);
      if (queryError) throw queryError;
      return data as OrderNotice[];
    },
  });

  useEffect(() => {
    if (!isAdmin || !user) return;
    const channel = supabase
      .channel(`admin-order-inbox-${user.id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "admin_order_notifications" }, () => {
        void queryClient.invalidateQueries({ queryKey });
      })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [isAdmin, queryClient, user, user?.id]);

  if (!isAdmin) return null;

  const unreadCount = notices.filter((notice) => !notice.read_at).length;

  async function markRead(noticeIds: string[]) {
    if (noticeIds.length === 0) return;
    const { error: updateError } = await supabase
      .from("admin_order_notifications")
      .update({ read_at: new Date().toISOString() })
      .in("id", noticeIds)
      .is("read_at", null);
    if (updateError) {
      toast.error("Não foi possível atualizar os avisos");
      return;
    }
    await queryClient.invalidateQueries({ queryKey });
  }

  return (
    <section aria-label="Avisos de encomendas" className="border-y border-border py-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-bold">
          <Bell className="h-4 w-4 text-primary" /> Avisos de encomendas
          {unreadCount > 0 && <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">{unreadCount} novas</span>}
        </h2>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={() => void markRead(notices.filter((notice) => !notice.read_at).map((notice) => notice.id))}>
            <CheckCheck className="h-4 w-4" /> Marcar todas como lidas
          </Button>
        )}
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">A carregar avisos...</p>
      ) : error ? (
        <p role="alert" className="text-sm text-destructive">Não foi possível carregar os avisos.</p>
      ) : notices.length === 0 ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><ClipboardList className="h-4 w-4" /> Ainda não há encomendas novas.</p>
      ) : (
        <ul className="divide-y divide-border">
          {notices.map((notice) => (
            <li key={notice.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div className="flex items-start gap-3">
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${notice.read_at ? "bg-muted-foreground/40" : "bg-primary"}`} />
                <div>
                  <p className="text-sm font-semibold">Nova encomenda {notice.order_code}</p>
                  <p className="text-xs text-muted-foreground">{new Date(notice.created_at).toLocaleString("pt-AO")}</p>
                </div>
              </div>
              {!notice.read_at && (
                <Button variant="ghost" size="sm" onClick={() => void markRead([notice.id])}>Marcar como lida</Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}