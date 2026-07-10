<<<<<<< HEAD
# Miguel The Collector — Website MVP

This is a working front-end website prototype for your collectibles business.

## Included

- Responsive desktop and mobile design
- Product collection with categories and sorting
- Product detail modal
- Shopping cart saved in the browser
- Authentication information for each item
- AI-style market value section
- Demo market analyzer
- Live-show section
- Search function

## Important

The market value numbers in this prototype are demo numbers. A production version needs a real data source and backend before it can claim current market pricing.

## How to open it

1. Unzip the folder.
2. Open `index.html` in a browser.

For best results, run a simple local server:

```bash
python3 -m http.server 8000
```

Then visit:

```text
http://localhost:8000
```

## What to connect next

1. Real product photos and inventory
2. Stripe or Shopify checkout
3. Admin dashboard
4. Supabase database
5. User accounts
6. Approved sold-price data/API
7. AI pricing service
8. Certificate verification links
9. Whatnot and Instagram links
10. Domain name and hosting

## Recommended production architecture

- Frontend: Next.js
- Database/Auth/Storage: Supabase
- Payments: Stripe
- AI analysis: OpenAI API
- Hosting: Vercel
- Images: Supabase Storage or Cloudinary

## Brand customization

Replace:
- Product demo data in `app.js`
- Social/live links in `index.html`
- Logo initials and brand text
- Schedule, contact details and policies
