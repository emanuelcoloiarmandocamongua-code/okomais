import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";

const visitorTokenSchema = z.string().regex(/^[0-9a-f]{64}$/i);
const customerMessageSchema = z.string().trim().min(1).max(2000);

const customerTokenInput = z.object({ visitorToken: visitorTokenSchema });
const customerMessageInput = customerTokenInput.extend({ body: customerMessageSchema });
const conversationInput = z.object({ conversationId: z.string().uuid() });
const replyInput = conversationInput.extend({ body: customerMessageSchema });

async function hashVisitorToken(token: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export const getCustomerChat = createServerFn({ method: "POST" })
  .inputValidator((input) => customerTokenInput.parse(input))
  .handler(async ({ data }) => {
    const tokenHash = await hashVisitorToken(data.visitorToken);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: conversation, error: conversationError } = await supabaseAdmin
      .from("chat_conversations")
      .select("id, status")
      .eq("visitor_token_hash", tokenHash)
      .maybeSingle();

    if (conversationError) throw new Error("Não foi possível carregar a conversa.");
    if (!conversation) return { conversation: null, messages: [] };

    const { data: messages, error: messagesError } = await supabaseAdmin
      .from("chat_messages")
      .select("id, conversation_id, sender, body, created_at")
      .eq("conversation_id", conversation.id)
      .order("created_at", { ascending: true })
      .limit(200);

    if (messagesError) throw new Error("Não foi possível carregar as mensagens.");
    return { conversation, messages: messages ?? [] };
  });

export const sendCustomerChatMessage = createServerFn({ method: "POST" })
  .inputValidator((input) => customerMessageInput.parse(input))
  .handler(async ({ data }) => {
    const tokenHash = await hashVisitorToken(data.visitorToken);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: result, error } = await supabaseAdmin.rpc("send_customer_chat_message", {
      _visitor_token_hash: tokenHash,
      _body: data.body,
    });

    if (error) {
      if (error.message.includes("Please wait before sending")) {
        throw new Error("Aguarde um instante antes de enviar outra mensagem.");
      }
      throw new Error("Não foi possível enviar a mensagem. Tente novamente.");
    }

    const sent = result?.[0];
    if (!sent) throw new Error("Não foi possível confirmar o envio da mensagem.");
    return { conversationId: sent.conversation_id };
  });

async function requireAdmin(context: { supabase: SupabaseClient<Database>; userId: string }) {
  const { data: role, error } = await context.supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", context.userId)
    .eq("role", "admin")
    .maybeSingle();

  if (error || !role) throw new Error("Acesso restrito a administradores.");
  return context.supabase;
}

export const getAdminChatConversations = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const supabase = await requireAdmin(context);
    const { data, error } = await supabase
      .from("chat_conversations")
      .select("id, status, last_message_at, created_at")
      .order("last_message_at", { ascending: false })
      .limit(100);

    if (error) throw new Error("Não foi possível carregar as conversas.");
    return data ?? [];
  });

export const getAdminChatMessages = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => conversationInput.parse(input))
  .handler(async ({ data, context }) => {
    const supabase = await requireAdmin(context);
    const { data: messages, error } = await supabase
      .from("chat_messages")
      .select("id, conversation_id, sender, body, created_at")
      .eq("conversation_id", data.conversationId)
      .order("created_at", { ascending: true })
      .limit(200);

    if (error) throw new Error("Não foi possível carregar as mensagens.");
    return messages ?? [];
  });

export const replyToChatConversation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => replyInput.parse(input))
  .handler(async ({ data, context }) => {
    const supabase = await requireAdmin(context);
    const { data: message, error } = await supabase
      .from("chat_messages")
      .insert({
        conversation_id: data.conversationId,
        sender: "seller",
        body: data.body,
      })
      .select("id, conversation_id, sender, body, created_at")
      .single();

    if (error || !message) throw new Error("Não foi possível enviar a resposta.");
    return message;
  });