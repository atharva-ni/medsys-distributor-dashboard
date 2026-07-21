import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function inspectFiltered() {
  // 1. Fetch outbound messages
  const { data: outbound, error: err1 } = await supabase
    .from("whatsapp_messages")
    .select("*")
    .eq("direction", "outbound")
    .order("created_at", { ascending: true });

  if (err1) console.error("Error fetching outbound:", err1);
  else {
    console.log(`\n=== Outbound Messages (${outbound.length} found) ===`);
    outbound.slice(0, 10).forEach((msg, idx) => {
      console.log(`\nOutbound #${idx + 1}`);
      console.log("ID:", msg.id);
      console.log("Body:", JSON.stringify(msg.body));
      console.log("Created At:", msg.created_at);
    });
  }

  // 2. Fetch messages with interaction IDs
  const { data: interactive, error: err2 } = await supabase
    .from("whatsapp_messages")
    .select("*")
    .or("button_id.not.is.null,list_id.not.is.null")
    .order("created_at", { ascending: true });

  if (err2) console.error("Error fetching interactive:", err2);
  else {
    console.log(`\n=== Interactive Messages (${interactive.length} found) ===`);
    interactive.slice(0, 10).forEach((msg, idx) => {
      console.log(`\nInteractive #${idx + 1}`);
      console.log("ID:", msg.id);
      console.log("Body:", JSON.stringify(msg.body));
      console.log("Button ID:", msg.button_id);
      console.log("List ID:", msg.list_id);
      console.log("List Title:", msg.list_title);
      console.log("Created At:", msg.created_at);
    });
  }

  // 3. Let's see if there are other columns in the whatsapp_messages table by querying one row and getting keys
  const { data: oneRow } = await supabase
    .from("whatsapp_messages")
    .select("*")
    .limit(1);

  if (oneRow && oneRow.length > 0) {
    console.log("\n=== Table Columns in whatsapp_messages ===");
    console.log(Object.keys(oneRow[0]));
  }
}

inspectFiltered();
