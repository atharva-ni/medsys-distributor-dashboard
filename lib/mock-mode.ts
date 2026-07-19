// Temporary switch for local preview before a real Supabase project is
// connected. Set NEXT_PUBLIC_USE_MOCK_DATA=false in .env.local (and fill in
// real Supabase credentials) to go back to live queries.
export const IS_MOCK_MODE = process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true";
