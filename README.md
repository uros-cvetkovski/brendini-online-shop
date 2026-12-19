# Brendini — online store

Online menswear store (T-shirts, polos, shirts, trousers, jeans, turtlenecks, quarter-zips,
sweaters, belts) with an admin panel. Project for the course *Distributed Computing Services*
(Distribuirani računarski servisi).

**Live site:** https://brendini.netlify.app (admin panel: https://brendini.netlify.app/admin)

- Frontend: React + Vite (`frontend/`)
- Backend: Azure Functions, Python 3.12 + `mssql-python` (`backend/`)
- Database: Azure SQL (`database/schema.sql`, `database/seed.sql`)
- Images: Azure Blob Storage (container `product-images`), uploaded from the admin panel
- Hosting: Netlify, built and deployed automatically on every push to `main`
- Admin panel: `/admin` — Auth0 login;
  without Auth0 settings (local development) it asks for the admin key `ADMIN_API_KEY`

## Running

API (terminal 1):

```bash
cd backend
python3.12 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp local.settings.example.json local.settings.json   # fill in AZURE_SQL_CONNECTIONSTRING
func start
```

Site (terminal 2):

```bash
cd frontend
npm install
npm run dev
```

The site runs at http://localhost:5173, the API at http://localhost:7071/api

**Optional — local database and Blob Storage in Docker** (instead of Azure SQL and Storage, for offline
development; Docker also starts Azurite, and `local.settings.json` then uses
`"AZURE_STORAGE_CONNECTIONSTRING": "UseDevelopmentStorage=true"`):
`cp .env.example .env` (set the password), `docker compose up -d`, then run `schema.sql` and `seed.sql`
on `localhost,1433` and set this in `local.settings.json`:
`Server=localhost,1433;Database=brendini;UID=sa;PWD=<password>;Encrypt=yes;TrustServerCertificate=yes;`

## Deployment

- **Site (Netlify):** [`netlify.toml`](netlify.toml) builds `frontend/` (`npm run build`) and publishes
  `frontend/dist` on every push to `main`. The build needs the environment variables `VITE_API_URL`,
  `VITE_AUTH0_DOMAIN`, `VITE_AUTH0_CLIENT_ID` and `VITE_AUTH0_AUDIENCE`; if one is missing, the build stops
  and the previous version stays online. Every page address is served `index.html`, so client-side routes
  (`/product/...`, `/admin`) also work after a reload.
- **API:** `cd backend && ./publish.sh <function-app-name>` (Azure Functions Core Tools, remote build).
  The site's address must be in the Function App's CORS list and in the Auth0 application's
  callback, logout and web origin URLs.

### Why the site is not on Azure Static Web Apps

The project runs on an *Azure for Students* subscription. Its policy *Allowed resource deployment regions*
permits only Sweden Central, Denmark East, Austria East, Germany West Central and Switzerland North,
while Azure Static Web Apps can only be created in Central US, East US 2, West US 2, West Europe and East Asia.
With no region in common, creating the Static Web App fails with a policy violation, so the static site is
hosted on Netlify. Everything the site talks to — Azure Functions, Azure SQL and Blob Storage (Sweden Central)
and Auth0 — is unchanged.
