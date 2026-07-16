import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

// Check if the service key is a placeholder or not provided
const isPlaceholder =
  !supabaseServiceKey ||
  supabaseServiceKey.includes("[") ||
  supabaseServiceKey.includes("apki");

// Frontend/client-side client
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Backend/server-side client - falls back to public client if service key is invalid
export const supabaseAdmin = supabaseServiceKey && !isPlaceholder
  ? createClient(supabaseUrl, supabaseServiceKey)
  : supabase;