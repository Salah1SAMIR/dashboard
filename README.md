# MedSync — Healthcare Clinic Management Platform

A complete, production-ready healthcare ERP with a real backend, a real database, and a fully working multi-page frontend.

- **Backend**: Node.js + Express (REST API)
- **Database**: JSON-file-based persistent storage (`server/data.json`, auto-created on first run) with full Create / Read / Update / Delete
- **Seed data**: 300–500 realistic generated records per section — patients, doctors, clinics, appointments, invoices, inventory, medical records
- **Frontend**: multi-page (not a SPA) — every sidebar link and button opens its own real, working HTML page wired to the API

## Quick start (local)

Requires [Node.js](https://nodejs.org) v18 or newer.

```bash
npm install      # install dependencies
npm run seed     # generate demo data (run once)
npm start        # start the server
```

Open **http://localhost:3000** in your browser.

## Demo login
- Email: `admin@medsync.app`
- Password: `admin123`

> **Note:** Authentication in this project is demo-grade — credentials are matched client-side against the `/api/users` collection with no hashing, sessions, or tokens. This is intentional for a self-contained demo/prototype; do not reuse this auth approach for a real production system handling real patient data.

## Deploy it online for free

**Render.com (recommended)**
1. Push this repository to GitHub.
2. Go to [render.com](https://render.com) → New → Web Service → connect your repo.
3. Build command: `npm install && npm run seed`
4. Start command: `npm start`
5. Render gives you a public URL (e.g. `https://your-app-name.onrender.com`).

**Railway.app**
1. Push to GitHub.
2. [railway.app](https://railway.app) → New Project → Deploy from GitHub repo.
3. Railway auto-detects Node.js and runs `npm install` + `npm start`.
4. Run `npm run seed` once from the Railway shell after the first deploy.

**Your own server / VPS**
1. Clone the repo, run `npm install && npm run seed`.
2. Use `pm2 start server/index.js` to keep it running, with nginx as a reverse proxy for a custom domain.

## Re-seeding data
To wipe and regenerate a fresh batch of demo data:
- In-app: **Settings → Data tab → Re-seed Demo Data**, or
- Terminal: `npm run seed`

## Project structure

```
medsync/
├── .gitignore
├── package.json
├── README.md
├── server/
│   ├── index.js      → Express app: API routes, stats endpoint, static file serving
│   ├── db.js         → JSON-file database layer (CRUD primitives)
│   ├── crud.js       → generic REST CRUD router factory (used by every collection)
│   └── seed.js       → generates 300-500 demo records per section
└── public/
    ├── index.html    → landing page
    ├── css/
    │   └── main.css  → shared design system (variables, layout, components)
    ├── js/
    │   └── core.js   → shared API client + sidebar/topbar layout injector
    └── pages/
        ├── dashboard.html
        ├── patients.html
        ├── doctors.html
        ├── clinics.html
        ├── appointments.html
        ├── records.html
        ├── billing.html
        ├── inventory.html
        ├── analytics.html
        ├── crm.html
        ├── reports.html
        ├── notifications.html
        ├── settings.html
        ├── login.html
        └── register.html
```

`server/data.json` is generated automatically on first run and is excluded from git via `.gitignore` — each deployment starts fresh from `npm run seed`.

## API reference

Every collection below supports the full REST CRUD set:

```
GET    /api/<collection>            list (supports ?search=&page=&limit=&sort=&status=&department=)
GET    /api/<collection>/:id        get one
POST   /api/<collection>            create
PUT    /api/<collection>/:id        update
DELETE /api/<collection>/:id        delete
```

Collections: `patients`, `doctors`, `clinics`, `appointments`, `invoices`, `inventory`, `records`, `notifications`, `users`

Additional endpoints:
```
GET  /api/stats          dashboard summary (totals, revenue, occupancy, department load)
POST /api/_reseed        wipes and regenerates all demo data
```
