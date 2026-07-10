'use strict';

/**
 * api/items.js — Vercel Serverless Function
 *
 * GET  /api/items        — list all items (Supabase DB, falls back to data/items.json)
 * POST /api/items        — create a new item  (Supabase DB required)
 *
 * Expected POST body (JSON):
 *   { title, description, price, category, imageUrl, imagePath }
 */

const path = require('path');
const fs = require('fs');
const { getAdminClient } = require('../lib/supabaseAdmin');

const ITEMS_FILE = path.join(process.cwd(), 'data', 'items.json');

function readLocalItems() {
  try {
    const raw = fs.readFileSync(ITEMS_FILE, 'utf8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

/**
 * Returns true if the given value is a valid non-negative price.
 * @param {unknown} value
 * @returns {boolean}
 */
function isValidPrice(value) {
  if (value === undefined || value === null || value === '') return false;
  const n = Number(value);
  return !isNaN(n) && n >= 0;
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN || '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // ── GET: list items ────────────────────────────────────────────────────────
  if (req.method === 'GET') {
    try {
      const supabase = getAdminClient();
      const { data, error } = await supabase
        .from('items')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return res.status(200).json({ items: data });
    } catch {
      // Supabase not configured yet — serve seed data
      return res.status(200).json({ items: readLocalItems(), source: 'local' });
    }
  }

  // ── POST: create item ──────────────────────────────────────────────────────
  if (req.method === 'POST') {
    let rawBody = '';
    for await (const chunk of req) rawBody += chunk;

    let body;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return res.status(400).json({ error: 'Invalid JSON body.' });
    }

    const { title, description, price, category, imageUrl, imagePath } = body;

    // Validation
    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ error: '"title" is required.' });
    }
    const numericPrice = Number(price);
    if (!isValidPrice(price)) {
      return res.status(400).json({ error: '"price" must be a non-negative number.' });
    }

    const newItem = {
      title: title.trim(),
      description: typeof description === 'string' ? description.trim() : '',
      price: numericPrice,
      category: typeof category === 'string' && category.trim() ? category.trim() : 'Collectibles',
      image_url: imageUrl || null,
      image_path: imagePath || null,
    };

    try {
      const supabase = getAdminClient();
      const { data: inserted, error } = await supabase
        .from('items')
        .insert(newItem)
        .select()
        .single();

      if (error) throw error;
      return res.status(201).json({ item: inserted });
    } catch (err) {
      // Supabase not configured — return item payload with a clear warning
      return res.status(201).json({
        item: { id: Date.now(), ...newItem, created_at: new Date().toISOString() },
        warning:
          'Supabase is not yet configured. The item was not persisted. ' +
          'Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY, then create the "items" table to enable persistence.',
      });
    }
  }

  return res.status(405).json({ error: 'Method not allowed.' });
};
