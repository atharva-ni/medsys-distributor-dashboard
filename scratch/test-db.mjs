import { createClient } from "@supabase/supabase-js";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing SUPABASE environment variables in .env file.");
  process.exit(1);
}

console.log("Connecting to:", supabaseUrl);

const supabase = createClient(supabaseUrl, supabaseKey);

async function testConnection() {
  // Test listing tables or selecting from a common table
  console.log("Testing query on 'orders'...");
  const { data: orders, error: ordersError, count: ordersCount } = await supabase
    .from("orders")
    .select("*", { count: "exact" })
    .limit(5);

  if (ordersError) {
    console.error("Error querying 'orders':", ordersError);
  } else {
    console.log(`Successfully queried 'orders'. Count: ${ordersCount}, Sample data:`, orders);
  }

  console.log("\nTesting query on 'distributors'...");
  const { data: distributors, error: distError } = await supabase
    .from("distributors")
    .select("*")
    .limit(5);

  if (distError) {
    console.error("Error querying 'distributors':", distError);
  } else {
    console.log("Successfully queried 'distributors'. Data:", distributors);
  }

  console.log("\nTesting query on 'medicines'...");
  const { data: medicines, error: medError } = await supabase
    .from("medicines")
    .select("*")
    .limit(5);

  if (medError) {
    console.error("Error querying 'medicines':", medError);
  } else {
    console.log("Successfully queried 'medicines'. Data:", medicines);
  }
}

testConnection();
