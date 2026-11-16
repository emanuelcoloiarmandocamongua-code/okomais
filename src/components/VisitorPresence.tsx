import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export function VisitorPresence() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { isAdmin, loading } = useAuth();
  const [visitors, setVisitors] = useState(0);
  const isStorePage = pathname !== "/admin" && pathname !== "/auth";

  useEffect(() => {
    const channel = supabase.channel("oko-store-active-visitors", {
      config: { presence: { key: crypto.randomUUID() } },
    });
    const updateCount = () => setVisitors(Object.keys(channel.presenceState()).length);
    channel.on("presence", { event: "sync" }, updateCount);
    channel.on("presence", { event: "join" }, updateCount);
    channel.on("presence", { event: "leave" }, updateCount);
    channel.subscribe(async (status) => {
      if (status === "SUBSCRIBED" && isStorePage && !loading && !isAdmin) {
        await channel.track({ page: "store" });
        updateCount();
      }
    });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [isAdmin, isStorePage, loading]);

  if (!isAdmin || pathname === "/auth") return null;

  return (
    <div className="fixed bottom-24 left-4 z-30 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground shadow-md" aria-live="polite">
      <Users className="h-4 w-4 text-primary" />
      {visitors} {visitors === 1 ? "cliente na loja" : "clientes na loja"}
    </div>
  );
}