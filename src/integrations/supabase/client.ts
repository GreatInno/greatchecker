import { createClient } from '@supabase/supabase-js';

// Read your environment variables set in Vercel
const SUPABASE_URL = import.meta.env['VITE_SUPABASE_URL'];
const SUPABASE_PUBLISHABLE_KEY = import.meta.env['VITE_SUPABASE_PUBLISHABLE_KEY'];

if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
  console.error("Missing Supabase environment variables! Please check your Vercel project settings.");
}

export const supabase = createClient(
  SUPABASE_URL || "",
  SUPABASE_PUBLISHABLE_KEY || ""
);
