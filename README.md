# RealyticsNZ

Property market insights for Auckland, New Zealand.

**Live site:** [realytics.nz](https://realytics.nz)

RealyticsNZ is a personal side project that collects publicly available residential property listings, stores them in a database, and presents them through a web app with search, maps, a mortgage calculator and Tableau dashboards. The scope is currently limited to residential housing in Auckland, and data is refreshed weekly.

> **Data notice:** The listing data shown on the site is not owned by this project. It is collected from publicly available real estate websites through automated processes.

## Features

- **Home** – latest house sales, sales counts and featured property images
- **Properties** – search and filter properties by district and suburb, with an interactive map (Leaflet + Stats NZ statistical-area boundaries)
- **Buying Power** – a house mortgage calculator
- **Analytics** – embedded Tableau dashboards, authenticated with a Tableau Connected App
- **About** – project background and a contact form

On the roadmap: an AI property assistant and historical trend analytics.

## How it fits together

```
 Python scraper ──(API key)──▶ Express API ──▶ PostgreSQL
 (Selenium)                        ▲
                                   │  REST + Tableau JWT
                     React frontend (Vite) ──▶ Tableau Cloud (embedded views)
```

1. The **scraper** crawls listing pages, extracts property details, prices and capital values, matches each address to a suburb, and writes everything through the API.
2. The **backend** is an Express API backed by PostgreSQL. Write endpoints are protected by an `x-api-key` header. Public read endpoints serve the frontend, and one endpoint issues short-lived JWTs for embedding Tableau views.
3. The **frontend** is a React single-page app that reads from the API and embeds the Tableau dashboards.

## Repository structure

```
.
├── backend/            Express API (Node.js, ES modules)
│   ├── api/index.js    Vercel serverless entry point
│   ├── src/
│   │   ├── app.js      Server entry point and route registration
│   │   ├── config/     DB connection and schema scripts (PostgreSQL / MSSQL)
│   │   ├── controllers/
│   │   ├── middlewares/  API-key authentication
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/   Tableau Connected App JWT generation
│   │   └── validators/ Request validation (yup)
│   └── scripts/        Utility scripts (e.g. API key generation)
├── frontend/           React 19 + Vite + Tailwind CSS
│   └── src/
│       ├── pages/      Home, Properties, BuyingPower, Analytics, About
│       ├── components/
│       └── layout/
├── scraper/            Python + Selenium data collection
└── tableau/            Tableau workbook (RealyticsNZ.twbx)
```

## Tech stack

| Layer     | Technologies |
|-----------|--------------|
| Frontend  | React 19, Vite, React Router, Tailwind CSS, Leaflet / React-Leaflet, Recharts, Chart.js, EmailJS, Google Analytics (GA4) |
| Backend   | Node.js 22, Express 5, PostgreSQL (`pg`), yup, jsonwebtoken |
| Scraper   | Python 3, Selenium, BeautifulSoup, requests, Google Geocoding API |
| Analytics | Tableau Cloud (Connected App embedding) |
| Hosting   | Vercel (frontend and backend), Azure App Service (backend, via GitHub Actions) |

## Getting started

### Prerequisites

- Node.js 22+
- Python 3.10+ and Google Chrome (for Selenium)
- A PostgreSQL database
- Optional: a Tableau Cloud site with a Connected App, for the Analytics page

### 1. Database

Create the tables using the script in [backend/src/config/db_create_psql.txt](backend/src/config/db_create_psql.txt).

### 2. Backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=1433

# PostgreSQL
DB_HOST=
DB_PORT=5432
DB_NAME=
DB_USER=
DB_PASSWORD=

# Key the scraper sends in the x-api-key header
SCRAPER_API_KEY=

# Tableau Connected App (only needed for the Analytics page)
TABLEAU_VIEW_URL=
TABLEAU_CONNECTED_APP_CLIENT_ID=
TABLEAU_CONNECTED_APP_SECRET_ID=
TABLEAU_CONNECTED_APP_SECRET_VALUE=
TABLEAU_VIEWER_USERNAME=
```

Run it:

```bash
npm run dev     # with nodemon
npm start       # plain node
```

The API listens on `http://localhost:1433` by default.

### 3. Frontend

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:1433
```

Run it:

```bash
npm run dev       # development server
npm run build     # production build, output to frontend/build
npm run preview   # serve the production build locally
```

### 4. Scraper

```bash
cd scraper
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Create `scraper/.env`:

```env
SCRAPER_API_BASE_URL=http://localhost:1433
SCRAPER_API_KEY=          # must match the backend's SCRAPER_API_KEY
GOOGLE_CLOUD_API_KEY=     # used for suburb geocoding
```

Run it:

```bash
python realEstate_main.py
```

The scraper reads suburb boundaries from `backend/public/data/statistical-area-2025.geojson`, so run it from inside the `scraper/` folder.

## API overview

All routes are prefixed with `/api`. 🔒 means the route requires the `x-api-key` header.

| Method | Route | Description |
|--------|-------|-------------|
| GET  | `/property/suburbs` | Distinct suburbs |
| GET  | `/property/districts` | Distinct districts |
| GET  | `/property/suburbsfromdistricts` 🔒 | Suburbs in the given districts |
| POST | `/property/search` | Search properties with filters |
| GET  | `/property/latesthousesales` | 20 most recent house sales |
| GET  | `/property/salescount` | Sales count |
| GET  | `/property/randomimages` | Random property images |
| GET  | `/property/alladdresses` | All property addresses |
| GET  | `/property/searchid` 🔒 | Find a property ID by address and floor area |
| GET  | `/property/searchidbyurl` 🔒 | Find a property ID by listing URL |
| POST | `/property` 🔒 | Create a property |
| PATCH | `/property/:id/url` 🔒 | Update a listing URL |
| PATCH | `/property/:id/details` 🔒 | Update property details |
| PATCH | `/property/:id/geojsonsuburb` 🔒 | Update the matched suburb |
| POST | `/propertyprice` 🔒 | Add a price record |
| GET  | `/propertyprice/:id` 🔒 | Price history for a property |
| POST | `/propertycv` 🔒 | Add a capital value record |
| PATCH | `/propertycv/:id` 🔒 | Update a capital value |
| GET  | `/propertycv/:id/date` 🔒 | Capital value date |
| POST | `/listinghistory` 🔒 | Add a listing history record |
| GET  | `/tableau/embed-info` | Tableau view URL and a short-lived embed token |

## Deployment

- **Frontend:** deployed to Vercel from `frontend/` (see [frontend/vercel.json](frontend/vercel.json)). Every route is rewritten to `index.html` for client-side routing.
- **Backend:** deployed to Vercel as a serverless function through [backend/api/index.js](backend/api/index.js) (see [backend/vercel.json](backend/vercel.json)). The GitHub Actions workflow in [.github/workflows/main_realyticsnz.yml](.github/workflows/main_realyticsnz.yml) also deploys the backend to Azure App Service on every push to `main`.

Set the same environment variables as in the `.env` files above in each hosting provider's settings.

## Contact

Feedback, bug reports and ideas are welcome. Use the contact form on the [About page](https://realytics.nz/about) or open an issue in this repository.
