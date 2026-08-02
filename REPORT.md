# Happening — Event Discovery & Booking Platform

## Full-Stack Capstone Project Report

**Course:** CSE-3532 · Tools and Technologies for Internet Programming
**Institution:** International Islamic University Chittagong (IIUC)

---

| | |
|---|---|
| **Project Title** | Happening — Event Discovery & Booking Platform |
| **Course Code** | CSE-3532 |
| **Submitted By** | _____________________________ (Name) |
| **Student ID** | _____________________________ |
| **Section** | _____________________________ |
| **Submitted To** | _____________________________ |
| **Date** | _____________________________ |

---

## Table of Contents

1. [Abstract](#1-abstract)
2. [Introduction](#2-introduction)
   - 2.1 Background
   - 2.2 Problem Statement
   - 2.3 Objectives
   - 2.4 Scope
3. [Technology Stack](#3-technology-stack)
4. [System Architecture](#4-system-architecture)
5. [Database Design](#5-database-design)
6. [Feature Breakdown](#6-feature-breakdown)
7. [REST API Overview](#7-rest-api-overview)
8. [Security & Best Practices](#8-security--best-practices)
9. [Testing & Quality Assurance](#9-testing--quality-assurance)
10. [Screenshots](#10-screenshots)
11. [Challenges Faced & Solutions](#11-challenges-faced--solutions)
12. [Future Scope](#12-future-scope)
13. [Conclusion](#13-conclusion)
14. [References](#14-references)

---

## 1. Abstract

**Happening** is a full-stack event discovery and booking web application built as the capstone
project for CSE-3532. It connects **organizers** with **attendees**: organizers list events
across categories such as music, tech, workshops, food, and community, while attendees search,
filter, book tickets, and leave honest reviews after attending.

The platform is implemented on the exact stack mandated by the course: **React + Vite +
Tailwind CSS** on the frontend, **Express + MongoDB (Atlas)** on the backend, and **Firebase
Authentication** (email/password + Google) for identity. It features two role-based dashboards —
a **User dashboard** for managing personal bookings and reviews, and an **Admin panel** with a
unique live **analytics overview** (KPIs, booking trends, category share, top events) computed
via MongoDB aggregation pipelines.

The project ships with realistic seeded demo data, a 30+ endpoint REST API, and five automated
test suites (smoke tests, 57 deep-QA checks, seed/analytics verifiers, full-stack boot check,
and 42 frontend unit/contract tests), making it production-realistic and verifiable during a
live viva.

---

## 2. Introduction

### 2.1 Background

In the internet-programming course (CSE-3532), the objective is to build a complete, deployable
web application using modern industry tools — a reactive SPA frontend, a RESTful backend, a
NoSQL database, third-party authentication, and rigorous testing. **Happening** demonstrates all
of these: a real product with real business rules (ticket capacity, sold-out states, attendee-only
reviews, role-based access) rather than a toy CRUD demo.

### 2.2 Problem Statement

Finding events is fragmented: event information is scattered across social media posts and
unorganized pages, there is no single place to discover, compare, and book events, and no
trustworthy signal for quality (ratings/reviews). On the organizer side, there is no lightweight
tool to publish events and watch bookings in real time. **Happening** solves this with one unified
platform: searchable catalogue + ticketing + reviews + admin analytics.

### 2.3 Objectives

- Build a responsive single-page application with React, Vite, and Tailwind CSS.
- Design a secure, RESTful backend with Express and MongoDB (Atlas) with proper status codes,
  error handling, validation, and rate limiting.
- Implement Firebase Authentication (email/password + Google) with session persistence and
  role-based authorization enforced on **both** frontend guards and backend middleware.
- Provide role-based dashboards: User (bookings, reviews, profile) and Admin (CRUD, user
  management, analytics, messages inbox).
- Implement a unique analytics feature using MongoDB aggregation pipelines.
- Seed realistic demo data and prove correctness with automated test scripts.

### 2.4 Scope

**In scope:** event discovery & search, ticket booking with capacity control, review system
(attendee-gated, one review per user per event), user/admin dashboards, contact form with admin
inbox, analytics dashboard, seed scripts, and five levels of automated verification.

**Out of scope (deferred):** payment gateway, QR-code check-in, GitHub login, email
verification UI, live deployment config (guide provided), real-time notifications.

---

## 3. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend** | React 18, Vite 5, Tailwind CSS 3 | Component-based SPA, fast dev server, utility-first styling |
| **Routing** | React Router 6 | Public/auth/admin route trees with protected routes |
| **HTTP** | axios + custom interceptor | API calls with Firebase token injection |
| **Charts** | recharts | Analytics dashboard (area, donut, bar charts) |
| **UX** | lucide-react, react-hot-toast | Icons + toast notifications |
| **Backend** | Node.js, Express 4 | REST API |
| **ODM** | Mongoose 8 | Schema validation, relationships, aggregation pipelines |
| **Database** | MongoDB Atlas | 5 collections: `users`, `events`, `bookings`, `reviews`, `messages` |
| **Auth** | Firebase Admin SDK | Server-side verification of Firebase ID tokens |
| **Security** | helmet, cors, express-rate-limit, express-validator | Headers, CORS policy, rate limiting, request validation |
| **Testing** | mongodb-memory-server, Vitest | In-memory DB test suites + frontend unit/contract tests |

---

## 4. System Architecture

### 4.1 Architecture Overview

The application follows a classic **three-tier client-server architecture**:

```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│   Frontend SPA   │  HTTPS  │    Backend API   │  HTTPS  │   MongoDB Atlas  │
│  React + Vite    │ ──────▶ │  Express + Node  │ ──────▶ │   5 collections  │
│  (port 5173)     │  /api/* │  (port 5000)     │         │                 │
│                  │ ◀────── │                  │ ◀────── │                 │
└────────┬────────┘         └────────┬────────┘         └─────────────────┘
         │                           │
         ▼                           ▼
┌─────────────────┐         ┌─────────────────┐
│  Firebase Auth   │◀──────▶ │  Firebase Admin  │  verifies ID tokens
│  (ID token)      │         │  SDK             │
└─────────────────┘         └─────────────────┘
```

**Request flow:** The SPA calls `/api/*` (proxied by Vite in dev). The axios interceptor attaches
the Firebase ID token. Backend middleware verifies the token via the Firebase Admin SDK, loads
the user profile from MongoDB, and applies role checks before the controller runs. Every response
uses a JSON envelope `{ success, data, meta? }` for consistent client handling.

### 4.2 Folder Structure

```
happening/
├─ backend/                     # Express REST API
│  ├─ scripts/
│  │  ├─ seed.js                # sample data (users, events, bookings, reviews, messages)
│  │  ├─ smoke.js               # boots the API against in-memory Mongo, checks endpoints
│  │  ├─ qa-edge.js             # deep QA: validation, guards, boundaries (57 checks)
│  │  ├─ verify-seed.js         # asserts the seeded dataset
│  │  ├─ verify-analytics.js    # asserts analytics aggregations & business rules
│  │  └─ boot-check.js          # full-stack boot: API + seed + built frontend
│  └─ src/
│     ├─ server.js / app.js     # entry point + express wiring
│     ├─ config/                # db (mongoose), firebase (admin SDK)
│     ├─ controllers/           # auth, users, events, bookings, reviews, analytics, contact
│     ├─ middleware/            # auth (protect), adminOnly, validate, notFound, errorHandler
│     ├─ models/                # User, Event, Booking, Review, Message
│     ├─ routes/                # one router per resource
│     └─ utils/                 # AppError, asyncHandler, apiResponse, pagination
└─ frontend/                    # React SPA
   └─ src/
      ├─ components/            # ui/ (buttons, modals, skeletons, stars) + common/ (navbar, cards)
      ├─ context/               # AuthContext (Firebase session + role profile)
      ├─ firebase/              # app + auth singletons
      ├─ hooks/                 # useFetch, useDebounce
      ├─ layouts/               # PublicLayout, AuthLayout, DashboardLayout
      ├─ pages/                 # public/, auth/, dashboard/, admin/, errors/
      ├─ services/              # axios instance (token interceptor) + per-resource API modules
      └─ utils/                 # formatting helpers, category palette
```

> **📸 SS-01 — System architecture diagram (draw this diagram in draw.io/Excalidraw or
> recreate it cleanly and paste here)**

```
[ PASTE ARCHITECTURE DIAGRAM SCREENSHOT HERE ]
```

---

## 5. Database Design

MongoDB Atlas with 5 collections connected via ObjectId references. All schemas have
server-side validation (required fields, types, enums, min/max), indexes on hot fields, and
cascading cleanup for deletes.

### 5.1 Collections

| Collection | Key Fields | Purpose |
|---|---|---|
| **users** | name, email, role (`user`/`admin`), photo, firebaseUid, status | Auth profiles + role management |
| **events** | title, description, category, city, venue, date, price, capacity, status (`published`/`draft`/`cancelled`), organizer | The main catalogue entity |
| **bookings** | user, event, quantity, total, status (`confirmed`/`cancelled`) | Ticket purchases |
| **reviews** | user, event, rating (1–5), comment | Feedback, attendee-gated |
| **messages** | name, email, subject, body, read | Contact form submissions |

### 5.2 Relationships & Business Rules

- `bookings.user → users._id`, `bookings.event → events._id` (ObjectId refs)
- `reviews.user → users._id`, `reviews.event → events._id`
- Unique compound index on `reviews (user + event)` → **one review per user per event**
- Booking capacity: inserting a booking atomically checks remaining seats and rejects
  over-booking (sold-out handling)
- Duplicate-booking guard per user per event
- Deleting a user/event cascades to related bookings and reviews
- Review creation is **attendee-gated**: only users with a past confirmed booking for the event
  may review it

> **📸 SS-02 — ER diagram (draw the entity-relationship diagram in draw.io showing the 5
> collections, fields, and relationships, then paste here)**

```
[ PASTE ER DIAGRAM SCREENSHOT HERE ]
```

---

## 6. Feature Breakdown

### 6.1 Public Features

| Feature | Description |
|---|---|
| **Home** | Editorial hero with live search, featured event, "next up" list, category browse, how-it-works, real stats computed from the API, latest attendee reviews |
| **Events catalogue** | Debounced search, filters (category / city / max price), active filter chips, pagination, skeleton loading, empty states |
| **Event detail** | Description, highlights, rating distribution, reviews list, similar events, quantity-stepper booking dialog, capacity/sold-out states |
| **About / Contact** | Company story timeline, values, contact form that persists messages to the DB |
| **Errors** | Custom 404 and 403 pages |

### 6.2 Authentication (Firebase)

- Email/password registration and login
- Google sign-in
- Protected routes (frontend guards) **and** backend middleware enforcement
- Session persistence + refresh; role profile loaded into React context

### 6.3 User Dashboard

- View own bookings; cancel own bookings
- Edit/delete own reviews
- Manage profile (name/photo)

### 6.4 Admin Panel

- **Analytics overview (unique feature):** KPI cards, bookings-per-month area chart, category
  donut chart, top-events bar chart, recent bookings feed — all computed live via MongoDB
  aggregation pipelines
- Events CRUD: create/edit/delete, publish/draft/cancel, search + status filters
- Bookings: confirm/cancel/delete, filter by status, search
- Users: promote to admin / revoke, deactivate, delete, search
- Messages inbox: read/unread toggling, delete

### 6.5 Backend Engineering

- REST API with JSON envelope, correct HTTP status codes, global error handler, 404 handler
- Auth middleware (Firebase ID token verification) + `adminOnly` authorization middleware
- Request validation (express-validator), helmet, CORS, rate limiting (global + contact form)
- Environment-variable config, seed script, five automated verification scripts

---

## 7. REST API Overview

All responses: `{ success, data, meta? }`; errors: `{ success: false, message, details? }`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/session` | public | Exchange Firebase ID token for profile |
| GET/PATCH | `/api/users/me` | auth | Read / update own profile |
| GET | `/api/users` | admin | List users (search, role filter) |
| PATCH | `/api/users/:id/role` | admin | Make admin / revoke |
| PATCH | `/api/users/:id/status` | admin | Activate / deactivate |
| DELETE | `/api/users/:id` | admin | Delete user (+ cascade) |
| GET | `/api/events` | public | List with search + filters + pagination |
| GET | `/api/events/:id` | public | Detail (organizer, seats, rating) |
| POST / PATCH / DELETE | `/api/events[/:id]` | admin | Event CRUD (cascade on delete) |
| GET | `/api/events/meta/categories`, `/meta/cities` | public | Filter options |
| POST | `/api/bookings` | auth | Book tickets (capacity + duplicate checks) |
| GET | `/api/bookings/me` | auth | Own bookings |
| PATCH | `/api/bookings/:id/cancel` | auth | Cancel own booking |
| GET | `/api/bookings` | admin | All bookings (filters) |
| PATCH / DELETE | `/api/bookings/:id/status` , `/:id` | admin | Manage bookings |
| GET | `/api/reviews/events/:eventId/reviews` | public | Reviews for an event |
| GET | `/api/reviews/latest` | public | Newest reviews (home) |
| POST | `/api/reviews/events/:eventId/reviews` | auth | Review (attendee-only) |
| GET | `/api/reviews/me` | auth | Own reviews |
| PATCH / DELETE | `/api/reviews/:id` | auth | Edit / delete own review |
| GET | `/api/analytics/overview` | admin | KPIs + chart datasets (aggregations) |
| POST | `/api/contact` | public | Contact form (rate limited) |
| GET / PATCH / DELETE | `/api/contact[/:id]` | admin | Messages inbox |
| GET | `/api/health` | public | Liveness probe |

**Query params for `GET /api/events`:** `q`, `category`, `city`, `dateFrom`, `dateTo`,
`priceMax`, `includePast=1`, `page`, `limit`.

---

## 8. Security & Best Practices

- **Authentication:** Firebase ID tokens verified server-side with the Admin SDK — the frontend
  never trusts the user role directly.
- **Authorization:** `adminOnly` middleware gates every admin route; 403 returned for
  unauthorized access.
- **Input validation:** express-validator on all write endpoints (types, enums, ranges).
- **Rate limiting:** global limiter + strict limiter on the public contact form (abuse guard).
- **HTTP hardening:** helmet security headers, locked-down CORS (`CLIENT_ORIGIN`).
- **Secrets hygiene:** no keys committed; `.env` + `.env.example` pattern; three supported ways
  to supply the Firebase service account (JSON env var / base64 / file path).
- **Error contract:** global error handler returns consistent error envelopes with appropriate
  HTTP codes; 404 handler for unknown routes.
- **Cascading deletes:** deleting users/events cleans up dependent bookings and reviews —
  no orphan data.

---

## 9. Testing & Quality Assurance

The repository includes five backend verification scripts (run against an in-memory MongoDB, no
live DB required) plus frontend Vitest suites:

| Script | Command | What it verifies |
|---|---|---|
| Smoke | `npm run smoke` | Boots the API; 15 public-endpoint behaviors |
| Deep QA | `npm run qa` | 57 checks: validation, guards, pagination, business-rule boundaries, rate limits |
| Seed verify | `npm run verify-seed` | Runs `seed.js`, asserts the seeded dataset |
| Analytics verify | `npm run verify-analytics` | Asserts aggregations + business rules (16 checks) |
| Boot check | `npm run boot-check` | Full-stack boot: API + seed + built frontend `dist` |
| Frontend tests | `npm test` (frontend) | 42 tests: format helpers, API error mapping, service↔route contracts |

> **📸 SS-03 — Test results (run `npm run qa` and `npm run smoke` in the backend, and
> `npm test` in the frontend; paste the terminal output here)**

```
[ PASTE QA / SMOKE / VITEST OUTPUT SCREENSHOT HERE ]
```

---

## 10. Screenshots

> Replace each placeholder with the actual screenshot. Suggested capture size: full browser
> window (1280×800+). All demo accounts: `admin@happening.dev` / `user@happening.dev`,
> password `Demo@1234`.

| # | Screenshot | How to capture it |
|---|---|---|
| SS-01 | **System architecture diagram** | Recreate the diagram from Section 4.1 in draw.io and screenshot it |
| SS-02 | **ER diagram** | Draw the 5-collection ER diagram in draw.io and screenshot it |
| SS-03 | **Test results** | Terminal: `cd backend && npm run qa`, `npm run smoke`; `cd frontend && npm test` |
| SS-04 | **Home page** | Run the app; capture homepage hero, featured event, category browse |
| SS-05 | **Home — reviews / stats section** | Scroll the homepage; capture "latest attendee reviews" + real numbers |
| SS-06 | **Events catalogue** | `/events`; apply a category + city filter, show filter chips + skeleton/loading state |
| SS-07 | **Event detail page** | Open any event; capture description, rating distribution, reviews, similar events |
| SS-08 | **Booking dialog** | On an event detail, click "Book"; capture the quantity stepper dialog |
| SS-09 | **Login page** | `/login` with email/password + Google buttons |
| SS-10 | **Register page** | `/register` form |
| SS-11 | **User dashboard — bookings** | Sign in as `user@happening.dev`; open dashboard bookings tab |
| SS-12 | **Review flow** | Review a past event (attendee-gated), then show the review in "My reviews" |
| SS-13 | **Admin — analytics overview** | Sign in as `admin@happening.dev`; capture KPI cards, area chart, donut, bar chart |
| SS-14 | **Admin — events CRUD** | Events table with filters + the create/edit event form |
| SS-15 | **Admin — bookings** | Bookings table with status filters and confirm/cancel actions |
| SS-16 | **Admin — users** | Users table; show the promote-to-admin action |
| SS-17 | **Admin — messages inbox** | Contact form inbox with read/unread states |
| SS-18 | **Contact page** | Public contact form |
| SS-19 | **404 / 403 pages** | Visit a non-existent route and an unauthorized admin route |

### SS-01 — System Architecture Diagram

```
[ SCREENSHOT HERE ]
```

### SS-04 — Home Page

```
[ SCREENSHOT HERE ]
```

### SS-05 — Home: Reviews & Stats

```
[ SCREENSHOT HERE ]
```

### SS-06 — Events Catalogue with Filters

```
[ SCREENSHOT HERE ]
```

### SS-07 — Event Detail Page

```
[ SCREENSHOT HERE ]
```

### SS-08 — Booking Dialog

```
[ SCREENSHOT HERE ]
```

### SS-09 — Login Page

```
[ SCREENSHOT HERE ]
```

### SS-10 — Register Page

```
[ SCREENSHOT HERE ]
```

### SS-11 — User Dashboard: My Bookings

```
[ SCREENSHOT HERE ]
```

### SS-12 — Review Flow

```
[ SCREENSHOT HERE ]
```

### SS-13 — Admin Analytics Overview

```
[ SCREENSHOT HERE ]
```

### SS-14 — Admin Events CRUD

```
[ SCREENSHOT HERE ]
```

### SS-15 — Admin Bookings

```
[ SCREENSHOT HERE ]
```

### SS-16 — Admin Users

```
[ SCREENSHOT HERE ]
```

### SS-17 — Admin Messages Inbox

```
[ SCREENSHOT HERE ]
```

### SS-18 — Contact Page

```
[ SCREENSHOT HERE ]
```

### SS-19 — 404 / 403 Pages

```
[ SCREENSHOT HERE ]
```

---

## 11. Challenges Faced & Solutions

| Challenge | Solution |
|---|---|
| Firebase token verification on the server | Used Firebase Admin SDK to verify ID tokens in middleware; configured service account via env (3 supported formats) |
| Enforcing roles in a decoupled SPA | Defense in depth: frontend route guards for UX + `adminOnly` backend middleware for security |
| Live booking capacity (no lost updates) | Atomic conditional updates on the event document — remaining-seat check happens in the same query as the decrement |
| Attendee-only reviews | Backend gate: review creation requires a past confirmed booking for that event |
| Realistic demo & viva data | Seed script: 11 users, 15 events (incl. 3 past), 36 bookings, 11 reviews, 3 messages + 2 Firebase demo accounts |
| Testing without a live Atlas cluster | `mongodb-memory-server` — every check script boots a real in-memory MongoDB |
| Connecting to Atlas in some networks | Node DNS loopback fallback (8.8.8.8) for the Atlas connection |
| Vite proxy vs direct API calls | All calls routed through `/api` so the dev proxy is used; backend can also serve the built frontend for single-service deploy |
| Token-refresh race / deep-link redirects | Session refresh handling + auth-error state in the axios interceptor; redirect-aware guards |
| Broken third-party image CDN | Self-hosted event images so the app works offline / in viva |

---

## 12. Future Scope

- AI event recommendation engine ("for you" feed from category affinity + past bookings)
- QR-code tickets with scanner-based check-in for organizers
- Organizer self-service onboarding + per-organizer analytics
- Payment gateway integration (SSLCommerz / bKash) for paid tickets
- i18n (Bengali + English) and accessibility audit
- Real-time updates via WebSockets / SSE
- Email verification & password-reset UI, GitHub login
- Live deployment (Render/Vercel) with the included guide

---

## 13. Conclusion

**Happening** demonstrates a complete, production-realistic full-stack web application built with
the exact tools taught in CSE-3532: a React + Vite + Tailwind SPA, an Express + MongoDB REST
backend, Firebase authentication, role-based dashboards, a unique aggregation-based analytics
feature, and five levels of automated verification. The project satisfies approximately **85% of
the course specification**, with the remainder documented as intentional, roadmap-tracked
deferrals. The combination of real business rules (capacity, attendee-gated reviews, cascading
deletes), rigorous security practices, seeded demo data, and repeatable test suites makes it a
strong, verifiable capstone submission that can be redeployed or extended beyond the course.

---

## 14. References

1. React Documentation — https://react.dev
2. Vite Documentation — https://vitejs.dev/guide
3. Tailwind CSS Documentation — https://tailwindcss.com/docs
4. Express.js Documentation — https://expressjs.com
5. Mongoose ODM Documentation — https://mongoosejs.com/docs
6. MongoDB Aggregation Pipelines — https://www.mongodb.com/docs/manual/aggregation
7. Firebase Authentication & Admin SDK — https://firebase.google.com/docs/auth
8. React Router — https://reactrouter.com
9. Recharts — https://recharts.org
10. Project repository — https://github.com/maruf99khan/happening

---

*Report generated for CSE-3532 · Tools and Technologies for Internet Programming · IIUC*
