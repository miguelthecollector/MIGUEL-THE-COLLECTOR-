'use strict';

/**
 * lib/supabaseAdmin.js
 *
 * Server-side Supabase client using the service role key.
 * ⚠️  NEVER import or expose this module in browser/client code.
 *
 * Usage (in API routes):
 *   const { getAdminClient } = require('../lib/supabaseAdmin');
 *   const supabase = getAdminClient();
 */

const { createClient } = require('@supabase/supabase-js');

/**
 * Returns a Supabase client with the service role key (bypasses Row Level Security).
 * Throws if the required environment variables are not set.
 * @returns {import('@supabase/supabase-js').SupabaseClient}
 */
function getAdminClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      'Supabase admin credentials not configured. ' +
        'Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your environment.'
    );
  }

  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

module.exports = { getAdminClient };
