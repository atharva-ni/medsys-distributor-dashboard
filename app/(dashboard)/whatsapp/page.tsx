import { PageHeader } from "@/components/page-header";
import { ErrorState } from "@/components/error-state";
import { WhatsappClient } from "./whatsapp-client";
import { getConversations } from "@/services/whatsapp";

export default async function WhatsappInboxPage() {
  let conversations;
  try {
    conversations = await getConversations();
  } catch {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="WhatsApp Inbox" description="Bot and human conversations." />
        <ErrorState description="Couldn't load conversations from Supabase." />
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-110px)] w-full overflow-hidden">
      <WhatsappClient conversations={conversations} />
    </div>
  );
}
