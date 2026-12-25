import { createClient } from '@supabase/supabase-js';

let supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
let supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    'Supabase is not configured: set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, then restart the dev server.'
  );
}

export const supabase = createClient(
  supabaseUrl || (import.meta.env.DEV ? 'http://localhost:54321' : 'https://placeholder.supabase.co'),
  supabaseAnonKey || 'public-anon-key-placeholder'
);

