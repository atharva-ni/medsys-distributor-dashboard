import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing SUPABASE environment variables.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testInsert() {
  console.log("Testing insert with string ID 'd1'...");
  const { data: stringData, error: stringError } = await supabase
    .from("distributors")
    .insert({
      id: "d1",
      name: "Test Distributor 1",
      whatsapp_number: "919876543210",
      credit_limit: 100000,
      payment_terms_days: 30,
      is_active: true
    })
    .select();

  if (stringError) {
    console.log("Insert with string ID failed:", stringError.message, stringError.code);
  } else {
    console.log("Insert with string ID succeeded:", stringData);
    // clean up
    await supabase.from("distributors").delete().eq("id", "d1");
    return;
  }

  console.log("\nTesting insert with UUID...");
  const uuid = "11111111-1111-1111-1111-111111111111";
  const { data: uuidData, error: uuidError } = await supabase
    .from("distributors")
    .insert({
      id: uuid,
      name: "Test Distributor UUID",
      whatsapp_number: "919876543210",
      credit_limit: 100000,
      payment_terms_days: 30,
      is_active: true
    })
    .select();

  if (uuidError) {
    console.log("Insert with UUID failed:", uuidError.message, uuidError.code);
  } else {
    console.log("Insert with UUID succeeded:", uuidData);
    // clean up
    await supabase.from("distributors").delete().eq("id", uuid);
  }
}

testInsert();
