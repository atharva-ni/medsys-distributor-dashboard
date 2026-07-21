import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function inspectMessages() {
  const { data: messages, error } = await supabase
    .from("whatsapp_messages")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Error fetching messages:", error);
    return;
  }

  console.log(`Total messages found: ${messages.length}`);
  messages.slice(0, 15).forEach((msg, idx) => {
    console.log(`\n--- Message #${idx + 1} ---`);
    console.log("ID:", msg.id);
    console.log("Conversation ID:", msg.conversation_id);
    console.log("Direction:", msg.direction);
    console.log("Body:", JSON.stringify(msg.body));
    console.log("Button ID:", msg.button_id);
    console.log("List ID:", msg.list_id);
    console.log("List Title:", msg.list_title);
    console.log("Created At:", msg.created_at);
  });
}

inspectMessages();
