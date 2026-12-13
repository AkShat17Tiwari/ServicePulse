# ServicePulse

**ServicePulse** is a full-stack MERN (MongoDB, Express, React, Node.js) cloud service health and incident command dashboard. Engineering and SRE teams can register microservices, monitor real-time operational state across a live KPI summary bar and service grid, report severity-ranked incidents (`P1`–`P3`) with automatic service status escalation, and triage or resolve incidents with automatic service recovery.

---

## Features

- **Live Operational Overview**: Top-level system health indicator (`All Systems Operational`, `Partial Degradation`, `Active Outage`) and 5 live KPI cards (**Total Services**, **Operational**, **Open Incidents**, **Active P1 Alerts**, and **Avg Resolution** in minutes).
- **Service Health Grid**: Register cloud services with endpoint URL, owning team, and initial status (`Operational`, `Degraded`, `Down`); update service status inline; view active incident counts per service; and cascade-delete services along with their linked incidents.
- **Automated P1 Escalation & Safe Recovery**:
  - Creating a **`P1`** incident automatically escalates the linked service's status to **`Down`**.
  - Resolving an incident stamps `resolvedAt`, records a `resolutionNote`, and automatically restores the linked service to **`Operational`** only when no other `Open` or `Investigating` incidents remain on that service.
- **Incident Log & Filtering**: Filter incidents by status (`Open`, `Investigating`, `Resolved`) and severity (`P1`, `P2`, `P3`), and update status/resolution notes inline with live mean-time-to-resolve (MTTR) calculation.
- **Validation & Error Handling**: Schema-level Mongoose validation paired with `express-validator` route middleware and a centralized JSON error formatter (`{ success: false, message, errors }`) surfaced cleanly in modals and dashboard banners.
- **Automated Integration Testing**: Zero-dependency test suite using Node's built-in `node:test` runner with automatic `mongodb-memory-server` fallback when no local MongoDB instance is reachable.

---

## Technologies Used

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`), GSAP, Axios, Lucide React |
| **Backend** | Node.js, Express 4, `express-validator` 7, CORS, `dotenv` |
| **Database** | MongoDB, Mongoose 8 (with compound indexes on `Incident`) |
| **Testing** | `node:test`, `node:assert/strict`, `mongodb-memory-server` |

---

## Application Architecture

```mermaid
flowchart LR
    User["Engineer / SRE Browser"] -->|"http://localhost:5173"| Client["React + Vite SPA\n(Tailwind CSS + Axios)"]
    Client -->|"REST JSON over CORS\n/api/services & /api/incidents"| Router["Express API Server\n(express-validator + errorHandler)"]
    Router -->|"Mongoose ODM\n(Service & Incident Models)"| DB[("MongoDB\nCompound Indexes")]
```

- **Client (`client/`)**: Single-page React dashboard consuming `/api/services`, `/api/incidents`, and `/api/incidents/stats` via a configured Axios instance (`client/src/api/axios.js`), keeping KPI cards, service cards, and the incident table synchronized on every mutation without full-page reloads.
- **Server (`server/`)**: Modular Express application (`server.js`) with route-level validation (`routes/` + `middleware/validateRequest.js`), business-logic controllers (`controllers/`), centralized error translation (`middleware/errorHandler.js`), and Mongoose schemas (`models/Service.js`, `models/Incident.js`).

---

## Setup & Installation

### Prerequisites

- **Node.js** `>= 20` (required for built-in `node --test` and `fetch`)
- **npm** `>= 9`
- **MongoDB** (local `mongod` on `127.0.0.1:27017` or a MongoDB Atlas connection string)

### 1. Install Dependencies

```bash
npm --prefix server install
npm --prefix client install
```

### 2. Configure Environment Variables

Copy the example files in `server/` and `client/`:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Default `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/servicepulse
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
```

Default `client/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

> **macOS Port 5000 Note**: On macOS, Control Center (AirPlay Receiver) often binds port `5000`. If starting the server fails with `EADDRINUSE` on `:5000`, set `PORT=5001` in `server/.env` and `VITE_API_BASE_URL=http://localhost:5001/api` in `client/.env` (or disable AirPlay Receiver in macOS System Settings).

---

## Run Instructions

### Start the Backend API

```bash
# Development mode (with nodemon)
npm --prefix server run dev

# Or production/standard start
npm --prefix server start
```

Verify health check:

```bash
curl http://localhost:5000/api/health
```

### Start the Frontend Dashboard

```bash
npm --prefix client run dev
```

Open `http://localhost:5173` in your browser.

### Run Automated API Integration Tests

```bash
node --test server/tests/api.test.js
# or
npm --prefix server test
```

The test suite connects to `MONGO_URI_TEST` (defaulting to `mongodb://127.0.0.1:27017/servicepulse-test`) and falls back automatically to an in-memory `MongoMemoryReplSet` if no local MongoDB server is running.

### Core API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | API liveness check |
| `GET` | `/api/services` | List services with `openIncidentCount` |
| `POST` | `/api/services` | Register a new service |
| `PATCH` | `/api/services/:id/status` | Update a service's status |
| `DELETE` | `/api/services/:id` | Delete service and cascade-delete its incidents |
| `GET` | `/api/incidents` | List incidents (supports `?status=` and `?severity=`) |
| `GET` | `/api/incidents/stats` | Aggregated KPI summary and MTTR |
| `POST` | `/api/incidents` | Report an incident (`P1` escalates service to `Down`) |
| `PATCH` | `/api/incidents/:id` | Triage or resolve an incident (auto-recovers service) |

---

## Screenshots

### Populated Command Dashboard (Midnight-Navy Dark Mode)
![ServicePulse Populated Dashboard](./docs/dashboard.png)

### Populated Command Dashboard (Porcelain Light Mode)
![ServicePulse Light Mode Dashboard](./docs/dashboard-light.png)

### Incident Reporting Workflow (P1 Auto-Escalation Modal)
![ServicePulse Report Incident Modal](./docs/incident-modal.png)

---

## AI Development Experience with Code0

Building and hardening ServicePulse with **Code0** accelerated the full MERN lifecycle from initial schema architecture through live browser QA. Rather than treating AI assistance as boilerplate generation, Code0 was used iteratively across backend design, validation hardening, automated integration testing, and live UI verification—catching subtle edge cases (such as modal state resets hiding backend validation errors and macOS port `5000` collisions) before finalizing the repository.

---

## 4 Specific Tasks Completed with Code0

1. **Compound MongoDB Indexing & Safe Service Recovery (`server/models/Incident.js`, `server/controllers/incidentController.js`)**:
   Designed compound indexes (`{ status: 1, severity: 1, createdAt: -1 }`, `{ status: 1, severity: 1 }`, and `{ serviceId: 1, status: 1 }`) for fast filtered queries and aggregations, and implemented safe recovery logic in `updateIncident` that checks `remainingOpenCount` before restoring a service to `Operational`.
2. **Express Validation & Centralized Error Pipeline (`server/middleware/validateRequest.js`, `server/middleware/errorHandler.js`, `server/routes/`)**:
   Added `express-validator` chains for service creation/updates and incident reporting/filtering, feeding structured field errors into `AppError` and handling Mongoose `ValidationError`, `CastError`, and `11000` duplicate-key errors uniformly.
3. **Node Built-in API Integration Suite (`server/tests/api.test.js`)**:
   Created an end-to-end `node:test` integration test covering service creation, `P1` incident reporting, automatic `Down` escalation, incident resolution, automatic `Operational` recovery, and cascade deletion—with zero-config `mongodb-memory-server` fallback.
4. **Live Browser End-to-End QA, Glassmorphism UI & Modal State Fix (`client/src/components/`, `client/src/utils/slidePill.js`, `client/src/api/axios.js`)**:
   Verified the running dashboard end to end in a real browser, fixed a React `useEffect` dependency bug (`submitting` / `services` / `onClose` in the reset effect) that wiped form inputs and server validation banners after failed submissions, added `VITE_API_URL` fallback support in `axios.js`, built dual Dark (midnight-navy) & Light (porcelain) glassmorphism themes with animated ambient orbs and GSAP `clip-path` `slidePill` navigation transitions, and captured verified README screenshots.

---

## Known Limitations

- **No Authentication or Multi-Tenancy**: All endpoints and dashboard controls are currently unauthenticated and assume a single trusted engineering workspace.
- **No Automated Health-Check Polling**: Service statuses reflect manual updates and incident lifecycle transitions rather than scheduled HTTP probes against registered service URLs.
- **Unconditional Recovery on Zero Open Incidents**: Resolving the last open/investigating incident on a service sets its status to `Operational`, even if the service was manually marked `Degraded` before the incident occurred.
- **Unpaginated Lists**: `GET /api/services` and `GET /api/incidents` return full collections; large deployments would need pagination or server-side windowing.
- **macOS AirPlay Receiver Port Conflict**: macOS Control Center binds `:5000` by default, requiring `PORT=5001` (or disabling AirPlay Receiver) for local development.
