# Brendini — online store

Online menswear store (T-shirts, polos, shirts, trousers, jeans, turtlenecks, quarter-zips,
sweaters, belts) with an admin panel. Project for the course *Distributed Computing Services*
(Distribuirani računarski servisi).

- Frontend: React + Vite (`frontend/`)
- Backend: Azure Functions, Python 3.12 + `mssql-python` (`backend/`)
- Database: Azure SQL (`database/schema.sql`, `database/seed.sql`)
- Images: Azure Blob Storage (coming later; for now `frontend/public/images`)
- Admin login: Auth0 (coming later)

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

**Optional — local database in Docker** (instead of Azure SQL, for offline development):
`cp .env.example .env` (set the password), `docker compose up -d`, then run `schema.sql` and `seed.sql`
on `localhost,1433` and set this in `local.settings.json`:
`Server=localhost,1433;Database=brendini;UID=sa;PWD=<password>;Encrypt=yes;TrustServerCertificate=yes;`
