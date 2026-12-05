import { createClient } from '@supabase/supabase-js';

// Web-only configuration. When porting to React Native, replace this file's
// config with the mobile equivalent (e.g. Expo's EXPO_PUBLIC_* variables or
// react-native-config). Everything below and the rest of src/api/ is portable.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase environment variables. Copy .env.example to .env and fill in ' +
      'VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
