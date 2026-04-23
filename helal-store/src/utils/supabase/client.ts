import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl) {
  console.error('❌ Error: NEXT_PUBLIC_SUPABASE_URL is missing in environment variables.');
  console.error('👉 Please check your .env.local file in the helal-store directory.');
}

if (!supabaseAnonKey) {
  console.error('❌ Error: NEXT_PUBLIC_SUPABASE_ANON_KEY is missing in environment variables.');
  console.error('👉 Please check your .env.local file in the helal-store directory.');
}

// Create the client with fallback values to prevent immediate crash, 
// allowing the console errors to be visible to the developer.
export const supabase = createClient(
  supabaseUrl || 'https://placeholder-url.supabase.co',
  supabaseAnonKey || 'placeholder-key'
);

