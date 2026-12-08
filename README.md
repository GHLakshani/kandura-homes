# Kandura Homes – Real Estate Listings

A full-stack property listings website for a fictional Sri Lankan real estate agency.

- **Frontend:** React 18 + Vite (`client/`)
- **Backend:** Node.js + Express REST API (`server/`)

All listings, agents and prices are sample data.

## Features
- Home page with hero search (buy/rent, city, property type) and featured listings
- Listings page with keyword search, filters (type, city, price, bedrooms) and sorting, run on the server
- Property detail page with key facts, features, agent enquiry form and a loan (mortgage) calculator
- Saved properties (favourites), remembered in the browser
- Agent dashboard: KPIs, listings table with status changes and delete, enquiries inbox, add-listing form
- Data saved by the API to a JSON file, so changes survive a restart
- Property photo galleries (main photo, arrows, thumbnails), responsive down to 360px, light and dark mode

## Project structure
```
kandura-homes/
├── client/              React app (Vite)
│   ├── src/App.jsx      pages and components
│   ├── src/api.js       calls to the REST API
│   └── vite.config.js   proxies /api to the server in development
├── server/              Node.js / Express API
│   ├── src/index.js     app setup; serves client/dist in production
│   ├── src/routes.js    REST endpoints and validation
│   ├── src/db.js        JSON-file storage (server/data/db.json)
│   └── src/seed.js      sample listings, agents and enquiries
└── package.json         npm workspaces + scripts for both
```

## Run locally
Requires Node.js 18 or newer.

```bash
npm install          # installs client and server
npm run dev          # API on http://localhost:5000, web app on http://localhost:5173
```

Production:
```bash
npm run build        # builds the React app into client/dist
npm start            # Express serves the API and the built app on http://localhost:5000
```

Reset the data to the sample listings: `npm run reset-db`.

## API
| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/meta` | Cities, property types and agents |
| GET | `/api/listings` | Listings. Query: `q`, `purpose` (Sale/Rent), `type`, `city`, `min`, `max`, `beds`, `sort` (newest/low/high/size), `includeSold=1` |
| GET | `/api/listings/:id` | One listing |
| POST | `/api/listings` | Create a listing (`title`, `type`, `purpose`, `city`, `price`, `beds`, `baths`, `size`, `land`) |
| PATCH | `/api/listings/:id` | Update `status` (Active/Pending/Sold) or `featured` |
| DELETE | `/api/listings/:id` | Delete a listing |
| GET | `/api/enquiries` | All enquiries, newest first |
| POST | `/api/enquiries` | Send an enquiry (`listingId`, `name`, `email`, `message`) |

`min` and `max` are in LKR millions for sale listings and LKR thousands per month for rentals.

## Configuration
| Variable | Where | Default | Purpose |
| --- | --- | --- | --- |
| `PORT` | server | `5000` | API port |
| `DB_FILE` | server | `server/data/db.json` | Path of the JSON data file |
| `VITE_API_URL` | client (build time) | empty (same origin) | API base URL when it is hosted separately |

## Deploy
- **One service** (Render, Railway, a VPS): build command `npm install && npm run build`, start command `npm start`.
- **Split**: deploy `server/` as a Node service and `client/` on Vercel or Netlify with `VITE_API_URL` set to the API's URL.

The dashboard has no login yet; add authentication before using it with real data.

## Photo credits
Property photos are from [Unsplash](https://unsplash.com) and used under the [Unsplash License](https://unsplash.com/license). They are stock photos and do not show the actual listed properties.
