# ShopDesk — Backend

**Author:** Manish Thakur  
**Assessment:** Ethara Inventory & Order Management System

REST API built with FastAPI. Handles products, customers, and orders. Stock is checked and reduced when an order is placed; totals are calculated on the server.

## How I run it locally

```bash
py -3.12 -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

Pick interpreter `.venv\Scripts\python.exe` in Cursor if imports show warnings.

## Docker

```bash
docker pull ghcr.io/12347manish/shopdesk-api:latest
# or build locally:
docker build -t shopdesk-api .
docker run -p 8000:8000 -e DATABASE_URL=postgresql://user:pass@host:5432/db shopdesk-api
```

**Docker Hub:** https://hub.docker.com/r/manishthakur/shopdesk-api  
**GHCR image:** `ghcr.io/12347manish/shopdesk-api:latest`  
**GitHub:** https://github.com/12347manish/shopdesk-api

## Live API (Vercel)

- **API base:** https://inventory-backend-lake.vercel.app
- **Swagger:** https://inventory-backend-lake.vercel.app/docs
- **Health:** https://inventory-backend-lake.vercel.app/health

## Render deploy (optional)

1. Push this repo to GitHub (`inventory-backend`).
2. Render → New Blueprint → connect repo → apply `render.yaml`.
3. After frontend is live, set `CORS_ORIGINS` to the Vercel URL.

## Endpoints

- `GET /health` — uptime check for Render
- `GET /dashboard` — counts + low-stock list (threshold = 10 units)
- `/products`, `/customers`, `/orders` — full CRUD as per spec

## Env vars

| Name | Purpose |
|------|---------|
| `DATABASE_URL` | Postgres connection string |
| `CORS_ORIGINS` | Frontend URL(s), comma-separated |

See `DESIGN_NOTES.md` for why I structured things this way.
