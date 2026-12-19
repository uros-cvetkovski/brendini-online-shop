# Brendini — online store

Online menswear store (T-shirts, polos, shirts, trousers, jeans, turtlenecks, quarter-zips,
sweaters, belts) with an admin panel. Project for the course *Distributed Computing Services*
(Distribuirani računarski servisi).

**Live site:** https://brendini.netlify.app (admin panel: https://brendini.netlify.app/admin)

| Part | Technology | Where |
|---|---|---|
| Site (shop + admin panel) | React 19, Vite, React Router | `frontend/` — hosted on Netlify |
| API | Azure Functions, Python 3.12, `mssql-python` | `backend/` — Function App, Sweden Central |
| Database | Azure SQL | `database/schema.sql`, `database/seed.sql` |
| Product images | Azure Blob Storage, container `product-images` | uploaded from the admin panel |
| Admin login | Auth0 (OAuth 2.0 / OpenID Connect, JWT access tokens) | `frontend/src/admin`, `backend/shared/auth.py` |
| Code and CI/CD | GitHub + Netlify (build and deploy on every push to `main`) | `netlify.toml` |

## Features

- **Shop:** categories, colour / size / price filters and sorting, product pages with photos per colour,
  stock per size, Serbian and English (SR / EN switch).
- **Cart and checkout:** the cart is kept in the browser; the order form is checked in the browser and again
  on the server; cash on delivery; free shipping from 10,000 RSD (otherwise 450 RSD); a confirmation page
  with the order number and status.
- **Admin panel (`/admin`, SR / EN):** create, edit, hide and delete products; colours; photo upload to Blob
  Storage (main photo, order, delete); stock per size; orders with status changes (`new` → `confirmed` →
  `shipped` → `delivered`, or `cancelled`, which puts the items back into stock).

## Architecture

```mermaid
flowchart LR
    U([Customer / admin<br/>browser])
    subgraph Netlify
        S[Static site<br/>React build, CDN, HTTPS]
    end
    subgraph Azure["Azure — Sweden Central"]
        F[Function App<br/>brendini-api-uc<br/>18 HTTP functions]
        D[(Azure SQL<br/>brendini-db)]
        B[(Blob Storage<br/>product-images)]
        I[Application Insights<br/>logs]
    end
    A[Auth0<br/>admin login]
    G[GitHub<br/>brendini-online-shop]

    G -- push to main --> S
    U -- loads the site --> S
    U -- "fetch /api/... (CORS)" --> F
    U -- photos --> B
    U -- login, access token --> A
    F -- SQL queries, transactions --> D
    F -- upload / delete photos --> B
    F -- verifies JWT with public keys --> A
    F -. telemetry .-> I
```

- The **site** is static (HTML, JavaScript, CSS). The browser downloads it from Netlify and then calls the
  API directly. The API address and the Auth0 settings are built in at build time (`VITE_*` variables).
- The **API** is serverless: each HTTP route is an Azure Function. It is the only part that talks to the
  database, and the connection string is read from the Function App's environment variables, never from code.
- **Photos** are read by the browser straight from Blob Storage (public read for blobs). Uploads go through
  the API, so the storage account key never reaches the browser.
- The **admin** logs in on Auth0's page and receives a signed JWT access token. Every admin request sends it
  as `Authorization: Bearer …`; the function checks the signature (Auth0's public keys), issuer, audience,
  expiry and the `manage:shop` permission.

### Order flow

1. `POST /api/orders` with the cart lines and the customer's details.
2. The function checks the input, then in **one database transaction** reads the prices and stock with
   `UPDLOCK` (two orders cannot sell the same last piece), lowers the stock, and writes `orders` and
   `order_items` (with a copy of the name, colour and price, so old orders stay correct).
3. On any error the transaction is rolled back; otherwise the response has the order's public id
   (a GUID, used in the confirmation link) and its number (`BR-000123`).

## API

Public (no login):

| Method | Route | Returns |
|---|---|---|
| GET | `/api/catalog` | categories, colours and all active products (one request for the shop) |
| GET | `/api/categories` | categories |
| GET | `/api/products` | active products (`?category=`) |
| GET | `/api/products/{slug}` | one product with colours, photos and stock |
| POST | `/api/orders` | creates an order |
| GET | `/api/orders/{publicId}` | order confirmation |

Admin (`Authorization: Bearer <Auth0 access token>` with the `manage:shop` permission; `401` without a valid
token, `403` without the permission). Under `/api/manage/...`, because Azure Functions reserves `/admin`:

| Method | Route | Does |
|---|---|---|
| GET | `/manage/check`, `/manage/meta` | login check; categories, colours, sizes and statuses for the forms |
| GET, POST | `/manage/products` | list (also hidden products) / create |
| GET, PUT, DELETE | `/manage/products/{id}` | read / update / delete a product |
| POST | `/manage/products/{id}/colors` | add a colour to a product |
| DELETE | `/manage/product-colors/{id}` | remove a colour (with its photos and stock) |
| PUT | `/manage/product-colors/{id}/variants` | stock per size |
| POST | `/manage/product-colors/{id}/images` | upload a photo (JPG, PNG or WebP, up to 5 MB, content checked) |
| DELETE | `/manage/images/{id}` | delete a photo (also from Blob Storage) |
| POST | `/manage/images/{id}/first` | make a photo the main one |
| GET | `/manage/orders` | orders (`?status=`) |
| PUT | `/manage/orders/{id}` | change the status |

## Database

`categories`, `colors`, `products`, `product_colors` (a product in a colour), `product_images` (photos of a
product colour), `product_variants` (size + stock), `orders`, `order_items`, and the view `v_inventory`
(stock per product, colour and size). Every product name and description is stored in Serbian and English
(`name_sr`, `name_en`, …).

## Project structure

```
backend/
  function_app.py        registers the function blueprints
  functions/             HTTP routes (catalog.py, orders.py, admin.py)
  services/              business logic and SQL (catalog, orders, admin)
  shared/                database connection, Blob Storage, JWT check, JSON responses, settings
  scripts/               upload_images.py — moves the original photos to Blob Storage
  publish.sh             publishes the API to the Function App
database/                schema.sql (tables, view) and seed.sql (starting catalogue)
frontend/
  src/pages/             shop pages (home, shop, product, cart, checkout, order)
  src/admin/             admin panel (lazy-loaded, with the Auth0 SDK)
  src/cart/, src/catalog/, src/i18n/   cart, catalogue loading, SR / EN texts
  public/                photos, favicon, link preview image
netlify.toml             site build, routing and headers on Netlify
docker-compose.yml       optional local SQL Server and Azurite (Blob Storage emulator)
```

## Security

- No secrets in the repository: `backend/local.settings.json` and `.env` files are ignored by git; only
  `*.example` files with placeholders are committed. On Azure the secrets are Function App environment variables.
- The site gets no database or storage keys; everything goes through the API.
- CORS on the Function App allows only the site's addresses; Auth0 redirects only to registered addresses.
- Admin routes need a valid Auth0 token with the `manage:shop` permission (RS256 signature, issuer,
  audience and expiry are checked).
- SQL queries use parameters (`?`), never string concatenation. Uploads are checked by size and by file content.

## Running locally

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
cp .env.example .env    # API address; fill in the Auth0 values, or delete those lines to use the admin key
npm run dev
```

The site runs at http://localhost:5173, the API at http://localhost:7071/api. Without Auth0 settings the
admin panel asks for the admin key `ADMIN_API_KEY` from `local.settings.json` (local development only).

**Optional — local database and Blob Storage in Docker** (instead of Azure SQL and Storage, for offline
development; Docker also starts Azurite, and `local.settings.json` then uses
`"AZURE_STORAGE_CONNECTIONSTRING": "UseDevelopmentStorage=true"`):
`cp .env.example .env` (set the password), `docker compose up -d`, then run `schema.sql` and `seed.sql`
on `localhost,1433` and set this in `local.settings.json`:
`Server=localhost,1433;Database=brendini;UID=sa;PWD=<password>;Encrypt=yes;TrustServerCertificate=yes;`

## Deployment

- **Site (Netlify):** [`netlify.toml`](netlify.toml) builds `frontend/` (`npm run build`) and publishes
  `frontend/dist` on every push to `main` that changes the site (pushes that only change other folders are
  skipped). The build needs the environment variables `VITE_API_URL`, `VITE_AUTH0_DOMAIN`,
  `VITE_AUTH0_CLIENT_ID` and `VITE_AUTH0_AUDIENCE`; if one is missing, the build stops and the previous
  version stays online. Every page address is served `index.html`, so client-side routes
  (`/product/...`, `/admin`) also work after a reload.
- **API:** `az login`, then `cd backend && ./publish.sh <function-app-name>`. The script downloads the Linux
  packages for Python 3.12 locally and publishes them with Azure Functions Core Tools (`--no-build`).
  The site's address must be in the Function App's CORS list and in the Auth0 application's
  callback, logout and web origin URLs.

### Why the site is not on Azure Static Web Apps

The project runs on an *Azure for Students* subscription. Its policy *Allowed resource deployment regions*
permits only Sweden Central, Denmark East, Austria East, Germany West Central and Switzerland North,
while Azure Static Web Apps can only be created in Central US, East US 2, West US 2, West Europe and East Asia.
With no region in common, creating the Static Web App fails with a policy violation, so the static site is
hosted on Netlify. Everything the site talks to — Azure Functions, Azure SQL and Blob Storage (Sweden Central)
and Auth0 — is unchanged.
