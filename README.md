# CloudWise

**Student:** Aryan Bhatnagar · **Roll Number:** `2500320100304` · **Problem:** 2  
**Event:** ABES Engineering College Cloud Hackathon 2026

---

## 1. Overview

CloudWise compares cloud models, estimates monthly costs, recommends architectures, and simulates 24-hour auto-scaling elasticity.

---

## 2. System Parameters

All parameters and rates are stored in a single configuration file: [`src/config/cloudConfig.js`](src/config/cloudConfig.js).

### Scaling & Billing Parameters

| Parameter | Value |
| --- | --- |
| Target utilisation per instance | `70%` (`0.70`) |
| Minimum instances | `1` at every hour |
| Scale-up delay | `1 hour` (new instance serves traffic from the next hour) |
| Scaling formula | `Math.ceil(rps / (capacity * 0.70))`, never below `1` |
| Billing month | `30 days` (`720 hours`) |

### ABES Cloud Rate Card

| Service | Rate | Capacity / Notes |
| --- | --- | --- |
| IaaS VM Small (2 vCPU, 4 GB) | `₹4 / hr` | `100 req/s` |
| IaaS VM Medium (4 vCPU, 8 GB) | `₹8 / hr` | `200 req/s` |
| IaaS VM Large (8 vCPU, 16 GB) | `₹16 / hr` | `400 req/s` |
| Reserved IaaS (any VM size) | `40% off` | Charged for all `720 hours / month` |
| PaaS App Instance | `₹6 / hr` | `150 req/s`, scales `1` instance at a time |
| SaaS Subscription | `₹150 / user / month` | Unlimited capacity |
| On-Premise Server (= VM Large) | `₹2,40,000` over `36 mo` + `₹3,000 / mo` upkeep | `400 req/s` |
| Storage | `₹2 / GB-month` | Metered on IaaS and PaaS |
| Data Transfer Out | `₹5 / GB` | Metered on IaaS and PaaS |

---

## 3. Technical Architecture

CloudWise is a **stateless Next.js (App Router)** application combining frontend UI and serverless REST API routes in a single deployment, backed by cloud PostgreSQL for saved scenarios.

```mermaid
flowchart LR
  User["Browser Client"] --> UI["Next.js Pages & React UI"]
  UI --> Engine["Pure Engine (src/lib/)"]
  User --> API["Serverless API Routes"]
  API --> Engine
  Engine --> Config["Single Config (cloudConfig.js)"]
  API --> DB[("Neon / Supabase Postgres")]
```

### Key Design Choices

- **Single source of truth:** `src/config/cloudConfig.js` drives costs, recommendations, elasticity simulations, bonus calculators, and the `/how-we-decide` page.
- **Stateless backend:** No in-memory state or local disk storage. All saved scenarios persist in PostgreSQL via `DATABASE_URL`.
- **Server-side verification:** `POST /api/scenarios` recomputes estimates server-side before saving so stored results cannot be tampered with.
- **Zero-bloat visuals & PDF:** Interactive SVG charts (`ElasticityChart`, `BreakEvenChart`) and print-stylesheet PDF export (`@media print`) preserve crisp vector graphics and the `₹` Rupee symbol without heavy charting/PDF libraries.

### Repository Structure

```text
src/
├── config/cloudConfig.js         # Single config file (parameters + rate card)
├── lib/
│   ├── costCalculator.js         # Monthly costs for all 5 models + VM sizes
│   ├── recommendationEngine.js   # Priority-ordered rules + explanations
│   ├── elasticitySimulator.js    # 24-hour scaling & 1h-delay SLA breaches
│   ├── bonusCalculators.js       # Break-even & mixed reserved/OD optimizer
│   ├── estimate.js               # Combined estimate orchestrator
│   ├── trafficPresets.js         # College ERP, Food Delivery, Steady API, Exam Day
│   ├── validation.js             # Request JSON validator
│   ├── db.js                     # Stateless Postgres pool helper
│   └── scenariosRepo.js          # Postgres CRUD queries
├── components/                   # Advisor UI, charts, save bar, compare, PDF export
└── app/
    ├── page.js                   # Main Advisor workspace
    ├── how-we-decide/page.js     # Live rule & rate card documentation
    ├── scenario/[id]/page.js     # Shareable saved scenario report
    ├── compare/page.js           # Side-by-side comparison of 2 scenarios
    ├── health/route.js           # GET /health
    └── api/
        ├── estimate/route.js     # POST /api/estimate
        └── scenarios/            # GET/POST /api/scenarios & GET /api/scenarios/[id]
```

---

## 4. Proof of Zero Cost

| Component | Free Tier / Method | Monthly Cost |
| --- | --- | --- |
| Hosting & Serverless API | **Vercel Hobby Plan** (Next.js App Router) | `₹0` |
| Cloud PostgreSQL Database | **Neon Free Tier** or **Supabase Free Tier** | `₹0` |
| Source Control & CI | **GitHub Free** (auto-deploys to Vercel) | `₹0` |
| Charts & Visualisations | Custom React SVG components (no paid SDKs) | `₹0` |
| PDF Scenario Export | Native browser `@media print` vector PDF export | `₹0` |
| External Paid APIs / Keys | None required | `₹0` |

**Total Monthly Infrastructure Cost: `₹0`**

---

## 5. Scaling to 800 Users

### Application & Database Scalability

- **Frontend-first compute:** Live form edits execute pure JavaScript functions directly in the browser, consuming zero backend compute while users explore workloads.
- **Stateless serverless APIs:** `POST /api/estimate` and `/api/scenarios` scale horizontally on Vercel with zero local disk or sticky-session dependencies.
- **Pooled Postgres connections:** `src/lib/db.js` caps pool size (`max: 5`) and reuses connections across warm serverless invocations. Lookups on `/scenario/[id]` hit the `PRIMARY KEY` index on `id`, and listings use `idx_scenarios_created_at`.

### Example Cost Analysis at 800 Users ("Exam Result Day" Preset)

Inputs: `800 users`, `120 GB storage`, `600 GB data out`, `peak 680 req/s` (extreme noon spike):

| Model | Calculation Summary | Monthly Total |
| --- | --- | --- |
| **PaaS (Recommended)** | `47 instance-hrs/day × 30 = 1,410 hrs × ₹6` + `₹240` storage + `₹3,000` transfer | **`₹11,700`** |
| **On-Premise (3 servers)** | `3 × (₹2,40,000 / 36 + ₹3,000)` (`₹20,000` hardware + `₹9,000` power) | **`₹29,000`** |
| **SaaS (800 users)** | `800 × ₹150 / user / month` | **`₹1,20,000`** |

At 800 users with bursty traffic, **elastic PaaS** avoids paying for idle peak hardware or expensive per-user SaaS licenses.

---

## 6. Setup & API

### Local Setup

```bash
git clone <your-github-repo-url>
cd CloudWise
npm install
cp .env.example .env.local
# Add your Neon or Supabase connection string as DATABASE_URL in .env.local
npm run dev
```

Open `http://localhost:3000`. The `scenarios` table is created automatically on first DB access (you can also run [`sql/schema.sql`](sql/schema.sql) manually).

### Environment Variables

See [`.env.example`](.env.example):

- `DATABASE_URL` — PostgreSQL connection string (Neon / Supabase)
- `GIT_COMMIT_SHA` — Optional short SHA override (Vercel automatically sets `VERCEL_GIT_COMMIT_SHA`)
- `NEXT_PUBLIC_APP_URL` — Optional public app URL

### Production Build Check

```bash
npm run build
npm run start
```

### REST API Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Returns `{ "roll_no": "2500320100304", "problem": 2, "commit": "<short-sha>" }` |
| `POST` | `/api/estimate` | Computes full cost breakdown, recommendation, and 24-hour elasticity JSON |
| `GET` | `/api/scenarios` | Lists recent saved scenarios (up to 50) |
| `POST` | `/api/scenarios` | Validates input, recomputes estimate server-side, saves to Postgres (`201`) |
| `GET` | `/api/scenarios/[id]` | Returns a saved scenario by ID (`404` if not found) |

#### Example `POST /api/estimate` Request

```json
{
  "users": 250,
  "storageGb": 100,
  "dataOutGb": 200,
  "needsOsControl": false,
  "dataOnCampus": false,
  "trafficCurve": [12,8,6,6,8,15,40,95,220,310,290,240,180,170,210,220,180,130,90,75,65,50,30,18]
}
```

#### Example `GET /health` Response

```json
{
  "roll_no": "2500320100304",
  "problem": 2,
  "commit": "a1b2c3d"
}
```

---

## 7. Important Links

- **Live Deployment (Vercel):** https://cloud-wise-taupe.vercel.app/
- **Health Check:** https://cloud-wise-taupe.vercel.app/health
- **GitHub Repository:** https://github.com/aryanbhatnagar0102/CloudWise.git
- **Sample Shared Scenario:** https://cloud-wise-taupe.vercel.app/compare?a=lmHTdQif&b=VCC05LD9
- **Demo Video:** https://drive.google.com/file/d/1JqvHJ5LPT36OEWe-RdIAtsKWIi4huaOt/view?usp=drive_link

---

## 8. Declaration

I, **Aryan Bhatnagar** (Roll Number: **2500320100304**), declare that this submission (**CloudWise**, Problem **2**) for the **ABES Engineering College Cloud Hackathon 2026** is my own work, built with zero-cost cloud infrastructure, no hardcoded secrets, and full transparency across every calculation rule and rate-card parameter.
