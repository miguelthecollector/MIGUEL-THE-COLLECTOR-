/**
 * lib/supabaseClient.js
 *
 * Browser-side Supabase client using the public anon key.
 * Safe to use in browser context — the anon key is not a secret.
 *
 * This file uses ESM syntax for use with a bundler (Next.js, Vite, etc.).
 * For plain HTML pages use the Supabase CDN script instead:
 *   <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js/dist/umd/supabase.min.js"></script>
 *   const { createClient } = supabase;
 *
 * Environment variables required:
 *   SUPABASE_URL     — your project URL
 *   SUPABASE_ANON_KEY — your project's public anon key
 *
 *   In Next.js, prefix both with NEXT_PUBLIC_ so they are exposed to the browser:
 *   NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  (typeof process !== 'undefined' &&
    (process.env?.NEXT_PUBLIC_SUPABASE_URL || process.env?.SUPABASE_URL)) ||
  '';

const supabaseAnonKey =
  (typeof process !== 'undefined' &&
    (process.env?.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env?.SUPABASE_ANON_KEY)) ||
  '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
