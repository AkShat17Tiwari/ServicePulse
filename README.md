# ServicePulse — Cloud Service & Incident Tracker

## 1. Project Name and Description

**ServicePulse** is a full-stack MERN (MongoDB, Express, React, Node.js) **Cloud Service & Incident Tracker** built for engineering, SRE, and DevOps teams to maintain a single operational source of truth during service degradations and outages.

In fast-moving microservice environments, incident status often gets fragmented across chat threads, ad-hoc spreadsheets, and separate monitoring tools—leaving responders unsure which endpoints are healthy, which incidents are actively impacting availability, and whether an outage has safely recovered. **ServicePulse** solves this by coupling a real-time service registry directly to an incident triage lifecycle: critical **`P1`** incidents automatically escalate the linked service to **`Down`**, mean time to resolve (MTTR) and health KPIs update live on every mutation, and resolving an incident only restores a service to **`Operational`** once all active `Open` or `Investigating` incidents on that service are cleared.

---

## 2. Features and Functionality

- **Service Registry CRUD**: Register cloud services with `name` (unique, 2–80 chars), endpoint `url` (`http`/`https`), `owner` team (2–80 chars), and operational `status` (`Operational`, `Degraded`, `Down`). Update service status inline or cascade-delete a service along with all linked incidents to prevent orphaned records.
- **Automated `P1` Escalation**: Reporting a `P1` incident (`POST /api/incidents`) automatically transitions the linked service's status to `Down` and reflects the active outage across the navbar posture indicator, KPI cards, and service grid without requiring a page reload.
- **Safe Service Recovery Check**: Resolving an incident (`PATCH /api/incidents/:id` with `status: "Resolved"`) stamps `resolvedAt`, records a `resolutionNote`, and queries `Incident.countDocuments` for any remaining `Open` or `Investigating` incidents on that `serviceId`—restoring the service to `Operational` only when `remainingOpenCount === 0`.
- **Status & Severity Filtering**: Filter the Incident Log by status (`Open`, `Investigating`, `Resolved`) and severity (`P1`, `P2`, `P3`) via indexed backend queries (`GET /api/incidents?status=...&severity=...`), alongside client-side service search and operational status filters.
- **Live Operational KPIs**: Real-time summary aggregation (`GET /api/incidents/stats`) computing **Fleet Availability** (`operationalServices / totalServices`), **Total Services**, **Open Incidents** (`Open` + `Investigating`), **Active P1 Alerts**, and **Avg Resolution** time (MTTR in minutes via MongoDB `$subtract` / `$avg` aggregation).
- **Centralized Validation & Error Handling**: Schema validation in Mongoose paired with `express-validator` route middleware (`server/middleware/validateRequest.js`) and a centralized error handler (`server/middleware/errorHandler.js`) returning uniform `{ success: false, message, errors }` JSON responses for validation errors, invalid `ObjectId` `CastError`s, and MongoDB `11000` duplicate-key violations—surfaced cleanly in modal error panels and dismissible dashboard banners.
- **Dual Dark/Light Glassmorphism UI & GSAP Navigation**: Adaptive Midnight-Navy Dark Mode and Porcelain Light Mode with animated ambient background orbs, `tabular-nums` telemetry typography, and elastic GSAP `clip-path` `slidePill` navigation transitions.

---

## 3. Technologies Used

| Layer | Technologies & Libraries |
| --- | --- |
| **Frontend** | React (`^19.0.0`), Vite (`^6.2.0`), Tailwind CSS v4 (`@tailwindcss/vite` `^4.0.9`), GSAP (`^3.15.1`), Axios (`^1.8.1`), Lucide React (`^0.475.0`) |
| **Backend** | Node.js, Express (`^4.21.2`), `express-validator` (`^7.2.1`), `cors` (`^2.8.5`), `dotenv` (`^16.4.7`), `nodemon` (`^3.1.9`) |
| **Database** | MongoDB, Mongoose (`^8.10.0`) with compound indexes on `Incident` |
| **Testing** | Node.js built-in test runner (`node:test`, `node:assert/strict`), `mongodb-memory-server` (`^11.2.0`) fallback, REST client script ([`server/requests.http`](server/requests.http)) |
| **AI Assistant** | **Code0 / CodeZero VS Code Extension (`frigga.code0`)** |

---

## 4. Application Architecture

### System Architecture Diagram

```text
+-----------------------------------------------------------------------------+
|                        React + Vite SPA (client/)                           |
|  - Sidebar (Overview / Services / Incidents) + Navbar (Search, Theme, CTAs) |
|  - StatsBar (Live KPIs) + ServiceCard Grid + IncidentTable + Modals         |
|  - Axios Client (client/src/api/axios.js) -> VITE_API_BASE_URL /api         |
+--------------------------------------+--------------------------------------+
                                       |
                              HTTP / JSON + CORS
                                       |
                                       v
+-----------------------------------------------------------------------------+
|                      Express REST API (server/server.js)                    |
|  - Routes: /api/health, /api/services, /api/incidents, /api/incidents/stats |
|  - Validation Middleware: express-validator + validateRequest.js            |
|  - Controllers: serviceController.js, incidentController.js (asyncHandler)  |
|  - Error Middleware: notFoundHandler + errorHandler.js (AppError/11000/Cast)|
+--------------------------------------+--------------------------------------+
                                       |
                         Mongoose ODM (server/config/db.js)
                                       |
                                       v
+-----------------------------------------------------------------------------+
|                              MongoDB Database                               |
|  - services collection: unique name index, status enum, timestamps          |
|  - incidents collection: compound indexes (status, severity, createdAt),    |
|    (status, severity), and (serviceId, status)                              |
+-----------------------------------------------------------------------------+
```

### Verified Repository Folder Tree

```text
ServicePulse/
├── .gitignore
├── README.md
├── docs/
│   ├── dashboard-light.png
│   ├── dashboard.png
│   └── incident-modal.png
├── client/
│   ├── .env.example
│   ├── index.html
│   ├── package-lock.json
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       ├── main.jsx
│       ├── api/
│       │   └── axios.js
│       ├── components/
│       │   ├── AddServiceModal.jsx
│       │   ├── IncidentTable.jsx
│       │   ├── Navbar.jsx
│       │   ├── ReportIncidentModal.jsx
│       │   ├── ServiceCard.jsx
│       │   ├── Sidebar.jsx
│       │   └── StatsBar.jsx
│       └── utils/
│           └── slidePill.js
└── server/
    ├── .env.example
    ├── package-lock.json
    ├── package.json
    ├── requests.http
    ├── server.js
    ├── config/
    │   └── db.js
    ├── controllers/
    │   ├── incidentController.js
    │   └── serviceController.js
    ├── middleware/
    │   ├── errorHandler.js
    │   └── validateRequest.js
    ├── models/
    │   ├── Incident.js
    │   └── Service.js
    ├── routes/
    │   ├── incidentRoutes.js
    │   └── serviceRoutes.js
    └── tests/
        └── api.test.js
```

---

## 5. Setup and Installation Instructions

### Prerequisites

- **Node.js** `>= 20` (required for `node --test` and native `fetch`)
- **npm** `>= 9`
- **MongoDB** running locally (`mongodb://127.0.0.1:27017/servicepulse`) or a MongoDB Atlas URI

### 1. Clone the Repository

```bash
git clone https://github.com/AkShat17Tiwari/ServicePulse.git
cd ServicePulse
```

### 2. Install Backend & Frontend Dependencies

```bash
npm --prefix server install
npm --prefix client install
```

### 3. Configure Environment Variables

Create `server/.env` and `client/.env` from their `.env.example` templates (both `.env` files are ignored by [`.gitignore`](.gitignore)):

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Contents of [`server/.env.example`](server/.env.example):

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/servicepulse
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
```

Contents of [`client/.env.example`](client/.env.example):

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

> **macOS Port 5000 Note:** macOS Control Center (AirPlay Receiver) listens on port `5000` by default. If `server` exits with `EADDRINUSE` on `:5000`, set `PORT=5001` in `server/.env` and `VITE_API_BASE_URL=http://localhost:5001/api` in `client/.env` (or disable AirPlay Receiver in macOS System Settings).

---

## 6. Instructions to Run the Application

### 1. Boot the Express Backend Server

```bash
# Development mode (auto-reload via nodemon)
npm --prefix server run dev

# Or standard production start
npm --prefix server start
```

Verify the API health endpoint (adjust port if changed from `5000`):

```bash
curl http://localhost:5000/api/health
```

### 2. Boot the React Vite Frontend

In a second terminal:

```bash
npm --prefix client run dev
```

Open `http://localhost:5173` in your browser. To build the production frontend bundle (`client/dist/`):

```bash
npm --prefix client run build
```

### 3. Run the Automated API Integration Tests

```bash
node --test server/tests/api.test.js
# or
npm --prefix server test
```

The suite connects to `MONGO_URI_TEST` (defaulting to `mongodb://127.0.0.1:27017/servicepulse-test`) and automatically falls back to an in-memory `MongoMemoryReplSet` via `mongodb-memory-server` when no local MongoDB instance is reachable.

### API Endpoint Summary

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Service liveness probe |
| `GET` | `/api/services` | List all services enriched with `openIncidentCount` |
| `POST` | `/api/services` | Create a monitored service |
| `PATCH` | `/api/services/:id/status` | Update a service's operational status |
| `DELETE` | `/api/services/:id` | Delete a service and cascade-delete linked incidents |
| `GET` | `/api/incidents` | List populated incidents (filterable via `?status=` and `?severity=`) |
| `GET` | `/api/incidents/stats` | Aggregated service health counts and MTTR (`avgResolutionMinutes`) |
| `POST` | `/api/incidents` | Report an incident (`P1` auto-escalates linked service to `Down`) |
| `PATCH` | `/api/incidents/:id` | Update incident status/note (resolving restores service when safe) |

---

## 7. Screenshots or Short Demonstration

### Command Dashboard — Midnight-Navy Dark Mode
![ServicePulse Dark Mode Dashboard](./docs/dashboard.png)

### Command Dashboard — Porcelain Light Mode
![ServicePulse Light Mode Dashboard](./docs/dashboard-light.png)

### P1 Incident Reporting Modal (Auto-Escalation Flow)
![ServicePulse Report New Incident Modal](./docs/incident-modal.png)

---

## 8. AI Development Experience (Using Code0)

The **Code0 / CodeZero VS Code Extension (`frigga.code0`)** was used throughout development in **plan-and-approve mode** as an engineering pair programmer rather than an unreviewed code generator. Working through structured plans before applying file edits made it straightforward to inspect multi-file impacts across Mongoose models, Express route validators, centralized error middleware, React state synchronization, and integration tests.

Every Code0 proposal was reviewed against concrete failure modes—such as preventing premature service recovery when multiple incidents overlap, guaranteeing consistent JSON error payloads for Mongoose `CastError` and duplicate-key (`11000`) errors, preserving form/error state in React modals on failed submissions, and testing the full lifecycle against real MongoDB endpoints via `node --test server/tests/api.test.js` and live browser checks.

---

## 9. Specific Tasks Completed Using Code0

### Task 1: Compound Incident Indexing & Safe Service Recovery Logic
- **Files:** [`server/models/Incident.js`](server/models/Incident.js), [`server/controllers/incidentController.js`](server/controllers/incidentController.js)
- **How Code0 helped:** Reviewed query patterns across `getIncidents`, `getServices`, and `updateIncident`, adding the `{ status: 1, severity: 1 }` compound index alongside `{ status: 1, severity: 1, createdAt: -1 }` and `{ serviceId: 1, status: 1 }` in `Incident.js`, and refining `updateIncident` to count remaining `{ status: { $in: ['Open', 'Investigating'] } }` documents before restoring a service to `Operational`.
- **Independent verification:** Verified `git show fd3df11`, inspected `IncidentSchema.index(...)` definitions and `remainingOpenCount` query logic in `incidentController.js`, and tested multi-incident and single-incident resolution transitions.
- **Outcome:** Filtered incident queries and KPI aggregations use compound indexes, and resolving one incident never prematurely marks a service `Operational` while another `Open` or `Investigating` incident remains active.

### Task 2: Strict Request Validation & Mongoose Error Formatting
- **Files:** [`server/middleware/validateRequest.js`](server/middleware/validateRequest.js), [`server/middleware/errorHandler.js`](server/middleware/errorHandler.js), [`server/routes/serviceRoutes.js`](server/routes/serviceRoutes.js), [`server/routes/incidentRoutes.js`](server/routes/incidentRoutes.js)
- **How Code0 helped:** Designed `express-validator` validation chains for service creation/status updates and incident filtering/creation/triage, wired `validateRequest` to forward formatted field errors to `AppError`, and handled Mongoose `ValidationError`, invalid `ObjectId` `CastError`, and duplicate-key `11000` errors (with `err.keyPattern || err.keyValue` fallback) in `errorHandler.js`.
- **Independent verification:** Tested invalid payloads and duplicate service names via `server/requests.http` and live UI submissions (`POST /api/services` returning HTTP `400` with `{ success: false, message: "A record with this name already exists", errors: [{ field: "name", ... }] }`).
- **Outcome:** All malformed requests, invalid Mongo IDs, and duplicate service names fail fast with structured HTTP `400` JSON responses rendered cleanly in the UI.

### Task 3: Live KPI & Service Badge Synchronization with Error Banner Handling
- **Files:** [`client/src/App.jsx`](client/src/App.jsx), [`client/src/components/IncidentTable.jsx`](client/src/components/IncidentTable.jsx), [`client/src/components/AddServiceModal.jsx`](client/src/components/AddServiceModal.jsx), [`client/src/components/ReportIncidentModal.jsx`](client/src/components/ReportIncidentModal.jsx)
- **How Code0 helped:** Structured `refreshAll` in `App.jsx` to synchronize `GET /services`, `GET /incidents/stats`, and filtered `GET /incidents` concurrently after every mutation, wired the dismissible `role="alert"` error banner (`bannerError`) using `extractApiError`, added inline triage/resolution controls in `IncidentTable.jsx`, and fixed modal `useEffect` reset dependencies so failed validation errors stay visible.
- **Independent verification:** Exercised the full workflow in a live browser (`Add Service` → duplicate `400` error check → `P1` escalation → `Resolved` recovery → `IncidentTable` status/severity filtering) with `0` console errors and `0` unexpected failed requests.
- **Outcome:** Service status badges, navbar posture indicators, and KPI cards update live without page reloads, and API errors surface reliably in both modal dialogs and the dismissible dashboard banner.

### Task 4: End-to-End Backend Integration Tests with `node:test`
- **Files:** [`server/tests/api.test.js`](server/tests/api.test.js), [`server/package.json`](server/package.json)
- **How Code0 helped:** Generated a zero-framework integration suite using Node's built-in `node:test` and `node:assert/strict` that boots the real Express `app` on an ephemeral port, probes local MongoDB (`servicepulse-test`) with an automatic `MongoMemoryReplSet` fallback, and exercises service creation → `P1` incident reporting → `Down` escalation → incident resolution → `Operational` recovery → cascade delete cleanup.
- **Independent verification:** Executed `node --test server/tests/api.test.js` directly against MongoDB after final edits, observing all **5/5** test cases pass (`0` failed, `0` skipped) and verifying test documents are cleaned up in `after()`.
- **Outcome:** Reproducible, single-command backend verification (`npm --prefix server test`) with zero external test runner dependencies.

---

## Known Limitations

- **Manual & Incident-Driven Statuses (No Cron Pingers):** Service statuses (`Operational`, `Degraded`, `Down`) update via user actions and incident lifecycle events rather than automated background HTTP health-check polling cron jobs.
- **Single-Tenant Scope (No Authentication / RBAC):** All endpoints and UI controls operate in a single trusted workspace without user login, session tokens, or role-based access control.
- **Unpaginated Collections:** `GET /api/services` and `GET /api/incidents` return full result sets sorted newest-first, which is ideal for small-to-medium teams but would require cursor or page-based pagination for large multi-year incident histories.
- **Unconditional Recovery on Zero Remaining Active Incidents:** Resolving the final `Open` or `Investigating` incident on a service automatically restores its status to `Operational`, even if the service had been manually set to `Degraded` prior to that incident.
