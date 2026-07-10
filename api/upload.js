'use strict';

/**
 * api/upload.js — Vercel Serverless Function
 *
 * Accepts a multipart/form-data POST with an "image" field.
 * Validates file type and size, then uploads to Supabase Storage
 * using the service role key (server-side only).
 *
 * Returns: { url: string, path: string }
 */

const formidable = require('formidable');
const fs = require('fs');
const { getAdminClient } = require('../lib/supabaseAdmin');

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/gif', 'image/webp']);

/**
 * Extracts and sanitizes a file extension from the original filename.
 * Falls back to 'jpg' if the extension is missing or invalid.
 * @param {string|null|undefined} filename
 * @returns {string}
 */
function normalizeExtension(filename) {
  if (!filename) return 'jpg';
  const ext = filename.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '');
  return ext || 'jpg';
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN || '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  // Parse multipart form data
  const form = formidable({ maxFileSize: MAX_FILE_SIZE_BYTES });

  let files;
  try {
    [, files] = await form.parse(req);
  } catch (err) {
    const msg = String(err.message || err);
    if (msg.toLowerCase().includes('maxfilesize') || msg.toLowerCase().includes('size')) {
      return res.status(413).json({
        error: `File too large. Maximum allowed size is ${MAX_FILE_SIZE_BYTES / (1024 * 1024)} MB.`,
      });
    }
    return res.status(400).json({ error: 'Could not parse upload: ' + msg });
  }

  const fileList = files.image;
  const file = Array.isArray(fileList) ? fileList[0] : fileList;

  if (!file) {
    return res.status(400).json({ error: 'No image provided. Send the file in the "image" field.' });
  }

  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    try { fs.unlinkSync(file.filepath); } catch (_) {}
    return res.status(415).json({
      error: `Unsupported file type "${file.mimetype}". Accepted: JPEG, PNG, GIF, WebP.`,
    });
  }

  // Build a unique storage path
  const bucket = process.env.SUPABASE_BUCKET || 'item-images';
  const storagePath = `items/${Date.now()}-${Math.random().toString(36).slice(2)}.${normalizeExtension(file.originalFilename)}`;

  let supabase;
  try {
    supabase = getAdminClient();
  } catch (err) {
    try { fs.unlinkSync(file.filepath); } catch (_) {}
    return res.status(503).json({ error: err.message });
  }

  let fileBuffer;
  try {
    fileBuffer = fs.readFileSync(file.filepath);
  } catch (err) {
    return res.status(500).json({ error: 'Could not read uploaded file.' });
  } finally {
    try { fs.unlinkSync(file.filepath); } catch (_) {}
  }

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(storagePath, fileBuffer, {
      contentType: file.mimetype,
      upsert: false,
    });

  if (uploadError) {
    return res.status(500).json({ error: 'Storage upload failed: ' + uploadError.message });
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(bucket).getPublicUrl(storagePath);

  return res.status(200).json({ url: publicUrl, path: storagePath });
};
