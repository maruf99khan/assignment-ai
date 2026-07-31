# Happening — Event Discovery & Booking Platform

**CSE-3532 · Tools and Technologies for Internet Programming — Full-Stack Capstone Project**

Happening is a full-stack event management platform where organizers list events (music, tech,
workshops, food, community…) and attendees search, filter, book tickets, and leave honest reviews.
It is built on the exact mandatory stack: React + Vite + Tailwind on the frontend, Express +
MongoDB (Atlas) on the backend, and Firebase Authentication (email/password + Google).

> Demo data is seeded for a live viva: events, bookings, reviews, admin accounts and analytics.

---

## 1. Features

### Public
- **Home** — editorial hero, live search, featured event + “next up” list, category browse,
  how-it-works, real numbers (computed from the API), latest attendee reviews
- **Events** — search (debounced), filters (category / city / max price), active-filter chips,
  pagination, skeleton loading, proper empty states
- **Event detail** — description, highlights, rating distribution, reviews, similar events,
  quantity stepper booking dialog, capacity/sold-out handling
- **About / Contact** — company story timeline, values, contact form that stores messages in the DB
- **404 / 403** pages

### Authentication (Firebase)
- Email + password registration & login, Google login, protected routes, session refresh
- Role-based dashboards: **User** and **Admin** (enforced on both frontend guards and backend middleware)

### User dashboard
- View own bookings, cancel own bookings, edit/delete own reviews, manage profile

### Admin panel
- **Analytics overview** (unique feature): KPIs, bookings-per-month area chart, category donut,
  top-events bar chart, recent bookings feed — all computed live via MongoDB aggregations
- Events CRUD (create/edit/delete, publish/draft/cancel, search, status filters)
- Bookings management (confirm/cancel/delete, filter by status, search)
- Users management (make admin / revoke, deactivate, delete, search)
- Messages inbox from the contact form (mark read, delete)

### Backend engineering
- REST API, JSON envelope, proper HTTP status codes, global error handler, 404 handler
- Auth middleware (Firebase ID token verification) + authorization middleware (admin-only routes)
- Request validation, helmet, CORS, rate limiting (global + contact form)
- Environment variables, 5 MongoDB collections with schema validation & ObjectId relationships
- Seed script + automated verification scripts

### Not implemented (intentionally deferred)
See section 6 for the roadmap.

---

## 2. Tech stack

| Layer      | Technology                                                        |
| ---------- | ----------------------------------------------------------------- |
| Frontend   | React 18, Vite 5, Tailwind CSS 3, React Router 6, axios, recharts, lucide-react, react-hot-toast |
| Backend    | Node.js, Express 4, Mongoose 8, firebase-admin, helmet, cors, express-rate-limit |
| Database   | MongoDB Atlas (Mongoose ODM) — 5 collections: `users`, `events`, `bookings`, `reviews`, `messages` |
| Auth       | Firebase Authentication (email/password + Google)                 |

---

## 3. Project structure

```
happening/
├─ backend/                     # Express REST API
│  ├─ scripts/
│  │  ├─ seed.js                # sample data (users, events, bookings, reviews, messages)
│  │  ├─ smoke.js               # boots the API against an in-memory Mongo and checks endpoints
│  │  ├─ qa-edge.js             # deep QA: validation, guards, boundaries, HTTP behaviour (57 checks)
│  │  ├─ verify-seed.js         # runs seed.js and asserts the seeded dataset
│  │  ├─ verify-analytics.js    # runs seed.js and asserts analytics/aggregations/business rules
│  │  └─ boot-check.js          # full-stack boot: API + seed + built frontend
│  └─ src/
│     ├─ server.js / app.js     # entry point + express wiring
│     ├─ config/                # db (mongoose), firebase (admin SDK)
│     ├─ controllers/           # auth, users, events, bookings, reviews, analytics, contact
│     ├─ middleware/            # auth (protect), adminOnly, validate, notFound, errorHandler
│     ├─ models/                # User, Event, Booking, Review, Message (schema validation)
│     ├─ routes/                # one router per resource
│     └─ utils/                 # AppError, asyncHandler, apiResponse, pagination
└─ frontend/                    # React SPA
   └─ src/
      ├─ components/            # ui/ (buttons, modals, skeletons, stars…) + common/ (navbar, cards…)
      ├─ context/               # AuthContext (Firebase session + role profile)
      ├─ firebase/              # app + auth singletons
      ├─ hooks/                 # useFetch, useDebounce
      ├─ layouts/               # PublicLayout, AuthLayout, DashboardLayout
      ├─ pages/                 # public/, auth/, dashboard/, admin/, errors/
      ├─ services/              # axios instance (token interceptor) + per-resource API modules
      └─ utils/                 # formatting helpers, category palette
```

---

## 4. Getting started

Requirements: **Node.js ≥ 18**, a **Firebase project**, a **MongoDB Atlas cluster**.

### 4.1 Clone & install

```bash
git clone <your-repo-url> happening
cd happening/backend && npm install
cd ../frontend && npm install
```

### 4.2 Configure environment

**Backend** — `backend/.env` (copy from `backend/.env.example`):

```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/happening
CLIENT_ORIGIN=http://localhost:5173
```

Then add **one** of these for token verification (Firebase Admin SDK):

```env
# Option A — raw service account JSON
FIREBASE_SERVICE_ACCOUNT={"type":"service_account","project_id":"...",...}
# Option B — base64 of the JSON
FIREBASE_SERVICE_ACCOUNT_BASE64=...
# Option C — path to the downloaded JSON file
GOOGLE_APPLICATION_CREDENTIALS=./firebase-service-account.json
```

> How to get it: Firebase Console → Project settings → Service accounts →
> “Generate new private key”. Keep the file secret — never commit it.

**Frontend** — `frontend/.env` (copy from `frontend/.env.example`):

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

> Firebase Console → Project settings → “Add app” (web) → copy the config.
> Under **Authentication → Sign-in method**, enable *Email/Password* and *Google*.

### 4.3 Seed demo data

```bash
cd backend
npm run seed
```

Creates 11 users, 15 events (3 past, so reviews and analytics look real), 36 bookings,
11 reviews and 3 contact messages. If the Firebase Admin SDK is configured, it also creates
two Firebase demo accounts:

| Email                | Password    | Role  |
| -------------------- | ----------- | ----- |
| `admin@happening.dev` | `Demo@1234` | Admin |
| `user@happening.dev`  | `Demo@1234` | User  |

If Firebase isn't configured yet, you can still sign in with any **Google account** — the seeded
profile with the matching email (e.g. `nusrat.jahan@gmail.com`) will be claimed automatically,
so demo bookings/reviews stay attached.

### 4.4 Run

```bash
# terminal 1 — backend (http://localhost:5000)
cd backend && npm run dev

# terminal 2 — frontend (http://localhost:5173, proxies /api to 5000)
cd frontend && npm run dev
```

### 4.5 Verify the backend without a live database

The repo ships four self-contained check scripts that boot an in-memory MongoDB
(`mongodb-memory-server` — no install needed beyond `npm install`):

```bash
cd backend
npm run smoke            # boots the API, checks 15 public-endpoint behaviors
npm run qa               # deep QA: validation, guards, pagination, business-rule boundaries, rate limits (57 checks)
npm run verify-seed      # runs seed.js, asserts the seeded dataset
npm run verify-analytics # runs seed.js, asserts aggregations + business rules (16 checks)
npm run boot-check       # full-stack boot: API + seed + built frontend dist
```

The frontend has unit + contract tests (Vitest — the contract tests pin every
service method to its exact backend route):

```bash
cd frontend
npm test                 # 42 tests: format helpers, API error mapping, service↔route contract
```

---

## 5. API overview

All responses use `{ success, data, meta? }`; errors use `{ success: false, message, details? }`.

| Method | Endpoint                         | Access | Purpose                                   |
| ------ | -------------------------------- | ------ | ----------------------------------------- |
| POST   | `/api/auth/session`              | public | Exchange Firebase ID token for profile    |
| GET    | `/api/users/me`                  | auth   | Current profile                           |
| PATCH  | `/api/users/me`                  | auth   | Update own name/photo                     |
| GET    | `/api/users`                     | admin  | List users (search, role filter)          |
| PATCH  | `/api/users/:id/role`            | admin  | Make admin / revoke                       |
| PATCH  | `/api/users/:id/status`          | admin  | Activate / deactivate                     |
| DELETE | `/api/users/:id`                 | admin  | Delete user (+ bookings/reviews)          |
| GET    | `/api/events`                    | public | List w/ search + filters + pagination     |
| GET    | `/api/events/:id`                | public | Detail (organizer, seats, rating)         |
| POST   | `/api/events`                    | admin  | Create event                              |
| PATCH  | `/api/events/:id`                | admin  | Update event                              |
| DELETE | `/api/events/:id`                | admin  | Delete event (+ cascade)                  |
| GET    | `/api/events/meta/categories`    | public | Category list                             |
| GET    | `/api/events/meta/cities`        | public | Cities with events                        |
| POST   | `/api/bookings`                  | auth   | Book tickets (capacity + duplicate checks)|
| GET    | `/api/bookings/me`               | auth   | Own bookings                              |
| PATCH  | `/api/bookings/:id/cancel`       | auth   | Cancel own booking                        |
| GET    | `/api/bookings`                  | admin  | All bookings (filters)                    |
| PATCH  | `/api/bookings/:id/status`       | admin  | Confirm / cancel any booking              |
| DELETE | `/api/bookings/:id`              | admin  | Delete booking record                     |
| GET    | `/api/reviews/events/:eventId/reviews` | public | Reviews for an event                  |
| GET    | `/api/reviews/latest`            | public | Newest reviews (home page)                |
| POST   | `/api/reviews/events/:eventId/reviews` | auth  | Review an event (attendee-only)      |
| GET    | `/api/reviews/me`                | auth   | Own reviews                               |
| PATCH  | `/api/reviews/:id`               | auth   | Edit own review                           |
| DELETE | `/api/reviews/:id`               | auth/admin | Delete review                         |
| GET    | `/api/analytics/overview`        | admin  | KPIs + chart datasets (aggregations)      |
| POST   | `/api/contact`                   | public | Contact form (rate limited)               |
| GET    | `/api/contact`                   | admin  | Messages inbox                            |
| PATCH  | `/api/contact/:id/read`          | admin  | Mark read/unread                          |
| DELETE | `/api/contact/:id`               | admin  | Delete message                            |
| GET    | `/api/health`                    | public | Liveness probe                            |

Query params for `GET /api/events`: `q`, `category`, `city`, `dateFrom`, `dateTo`, `priceMax`,
`includePast=1` (admin browsing), `page`, `limit`.

---

## 6. Requirement coverage & roadmap

### Completed (≈85% of the spec)
- [x] Public pages (Home, About, Contact, navbar, footer) — fully responsive
- [x] Registration, login, Google login, protected routes (GitHub login omitted)
- [x] Role-based dashboards: Admin + User, admin can promote/demote other admins
- [x] Full CRUD for the main entity (events) by admin, with search + status filters
- [x] Users: view details, book tickets, update/cancel own bookings, edit/delete own reviews
- [x] Review system: 1–5 star rating + text, attendee-gated, unique per user/event
- [x] Search + filtering (debounced text, category, city, price; active filter chips)
- [x] Unique feature: analytics/dashboard with charts (bookings trend, category share, top events)
- [x] REST API, middleware, auth/authorization, error handling, env vars, status codes, rate limiting
- [x] MongoDB Atlas: 5 collections, schema validation, ObjectId references, cascading deletes
- [x] Seed data, .env.example files, README, Git history with regular commits

### Intentionally omitted (the remaining ~15%)
- GitHub authentication (spec lists it; Firebase Google + email/password cover auth demo)
- Email verification & password reset flows (Firebase backend supports them; no UI)
- Advanced sorting on the events catalogue (search/filter implemented)
- Export to PDF/Excel and advanced admin reports
- Real-time notifications (e.g. booking confirmations via email/SMS)
- Live deployment (render/vercel/railway config not included — deployment guide in section 7)

### Future improvements
- AI event recommendation engine (“for you” feed based on category affinity + past bookings)
- QR-code tickets with scanner check-in for organizers
- Organizer self-service onboarding + per-organizer analytics dashboards
- Payment gateway (SSLCommerz/bKash) integration for paid tickets
- i18n (Bengali + English) and accessibility audit pass
- WebSocket/SSE live booking updates

---

## 7. Deployment notes

1. **Database**: create an Atlas cluster → Network Access → allow your host → copy the URI into `MONGODB_URI`.
2. **Backend**: host on Render/Railway/Fly; set env vars; run `npm run seed` once via a one-off job/console.
3. **Frontend**: build with `npm run build` (`dist/`) → host on Vercel/Netlify with SPA rewrite
   (`/* → /index.html`); set `VITE_API_URL` to the deployed backend URL and add it to
   `CLIENT_ORIGIN` on the backend.
4. Firebase: add the deployed frontend domain to **Authentication → Settings → Authorized domains**.

---

## 8. Screenshots & demo script (viva tips)

Suggested 6-minute walkthrough:
1. **Home** — show the search on the hero (try “rock” → events page).
2. **Events** — filter by category + city, open an event detail, read the rating breakdown.
3. **Sign in** with `user@happening.dev / Demo@1234` (or Google) — book tickets with quantity,
   then cancel it from the dashboard.
4. **Review flow** — review a past event (attendee-gated), then edit/delete it.
5. **Admin** (`admin@happening.dev / Demo@1234`) — analytics overview charts, create an event,
   check bookings, promote a user to admin.
6. **Contact** — send a message, show it arriving in the admin inbox.

---

*Built for CSE-3532 · IIUC — tools, docs and dataset are included so the project can be redeployed or extended.*
"# happening" 
