"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { IS_MOCK_MODE } from "@/lib/mock-mode";
import type { ConversationStatus } from "@/types/database";

export async function setConversationStatus(
  conversationId: string,
  status: ConversationStatus
) {
  if (IS_MOCK_MODE) return;

  const supabase = await createClient();
  await supabase
    .from("whatsapp_conversations")
    .update({ status })
    .eq("id", conversationId);

  revalidatePath("/whatsapp");
}
