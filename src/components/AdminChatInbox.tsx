import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { MessageCircle, RefreshCw, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import {
  getAdminChatConversations,
  getAdminChatMessages,
  replyToChatConversation,
} from "@/lib/chat.functions";

const conversationsKey = ["admin-chat-conversations"];

function formatChatDate(value: string) {
  return new Date(value).toLocaleString("pt-AO", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function AdminChatInbox() {
  const { isAdmin, user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fetchConversations = useServerFn(getAdminChatConversations);
  const fetchMessages = useServerFn(getAdminChatMessages);
  const sendReply = useServerFn(replyToChatConversation);

  const conversationsQuery = useQuery({
    queryKey: conversationsKey,
    enabled: isAdmin && Boolean(user),
    queryFn: () => fetchConversations(),
    refetchInterval: 10000,
  });
  const conversations = conversationsQuery.data ?? [];

  useEffect(() => {
    if (!selectedConversationId && conversations[0]) {
      setSelectedConversationId(conversations[0].id);
    }
  }, [conversations, selectedConversationId]);

  const messagesKey = ["admin-chat-messages", selectedConversationId];
  const messagesQuery = useQuery({
    queryKey: messagesKey,
    enabled: isAdmin && Boolean(selectedConversationId),
    queryFn: () => {
      if (!selectedConversationId) return Promise.resolve([]);
      return fetchMessages({ data: { conversationId: selectedConversationId } });
    },
    refetchInterval: selectedConversationId ? 5000 : false,
  });
  const messages = messagesQuery.data ?? [];
  const selectedConversation = conversations.find((conversation) => conversation.id === selectedConversationId);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, selectedConversationId]);

  useEffect(() => {
    if (!isAdmin || !user?.id || !selectedConversationId) return;

    const channel = supabase
      .channel(`admin-chat-${user.id}-${selectedConversationId}-${Math.random().toString(36).slice(2)}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages",
          filter: `conversation_id=eq.${selectedConversationId}`,
        },
        () => {
          void queryClient.invalidateQueries({ queryKey: ["admin-chat-messages", selectedConversationId] });
          void queryClient.invalidateQueries({ queryKey: conversationsKey });
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [isAdmin, queryClient, selectedConversationId, user?.id]);

  if (!isAdmin) return null;

  async function submitReply(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = draft.trim();
    if (!selectedConversationId || !body || sending) return;

    setSending(true);
    try {
      await sendReply({ data: { conversationId: selectedConversationId, body } });
      setDraft("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-chat-messages", selectedConversationId] }),
        queryClient.invalidateQueries({ queryKey: conversationsKey }),
      ]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível enviar a resposta.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section aria-label="Conversas de clientes" className="border-y border-border py-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold">
            <MessageCircle className="h-4 w-4 text-primary" /> Chat com clientes
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">Responda às mensagens recebidas na loja.</p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Actualizar conversas"
          title="Actualizar conversas"
          onClick={() => void queryClient.invalidateQueries({ queryKey: conversationsKey })}
        >
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid min-h-[32rem] overflow-hidden rounded-md border border-border md:h-[34rem] md:min-h-0 md:grid-cols-[17rem_minmax(0,1fr)]">
        <aside className="flex max-h-60 flex-col border-b border-border md:max-h-none md:border-b-0 md:border-r">
          <div className="border-b border-border px-3 py-2 text-xs font-semibold text-muted-foreground">
            Conversas ({conversations.length})
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-2">
            {conversationsQuery.isLoading ? (
              <p className="px-2 py-4 text-sm text-muted-foreground">A carregar conversas...</p>
            ) : conversationsQuery.isError ? (
              <div className="px-2 py-4">
                <p role="alert" className="text-sm text-destructive">Não foi possível carregar as conversas.</p>
                <Button variant="outline" size="sm" className="mt-3" onClick={() => void conversationsQuery.refetch()}>
                  Tentar novamente
                </Button>
              </div>
            ) : conversations.length === 0 ? (
              <p className="px-2 py-4 text-sm text-muted-foreground">Ainda não há mensagens de clientes.</p>
            ) : (
              <ul className="space-y-1">
                {conversations.map((conversation) => {
                  const isSelected = conversation.id === selectedConversationId;
                  return (
                    <li key={conversation.id}>
                      <Button
                        type="button"
                        variant={isSelected ? "secondary" : "ghost"}
                        className="h-auto w-full justify-start px-3 py-2 text-left"
                        onClick={() => setSelectedConversationId(conversation.id)}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">
                            Cliente · {conversation.id.slice(0, 8).toUpperCase()}
                          </span>
                          <span className="mt-1 block text-xs font-normal text-muted-foreground">
                            {formatChatDate(conversation.last_message_at)}
                          </span>
                        </span>
                        <span className="ml-2 shrink-0 text-[10px] text-muted-foreground">
                          {conversation.status === "closed" ? "Fechada" : "Aberta"}
                        </span>
                      </Button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>

        <div className="grid min-h-[28rem] grid-rows-[auto_1fr_auto] md:min-h-0">
          <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
            <div className="min-w-0">
              <h3 className="truncate text-sm font-bold">
                {selectedConversation
                  ? `Cliente · ${selectedConversation.id.slice(0, 8).toUpperCase()}`
                  : "Seleccione uma conversa"}
              </h3>
              {selectedConversation && (
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Última actividade: {formatChatDate(selectedConversation.last_message_at)}
                </p>
              )}
            </div>
            {selectedConversation && (
              <span className="shrink-0 rounded-full border border-border px-2 py-1 text-[10px] font-semibold">
                {selectedConversation.status === "closed" ? "Fechada" : "Aberta"}
              </span>
            )}
          </header>

          <div className="min-h-0 space-y-3 overflow-y-auto bg-muted/30 p-3" aria-live="polite">
            {!selectedConversationId ? (
              <p className="py-10 text-center text-sm text-muted-foreground">As mensagens dos clientes aparecerão aqui.</p>
            ) : messagesQuery.isLoading ? (
              <p className="py-10 text-center text-sm text-muted-foreground">A carregar mensagens...</p>
            ) : messagesQuery.isError ? (
              <div className="py-10 text-center">
                <p role="alert" className="text-sm text-destructive">Não foi possível carregar as mensagens.</p>
                <Button variant="outline" size="sm" className="mt-3" onClick={() => void messagesQuery.refetch()}>
                  Tentar novamente
                </Button>
              </div>
            ) : messages.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">Esta conversa ainda não tem mensagens.</p>
            ) : (
              messages.map((message) => {
                const fromSeller = message.sender === "seller";
                return (
                  <div key={message.id} className={`flex ${fromSeller ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[85%] rounded-md px-3 py-2 text-sm ${fromSeller ? "bg-primary text-primary-foreground" : "border border-border bg-background"}`}>
                      <p className="whitespace-pre-wrap break-words">{message.body}</p>
                      <time className={`mt-1 block text-right text-[10px] ${fromSeller ? "opacity-75" : "text-muted-foreground"}`}>
                        {formatChatDate(message.created_at)}
                      </time>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={(event) => void submitReply(event)} className="flex items-end gap-2 border-t border-border p-3">
            <textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value.slice(0, 2000))}
              maxLength={2000}
              rows={2}
              aria-label="Escreva uma resposta ao cliente"
              placeholder="Escreva uma resposta..."
              disabled={!selectedConversationId || sending}
              className="max-h-28 min-h-11 flex-1 resize-none rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
            />
            <Button
              type="submit"
              size="icon"
              aria-label="Enviar resposta"
              title="Enviar resposta"
              disabled={!draft.trim() || sending || !selectedConversationId}
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}