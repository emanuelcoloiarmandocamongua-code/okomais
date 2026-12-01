import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouterState } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { MessageCircle, Send, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getCustomerChat, sendCustomerChatMessage } from "@/lib/chat.functions";

const visitorStorageKey = "okormais_customer_chat_token";
const chatQueryKey = ["customer-chat"];

function makeVisitorToken() {
  const bytes = new Uint8Array(32);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function ChatWidget() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [visitorToken, setVisitorToken] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const getChat = useServerFn(getCustomerChat);
  const sendMessage = useServerFn(sendCustomerChatMessage);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(visitorStorageKey);
      if (saved && /^[0-9a-f]{64}$/i.test(saved)) {
        setVisitorToken(saved);
        return;
      }
      const token = makeVisitorToken();
      window.localStorage.setItem(visitorStorageKey, token);
      setVisitorToken(token);
    } catch {
      setVisitorToken(makeVisitorToken());
    }
  }, []);

  const chatQuery = useQuery({
    queryKey: chatQueryKey,
    enabled: isOpen && Boolean(visitorToken),
    queryFn: () => {
      if (!visitorToken) throw new Error("A conversa ainda não está pronta.");
      return getChat({ data: { visitorToken } });
    },
    refetchInterval: isOpen ? 5000 : false,
  });
  const messages = chatQuery.data?.messages ?? [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length]);

  if (pathname.startsWith("/admin")) return null;

  async function submitMessage(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    const body = draft.trim();
    if (!visitorToken || !body || sending) return;

    setSending(true);
    try {
      await sendMessage({ data: { visitorToken, body } });
      setDraft("");
      await queryClient.invalidateQueries({ queryKey: chatQueryKey });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível enviar a mensagem.");
    } finally {
      setSending(false);
    }
  }

  function onComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submitMessage();
    }
  }

  return (
    <>
      {isOpen && (
        <section
          role="dialog"
          aria-label="Conversa com a OKOmais"
          className="fixed bottom-24 right-4 z-40 grid h-[min(34rem,calc(100dvh-8rem))] w-[min(23rem,calc(100vw-2rem))] grid-rows-[auto_1fr_auto] overflow-hidden rounded-lg border border-border bg-background shadow-xl"
        >
          <header className="flex items-center justify-between gap-3 border-b border-border bg-card px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-primary text-primary-foreground">
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-bold">OKOmais Angola</h2>
                <p className="text-xs text-muted-foreground">Conversa directa com a loja</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Fechar conversa"
              title="Fechar conversa"
              onClick={() => setIsOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </header>

          <div className="min-h-0 space-y-3 overflow-y-auto bg-muted/40 p-3" aria-live="polite">
            {chatQuery.isLoading ? (
              <p className="py-6 text-center text-sm text-muted-foreground">A carregar a conversa...</p>
            ) : chatQuery.isError ? (
              <div className="py-6 text-center">
                <p role="alert" className="text-sm text-destructive">Não foi possível carregar a conversa.</p>
                <Button variant="outline" size="sm" className="mt-3" onClick={() => void chatQuery.refetch()}>
                  Tentar novamente
                </Button>
              </div>
            ) : messages.length === 0 ? (
              <div className="mx-auto mt-8 max-w-[16rem] rounded-lg border border-border bg-background p-3 text-center text-sm">
                <p className="font-semibold">Olá! Como podemos ajudar?</p>
                <p className="mt-1 text-xs text-muted-foreground">Escreva a sua mensagem para falar com a equipa.</p>
              </div>
            ) : (
              messages.map((message) => {
                const fromSeller = message.sender === "seller";
                return (
                  <div key={message.id} className={`flex ${fromSeller ? "justify-start" : "justify-end"}`}>
                    <div className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${fromSeller ? "border border-border bg-background" : "bg-primary text-primary-foreground"}`}>
                      <p className="whitespace-pre-wrap break-words">{message.body}</p>
                      <time className={`mt-1 block text-right text-[10px] ${fromSeller ? "text-muted-foreground" : "opacity-75"}`}>
                        {new Date(message.created_at).toLocaleTimeString("pt-AO", { hour: "2-digit", minute: "2-digit" })}
                      </time>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={(event) => void submitMessage(event)} className="flex items-end gap-2 border-t border-border bg-background p-3">
            <textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value.slice(0, 2000))}
              onKeyDown={onComposerKeyDown}
              maxLength={2000}
              rows={2}
              aria-label="Escreva a sua mensagem"
              placeholder="Escreva uma mensagem..."
              className="max-h-28 min-h-11 flex-1 resize-none rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <Button
              type="submit"
              size="icon"
              aria-label="Enviar mensagem"
              title="Enviar mensagem"
              disabled={!draft.trim() || sending || !visitorToken}
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </section>
      )}

      {!isOpen && (
        <Button
          type="button"
          size="icon"
          aria-label="Abrir conversa com a loja"
          title="Falar com a loja"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-24 right-5 z-40 h-14 w-14 rounded-full shadow-lg"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      )}
    </>
  );
}