import type { ConversationWithMessages } from "@/services/whatsapp";

function isoMinutesAgo(minutes: number) {
  const d = new Date();
  d.setMinutes(d.getMinutes() - minutes);
  return d.toISOString();
}

export const mockConversations: ConversationWithMessages[] = [
  {
    id: "1",
    distributor_id: "d1",
    distributor_name: "Test Distributor",
    whatsapp_number: "919876543210",
    status: "human_active",
    bot_step: "reviewing",
    updated_at: isoMinutesAgo(4),
    messages: [
      { id: "m1", direction: "inbound", body: "Need 10 strips Paracetamol 500mg", created_at: isoMinutesAgo(40) },
      { id: "m2", direction: "outbound", body: "Sure! Anything else?", created_at: isoMinutesAgo(38) },
      { id: "m3", direction: "inbound", body: "Also 5 boxes ORS Sachet", created_at: isoMinutesAgo(30) },
      { id: "m4", direction: "outbound", body: "Got it, confirming your order now.", created_at: isoMinutesAgo(4) },
    ],
  },
  {
    id: "2",
    distributor_id: "d2",
    distributor_name: "Shree Medical Agencies",
    whatsapp_number: "919812345678",
    status: "bot",
    bot_step: "awaiting_quantity",
    updated_at: isoMinutesAgo(15),
    messages: [
      { id: "m5", direction: "inbound", body: "Hi, need Azithromycin 500mg", created_at: isoMinutesAgo(20) },
      { id: "m6", direction: "outbound", body: "How many strips would you like?", created_at: isoMinutesAgo(15) },
    ],
  },
  {
    id: "3",
    distributor_id: "d3",
    distributor_name: "Apex Pharma Distributors",
    whatsapp_number: "919900112233",
    status: "bot",
    bot_step: "menu",
    updated_at: isoMinutesAgo(120),
    messages: [
      { id: "m7", direction: "inbound", body: "Hello", created_at: isoMinutesAgo(125) },
      { id: "m8", direction: "outbound", body: "Welcome! Reply with a medicine name to order.", created_at: isoMinutesAgo(120) },
    ],
  },
  {
    id: "4",
    distributor_id: "d4",
    distributor_name: "Rajlaxmi Enterprises",
    whatsapp_number: "919845098450",
    status: "human_active",
    bot_step: "awaiting_billing",
    updated_at: isoMinutesAgo(300),
    messages: [
      { id: "m9", direction: "inbound", body: "When will my invoice be ready?", created_at: isoMinutesAgo(310) },
      { id: "m10", direction: "outbound", body: "Generating it now, will share shortly.", created_at: isoMinutesAgo(300) },
    ],
  },
  {
    id: "5",
    distributor_id: "d5",
    distributor_name: "Sunrise Drug House",
    whatsapp_number: "919888776655",
    status: "bot",
    bot_step: "menu",
    updated_at: isoMinutesAgo(1440),
    messages: [
      { id: "m11", direction: "inbound", body: "Thank you!", created_at: isoMinutesAgo(1440) },
    ],
  },
];
