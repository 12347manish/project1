# ShopDesk — Frontend

**Author:** Manish Thakur

React UI for the inventory assignment. Talks to the FastAPI backend over REST.

## Run locally

```bash
npm install
copy .env.example .env
npm run dev
```

App opens at http://localhost:5173 — set `VITE_API_URL` to your backend.

## Deployed

- **Frontend:** https://inventory-frontend-red-six.vercel.app
- **API:** https://inventory-backend-lake.vercel.app (`VITE_API_URL` set on Vercel)

```bash
vercel deploy --prod --yes --env VITE_API_URL=https://inventory-backend-lake.vercel.app
```

## What I built in the UI

- Dashboard with stat cards and low-stock table
- Product form with edit mode + **search by name or SKU** (my extra filter)
- Customer and order pages with inline validation messages
- Sidebar layout that collapses on mobile

See `DESIGN_NOTES.md` for UI choices.
