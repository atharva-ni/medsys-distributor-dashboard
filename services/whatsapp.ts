import { createClient } from "@/lib/supabase/server";
import { IS_MOCK_MODE } from "@/lib/mock-mode";
import { mockConversations } from "@/lib/mock/whatsapp";
import type { ConversationStatus, BotStep, MessageDirection } from "@/types/database";

export interface ConversationMessage {
  id: string;
  direction: MessageDirection;
  body: string | null;
  button_id?: string | null;
  list_id?: string | null;
  list_title?: string | null;
  attachment_url?: string | null;
  attachment_name?: string | null;
  attachment_type?: string | null;
  created_at: string;
}

export interface ConversationWithMessages {
  id: string;
  distributor_id: string;
  distributor_name: string;
  whatsapp_number: string;
  status: ConversationStatus;
  bot_step: BotStep;
  updated_at: string;
  messages: ConversationMessage[];
}

export async function getConversations(): Promise<ConversationWithMessages[]> {
  if (IS_MOCK_MODE) return mockConversations;

  const supabase = await createClient();

  const [{ data: conversations }, { data: distributors }, { data: messages }] =
    await Promise.all([
      supabase
        .from("whatsapp_conversations")
        .select("id, distributor_id, status, bot_step, updated_at")
        .order("updated_at", { ascending: false }),
      supabase.from("distributors").select("id, name, whatsapp_number"),
      supabase
        .from("whatsapp_messages")
        .select("id, conversation_id, direction, body, created_at, button_id, list_id, list_title, attachment_url, attachment_name, attachment_type")
        .order("created_at", { ascending: true }),
    ]);

  if (!conversations) return [];

  const distributorById = new Map(
    (distributors ?? []).map((d) => [d.id, d] as const)
  );

  const messagesByConversation = new Map<string, ConversationMessage[]>();
  for (const message of messages ?? []) {
    const list = messagesByConversation.get(message.conversation_id) ?? [];
    list.push({
      id: message.id,
      direction: message.direction,
      body: message.body,
      button_id: message.button_id,
      list_id: message.list_id,
      list_title: message.list_title,
      attachment_url: message.attachment_url,
      attachment_name: message.attachment_name,
      attachment_type: message.attachment_type,
      created_at: message.created_at,
    });
    messagesByConversation.set(message.conversation_id, list);
  }

  return conversations.map((conversation) => {
    const distributor = distributorById.get(conversation.distributor_id);
    return {
      id: conversation.id,
      distributor_id: conversation.distributor_id,
      distributor_name: distributor?.name ?? "Unknown",
      whatsapp_number: distributor?.whatsapp_number ?? "",
      status: conversation.status,
      bot_step: conversation.bot_step,
      updated_at: conversation.updated_at,
      messages: messagesByConversation.get(conversation.id) ?? [],
    };
  });
}
