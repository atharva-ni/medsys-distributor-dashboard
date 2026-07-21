import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing SUPABASE environment variables.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function debugQuery() {
  console.log("Supabase URL:", supabaseUrl);
  
  // 1. Fetch orders
  const response = await supabase
    .from("orders")
    .select("*");
  
  console.log("\n--- Query 'orders' Response ---");
  console.log("Status:", response.status, response.statusText);
  console.log("Error:", response.error);
  console.log("Data length:", response.data ? response.data.length : null);
  console.log("Data:", response.data);

  // 2. Fetch medicines
  const medResponse = await supabase
    .from("medicines")
    .select("*");
  
  console.log("\n--- Query 'medicines' Response ---");
  console.log("Status:", medResponse.status, medResponse.statusText);
  console.log("Error:", medResponse.error);
  console.log("Data length:", medResponse.data ? medResponse.data.length : null);
  console.log("Data:", medResponse.data);
}

debugQuery();
