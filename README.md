# Miguel The Collector — Website

Collectibles marketplace featuring authenticated sports memorabilia, cards, jerseys, comics and more.

## What's included

- Responsive desktop and mobile storefront (`index.html`)
- Product collection with categories, sorting, and search
- Product detail modal with authentication info
- Shopping cart saved in the browser
- AI-style market value section and demo analyzer
- Live-show section
- **Add Item form** (`/add-item`) — upload images to Supabase Storage and save items

---

## Supabase setup (do this when you're ready)

### 1. Create a Supabase project

1. Go to [https://supabase.com](https://supabase.com) and sign in.
2. Click **New project**, give it a name, choose a region, and create it.

### 2. Create the storage bucket

1. In your project dashboard, go to **Storage**.
2. Click **New bucket**, name it `item-images` (or your preferred name), and set it to **Public**.

### 3. Create the items table

Run the following SQL in **SQL Editor → New query**:

```sql
CREATE TABLE items (
  id          BIGSERIAL PRIMARY KEY,
  title       TEXT        NOT NULL,
  description TEXT,
  price       NUMERIC(10,2) NOT NULL,
  category    TEXT,
  image_url   TEXT,
  image_path  TEXT,
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- Allow public reads (for the storefront)
ALTER TABLE items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read" ON items FOR SELECT USING (true);
```

### 4. Get your API keys

In your project dashboard go to **Settings → API** and copy:

| Key | Where to use |
|-----|-------------|
| Project URL | `SUPABASE_URL` |
| `anon` public key | `SUPABASE_ANON_KEY` |
| `service_role` secret key | `SUPABASE_SERVICE_ROLE_KEY` |

### 5. Set environment variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
# then edit .env with your real values
```

**On Vercel:** Go to Project Settings → Environment Variables and add each key there. Never commit `.env` to git.

---

## Running locally

```bash
npm install
vercel dev          # starts local dev server with API routes
# — or —
python3 -m http.server 8000   # static-only mode (no API routes)
```

Visit `http://localhost:3000` (Vercel dev) or `http://localhost:8000` (static only).

## Deploying to Vercel

```bash
vercel              # first deploy
vercel --prod       # subsequent deploys
```

Make sure the environment variables listed in `.env.example` are added in your Vercel project settings before deploying.

---

## File overview

| File / Folder | Purpose |
|---|---|
| `index.html` | Main storefront page |
| `app.js` | Storefront JavaScript (categories, cart, modal) |
| `styles.css` | Site-wide styles |
| `add-item.html` | Admin form — add a new item with image upload |
| `add-item.js` | Browser JS for the Add Item form |
| `api/upload.js` | Serverless function — secure image upload to Supabase Storage |
| `api/items.js` | Serverless function — list and create items |
| `lib/supabaseAdmin.js` | Server-side Supabase client (service role key) |
| `lib/supabaseClient.js` | Browser Supabase client helper (for future framework use) |
| `data/items.json` | Seed / local fallback item data |
| `.env.example` | Environment variable template |

---

## Important notes

- `SUPABASE_SERVICE_ROLE_KEY` is **server-side only** — never expose it in the browser or commit it to git.
- The service role key is used exclusively in `api/upload.js` and `api/items.js`.
- Market value numbers are demo data. Connect a real pricing API for production.

## Brand customization

Replace:
- Product demo data in `app.js` and `data/items.json`
- Social/live links in `index.html`
- Logo initials and brand text
- Schedule, contact details, and policies
