# ARTISANAT MARKETPLACE — PROJECT CONTEXT & PLAN

> Paste this whole file at the start of a new conversation, then write:
> **"Continue at task ART-xx"** (or "Continue at CURRENT POSITION").
> At the end of every session, ask: **"Update the CURRENT POSITION block and the checkboxes"**
> and paste the result back into this file (and commit it as `docs/PROJECT_PLAN.md`).

---

## 0. INSTRUCTIONS FOR CLAUDE (read first)

- The user is **Mabrouka**, engineer (DevOps/Data), Sfax, Tunisia. She writes in French, Arabic or English: **reply in the language of her last message**.
- Be **concise and direct**. Give **exact commands and exact values**, no placeholders when a real value is known.
- Work **step by step**: give ONE block of commands, wait for the output, **validate before moving on**. Never chain 3 big steps without a check.
- **Always say which shell**: PowerShell (Windows) or Git Bash. They differ (heredocs `<<'EOF'` only work in bash; `@' ... '@ | Set-Content` only in PowerShell). Prefer **PowerShell** by default.
- When a command fails, ask for the **full error output**, and do not change anything else until it is understood.
- Before giving versions or prices, **check current information** (versions change quickly).
- Do not flatter; point out risks and mistakes honestly.
- Each task = 1 Git branch + 1 Pull Request. Name branches `feat/ART-xx-short-name`.

---

## 1. CURRENT POSITION  (update this block at the end of every session)

| Field | Value |
|---|---|
| Date of last update | 2026-12-27 |
| Last completed task | ART-07 (`prisma migrate dev` says "Already in sync"; web app installed and running on :3000) |
| Next task | **ART-10** (GitHub Actions CI for the api), then ART-11 … ART-15, then E3 (Sprint 1) |
| Open issues / blockers | none |
| Branch in progress | none (on `main`); `docs/PROJECT_PLAN.md` is committed directly on `main` |
| Notes | Node on her PC is v26.15.1 (works so far; `.nvmrc` says 24). Prisma 8.0.1 is out but we stay on **7.10.1** until story ART-120. |

---

## 2. PROJECT IN ONE PARAGRAPH

A **managed multi-vendor marketplace for Tunisian women artisans**. The platform (admin) does the commercial work: product sheets, photos, publication, orders, delivery coordination, commissions and payouts. Each artisan only has a personal dashboard (her products, orders, sales, amounts due). Customers browse a catalogue and place orders; one order can contain products from **several artisans** and is split into **sub-orders**. Principle: *"The artisan creates. The platform takes care of the rest."* Visual style inspiration: darido.tn and zalando.fr (not copied).

Full specification: `Cahier des charges v1.0` (December 2026, French). Summary of the parts that drive the code is in §4.

---

## 3. DECISIONS ALREADY TAKEN

| Topic | Decision |
|---|---|
| Architecture | Modular **monolith**, monorepo with 2 apps. No microservices, no Kubernetes for the MVP. |
| Frontend | Next.js 16 (App Router), TypeScript, Tailwind CSS 4, shadcn/ui |
| Backend | NestJS 12 (**ESM**), REST API, class-validator, Vitest for tests |
| Database | PostgreSQL 18 (Docker locally), Prisma **7.10.1** with `@prisma/adapter-pg` |
| Auth | Server-side **sessions**: random token in an `httpOnly` cookie, only the SHA-256 hash stored in DB; passwords hashed with argon2; users identified by **phone** (`+216XXXXXXXX`) |
| Payment (MVP) | **Cash on delivery only**. No online payment gateway. |
| Delivery (MVP) | **Manual**: admin updates the delivery status herself. No delivery-partner portal in MVP. |
| Payouts (MVP) | **Manual**, in cash/hand to hand; the admin **records** each payout in the system and the artisan signs a receipt. |
| Money | Stored as **integer millimes** (1 TND = 1000 millimes). Never `float`. Commission rate is **frozen on each sale line**. |
| Commission | One global rate to start. The 15 % in the spec is only an **illustration** → rate still to be validated by the owner. |
| Notifications (MVP) | In-app only. WhatsApp Business API and e-mail are post-MVP. |
| Images | Cloudflare R2 + `sharp` (resize, WebP). Human validation before publication. |
| Languages | French first. Arabic (RTL) after MVP. |
| Hosting | One VPS + Docker Compose + Caddy (HTTPS) + Cloudflare (DNS) + nightly DB backup to R2. |
| Planning tool | **This file** (checkboxes + task ids ART-xx), tracked by hand. No Jira. Code on GitHub (private repo). GitHub Issues/Projects can be added later if a board becomes useful. |

**Open business decisions (cahier §17), with the default we assume until decided:**
stock = both "stock available" and "made to order" flag · photography = artisan sends photos or admin collects · brand = platform brand with artisan names shown · multi-artisan orders = separate shipments · payout periodicity = to decide (default: when the sub-order is delivered AND cash is collected) · returns = to decide (default: 7 days, product unused).

---

## 4. BUSINESS RULES THAT DRIVE THE CODE

**Roles:** `ADMIN`, `ARTISAN`, `CUSTOMER` (+ `DELIVERY_PARTNER` post-MVP).
- Artisan sees ONLY her own products, sub-orders, sales and payouts. Never another artisan's.
- Customer sees ONLY her own orders and addresses.
- Admin sees everything; sensitive admin actions go to an **audit log**.

**Product statuses:** `DRAFT → PENDING_REVIEW → PUBLISHED | REJECTED → ARCHIVED`. Only `PUBLISHED` is visible publicly.

**Order model:** `Order` (customer's single view) → N `SubOrder` (one per artisan) → `OrderItem`. Prices and commission rate are **snapshotted** at order time.

**Sub-order statuses:** `PENDING_CONFIRMATION, CONFIRMED, PREPARING, READY_TO_SHIP, SHIPPED, OUT_FOR_DELIVERY, DELIVERED, CANCELLED, RETURN_REQUESTED, RETURNED, REFUNDED`.
The parent order status is **computed** from its sub-orders (e.g. "partially delivered").

**Shipment statuses (manual):** `PENDING_PICKUP, PICKED_UP, IN_DELIVERY, DELIVERED, FAILED, RETURN_REQUESTED, RETURNED`, each change stored with date/time.

**Finance per sub-order:** gross − discounts = base; commission = base × frozen rate; net to artisan = base − commission. Delivery fees handled separately. Financial records are **append-only**: corrections are new reversing entries, never silent edits.

**Payable condition (default):** sub-order `DELIVERED` and cash collected from the customer.

---

## 5. ENVIRONMENT & REPOSITORY

| Item | Value |
|---|---|
| OS | Windows 11, PowerShell 5.1 + Git Bash |
| Node / npm | v26.15.1 / 11.21.3 (project targets Node 24 LTS) |
| Docker | Docker Desktop (WSL2 backend, **no Ubuntu distro installed on purpose**) |
| Git | 2.56.1, user `Mabrouka-Messaoudi` |
| Repo | `https://github.com/Mabrouka-Messaoudi/artisanat-marketplace` (private), branch `main`, first commit `529f976` |
| Local path | `C:\Users\Lenovo\artisanat` |
| Ports | web `3000` · api `3001` · PostgreSQL `127.0.0.1:5432` |
| Database | db/user `artisanat`, password in the **root `.env`** (never in Git) |
| PowerShell | `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned` already applied |

**Folder structure**
```text
artisanat/
├─ compose.yaml            # PostgreSQL 18
├─ .env  /  .env.example   # POSTGRES_USER / PASSWORD / DB   (.env is ignored by Git)
├─ docs/PROJECT_PLAN.md    # this file
└─ apps/
   ├─ web/                 # Next.js 16
   └─ api/                 # NestJS 12 (ESM)
      ├─ .env              # DATABASE_URL, PORT (ignored by Git)
      ├─ prisma/schema.prisma, prisma/migrations/
      ├─ prisma.config.ts
      └─ src/ (main.ts, app.module.ts, auth/, health/, prisma/, generated/ ← ignored)
```

**Restore from a fresh clone**
```powershell
cd ~\artisanat
Copy-Item .env.example .env ; notepad .env                      # set POSTGRES_PASSWORD
docker compose up -d ; docker compose ps                         # wait: healthy
cd apps\api
Copy-Item .env.example .env ; notepad .env                       # same password in DATABASE_URL
npm install
npx prisma generate                                              # client is NOT in Git
npx prisma migrate deploy
npm run start:dev                                                # http://localhost:3001/health
# second terminal:
cd ~\artisanat\apps\web ; npm install ; npm run dev              # http://localhost:3000
```

---

## 6. CURRENT STATE OF THE CODE

**API endpoints that exist and were tested end-to-end**

| Method | Route | Notes |
|---|---|---|
| GET | `/` | "Hello World!" |
| GET | `/health` | `{"status":"ok","database":"up"}` |
| POST | `/auth/register` | phone `+216XXXXXXXX`, fullName, password (8–128). Creates `CUSTOMER`. 409 if phone exists. |
| POST | `/auth/login` | sets `session` cookie (httpOnly, sameSite=lax, 7 days), 204 |
| GET | `/auth/me` | needs cookie (`SessionGuard`) |
| POST | `/auth/logout` | deletes the session, clears cookie, 204 |

**Prisma schema today** (`apps/api/prisma/schema.prisma`)
```prisma
enum Role { ADMIN ARTISAN CUSTOMER }

model User {
  id String @id @default(uuid(7)) @db.Uuid
  phone String @unique
  email String? @unique
  passwordHash String
  fullName String
  role Role @default(CUSTOMER)
  isActive Boolean @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  artisan ArtisanProfile?
  sessions Session[]
}
model ArtisanProfile {
  id String @id @default(uuid(7)) @db.Uuid
  userId String @unique @db.Uuid
  user User @relation(fields: [userId], references: [id])
  displayName String
  region String
  bio String?
  createdAt DateTime @default(now())
}
model Session {
  tokenHash String @id
  userId String @db.Uuid
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  expiresAt DateTime
  createdAt DateTime @default(now())
  @@index([userId])
}
```

**Technical gotchas learned (do not forget)**
1. **No npm workspaces / no root `package.json`**: npm crashed with `edgesOut`. Each app has its own `node_modules`. Run npm commands inside `apps/api` or `apps/web`.
2. `apps/api/.npmrc` contains `legacy-peer-deps=true`.
3. API is **ESM**: relative imports need the `.js` extension (`from './app.service.js'`).
4. API listens on **3001** (Next uses 3000).
5. The Prisma client is generated into `apps/api/src/generated/prisma` (ignored by Git): run `npx prisma generate` after every clone and every schema change.
6. The 2 existing migration files were written by hand and applied successfully. **For all new migrations, let Prisma generate them**: `npx prisma migrate dev --name <name>`.
7. `@nestjs/observe` was removed on purpose. Say **No** to Observe and agent skills when scaffolding Nest.
8. Stay on Prisma **7.x** (`prisma@7`, `@prisma/client@7`) until ART-120.
9. `npm install` warns that `argon2` has install scripts: if argon2 fails to load, run `npm install-scripts approve argon2` then `npm rebuild argon2`.
10. `git config` line endings: repo has `.gitattributes` with `* text=auto eol=lf`; CRLF warnings on Windows are harmless.

---

## 7. WORKING CONVENTIONS

**Git:** `main` always works. One branch per task: `feat/ART-12-roles-guard`, `fix/ART-xx-…`, `chore/ART-xx-…`. Commit style: `feat(auth): add RolesGuard (ART-12)`. Merge through a Pull Request, squash or `--no-ff`. Until ART-12 (branch protection) is done, docs-only commits may go straight to `main`; after that, everything goes through a Pull Request.

**Definition of Done (every task):** code in a PR · CI green · at least one test for new logic · no secret in Git (`git status` shows no `.env`) · README/PROJECT_PLAN updated if behaviour changed · manual check done and output validated.

**Code rules:** DTO + `class-validator` on every input · never return `passwordHash` · every endpoint of an artisan/customer filters by the **authenticated user id** (never by an id sent by the client) · money in millimes · transactions for anything touching several tables · errors use Nest exceptions with clear French messages.

**Testing:** Vitest. Unit tests for pure logic (money, commission, status machine). E2E tests (supertest) for permissions and the order flow against a test database.

---

## 8. ROADMAP — EPICS, STORIES, ACCEPTANCE

Legend: `[x]` done · `[ ]` to do · **P1** = needed for MVP · **P2** = after MVP · size S/M/L ≈ ½ day / 1–2 days / 3+ days.

### E1 — Foundations (DONE)
- [x] ART-01 Monorepo, Docker Compose, PostgreSQL 18
- [x] ART-02 NestJS API (ESM) + Next.js web scaffolds
- [x] ART-03 Prisma 7 + `User`, `ArtisanProfile`, `Session` + `/health`
- [x] ART-04 Register / login / me / logout with cookie sessions (tested)
- [x] ART-05 Push to GitHub (commit `529f976`)
- [x] ART-06 Check `npx prisma migrate dev` → "Already in sync" (S)
- [x] ART-07 Install and run `apps/web` (`npm install`, `npm run dev`, page on :3000) (S)
- [x] ART-08 Decision: no Jira; progress is tracked in this file (update checkboxes + CURRENT POSITION each session)

### E2 — CI/CD & quality  (Sprint 1, P1)
- [ ] ART-10 GitHub Actions workflow `api`: install, `prisma generate`, build, test, lint, with a PostgreSQL service container (M). *Accept:* PR shows green check; failing test turns it red.
- [ ] ART-11 Workflow `web`: install, lint, build (S).
- [ ] ART-12 Branch protection on `main` (PR required, checks required) + PR template (S).
- [ ] ART-13 Dependabot for `apps/api`, `apps/web`, GitHub Actions (S).
- [ ] ART-14 Vitest e2e for auth: register, duplicate 409, bad login 401, me, logout (M). Uses a separate test DB.
- [ ] ART-15 `helmet`, global exception filter, structured logger (pino) (S).

### E3 — Roles & accounts  (Sprint 1, P1)
- [ ] ART-20 `@Roles()` decorator + `RolesGuard` + tests for the 3 roles (M).
- [ ] ART-21 Seed script for the first admin (`ADMIN_PHONE`, `ADMIN_PASSWORD` from env) (S).
- [ ] ART-22 `POST /admin/artisans`: admin creates User(ARTISAN)+ArtisanProfile with a temporary password (M). *Accept:* artisan can log in; customer cannot call it (403).
- [ ] ART-23 Admin: list / get / update / (de)activate artisans (M). Deactivated user's sessions stop working.
- [ ] ART-24 Rate limiting (`@nestjs/throttler`) on login/register (S).
- [ ] ART-25 Change own password; admin can reset an artisan's password; other sessions invalidated (M).
- [ ] ART-26 Scheduled cleanup of expired sessions (S).
- [ ] ART-27 Web ↔ API integration: CORS with credentials in dev, same-origin reverse proxy in prod, cookie `secure` in prod (M).

### E4 — Catalogue  (Sprints 2–3, P1)
- [ ] ART-30 `Category` (name, slug, parent, position, isActive) + admin CRUD (M).
- [ ] ART-31 `Product` model: name, short/long description, price (millimes), category, artisan, materials, dimensions, color, weight, status enum, timestamps (M).
- [ ] ART-32 Admin product CRUD + status workflow `DRAFT → PENDING_REVIEW → PUBLISHED/REJECTED → ARCHIVED`, invalid transitions refused (L).
- [ ] ART-34 Images: upload to Cloudflare R2, resize/WebP with `sharp`, `ProductImage` with position; first image = cover (L).
- [ ] ART-35 Public catalogue API: only `PUBLISHED`; filters (category, price range, availability); sort (newest, price); text search (`pg_trgm`); pagination (L).
- [ ] ART-36 Public product detail API + similar products (M).
- [ ] ART-37 Stock: `stockAvailable`, `stockReserved`, `isMadeToOrder` (M).
- [ ] ART-38 Artisan read-only product list + "request a change" message to admin (M).
- [ ] ART-39 Product variants (P2).

### E5 — Storefront (web)  (Sprints 3–4, P1)
- [ ] ART-40 Design tokens (colours, fonts), Tailwind theme, header/footer, mobile-first layout (L). *Inspiration:* Darido (navigation by use, "choose by material", reassurance bar) + Zalando (clean grid, visible filters, favourites).
- [ ] ART-41 API client for Next (server components + cookies) (M).
- [ ] ART-42 Home page (hero, featured products, categories, artisans to discover) (M).
- [ ] ART-43 Catalogue page: grid, filters, sort, pagination (L).
- [ ] ART-44 Product page: gallery, description, price, availability, add to cart (M).
- [ ] ART-45 Cart (multi-artisan), quantity change, totals, server-side price validation (M).
- [ ] ART-46 Checkout: delivery address, **cash on delivery**, summary, confirmation page (L).
- [ ] ART-47 Customer pages: register, login, profile, addresses, orders history, order tracking (L).
- [ ] ART-48 Static pages: about, mission, FAQ, contact, privacy, terms, delivery, returns (M).
- [ ] ART-49 Arabic + RTL with `next-intl` (P2).
- [ ] ART-4A SEO: metadata, sitemap, Open Graph (P2).

### E6 — Orders  (Sprint 4, P1)
- [ ] ART-50 Models `Address`, `Order`, `SubOrder`, `OrderItem` with price/commission snapshots (M).
- [ ] ART-51 `POST /orders`: validate cart, **split by artisan**, reserve stock, all in one DB transaction, payment method `COD` (L). *Accept:* 1 order with 3 items from 2 artisans → 1 Order + 2 SubOrders.
- [ ] ART-52 SubOrder status machine + computed Order status ("partially delivered") (L). Unit tests on every allowed/forbidden transition.
- [ ] ART-53 `OrderStatusHistory` (who, when, from → to) (S).
- [ ] ART-54 Artisan: list **own** sub-orders only, confirm availability, report a problem (M). *Accept:* artisan A gets 404/403 on artisan B's sub-order.
- [ ] ART-55 Admin: list/detail orders, change statuses, cancel (M).
- [ ] ART-56 Cancellation & returns at sub-order level; stock released (L).
- [ ] ART-57 Customer: own orders list/detail only (S).

### E7 — Finance  (Sprint 5, P1)
- [ ] ART-60 `Money` utility (millimes ints, safe rounding) + settings table with the global commission rate (S).
- [ ] ART-61 Commission computed per sub-order with the **frozen** rate; gross / commission / net visible (M).
- [ ] ART-62 `LedgerEntry` append-only; corrections = reversing entries (M).
- [ ] ART-63 COD collection: admin marks "cash collected" on a delivered sub-order (S).
- [ ] ART-64 `Payout` + `PayoutItem`: admin records a manual payout (artisan, amount, date, method, linked sub-orders, reference); a sub-order cannot be paid twice (L).
- [ ] ART-65 Refunds (partial/full) adjust the ledger without deleting history (M).
- [ ] ART-66 Reports (by period, by artisan) + CSV export (M).
- [ ] ART-67 Printable payout receipt page for signature (S).
- [ ] ART-68 Per-category commission rates (P2).

### E8 — Artisan space  (Sprint 5, P1)
- [ ] ART-70 Dashboard API + page: new orders, pending, preparing, active products, total sales, commission, net due, already paid (M).
- [ ] ART-71 Orders pages: list, detail, confirm availability / report problem (M).
- [ ] ART-72 Finance pages: per-order gross / commission / net, pending, paid, payout history (M).
- [ ] ART-73 Profile page (sensitive edits go through admin) (S).
- [ ] ART-74 Very simple mobile-first UI, no technical vocabulary (S).

### E9 — Admin space & manual delivery  (Sprint 6, P1)
- [ ] ART-80 Dashboard: customers, active artisans, published products, orders by status, revenue, commissions, amounts due, payouts; period filter (L).
- [ ] ART-81 Artisans pages (create, edit, activate, sales, payouts) (M).
- [ ] ART-82 Products pages (create, photos, review queue, publish/reject) (L).
- [ ] ART-83 Orders pages (detail, statuses, cancellations, returns) (L).
- [ ] ART-84 Customers pages (list, history, deactivate) (S).
- [ ] ART-85 `Shipment` model + manual status updates with timestamp + incidents (wrong address, unreachable, failed, returned) (L).
- [ ] ART-86 Basic in-app notifications for admin and artisan (new order, status change, payout) (M).
- [ ] ART-87 Finance pages (sales, commissions, payouts, refunds, export) (M).

### E10 — Security & audit  (Sprint 6, P1)
- [ ] ART-90 `AuditLog` (who, action, entity, before/after, date) written by an interceptor for: account changes, price changes, publish/unpublish, order changes, finance edits, payouts, refunds (L).
- [ ] ART-91 Isolation tests from the spec: artisan A cannot read B's orders or revenue; customer cannot read others' orders; unauthorised routes return 403 (M).
- [ ] ART-92 Financial tests: commission, net, rounding, refunds, partial delivery, **no double payout** (M).
- [ ] ART-93 Order-flow tests: single product, several products one artisan, several artisans, product unavailable, cancel, failed delivery, return, partial refund (L).
- [ ] ART-94 Security review: validation on all inputs, headers, cookie flags, secrets scan, `npm audit` (M).

### E11 — Production  (Sprint 7, P1)
- [ ] ART-100 Dockerfiles for api and web (multi-stage, non-root) (M).
- [ ] ART-101 `compose.prod.yaml`: api, web, db, Caddy (M).
- [ ] ART-102 Buy VPS (check availability/price first: Hetzner CX33 ≈ €8.99/month if in stock, else OVHcloud VPS-2 ≈ $8.50/month), harden SSH, firewall, Docker (M).
- [ ] ART-103 Domain + Cloudflare DNS, HTTPS through Caddy (S).
- [ ] ART-104 Secrets/env management on the server (S).
- [ ] ART-105 Deploy workflow (GitHub Actions → SSH, run migrations, restart) (L).
- [ ] ART-106 Nightly `pg_dump` to a private R2 bucket + **restore test** + retention (M).
- [ ] ART-107 Monitoring: Sentry for errors, uptime check, log rotation (M).
- [ ] ART-108 Runbook (deploy, rollback, restore, incident) (S).
- [ ] ART-109 Final acceptance walkthrough against the 18 acceptance criteria of the spec (M).

### E12 — After MVP (P2)
- [ ] ART-110 WhatsApp Business notifications to artisans (consent, templates, history)
- [ ] ART-111 E-mail (Resend) + password reset by e-mail
- [ ] ART-112 Online payment (e.g. Konnect) — verify fees and API at that time
- [ ] ART-113 Delivery-partner portal (`DELIVERY_PARTNER` role)
- [ ] ART-114 Reviews with moderation
- [ ] ART-115 Marketing: promotions, collections, featured artisans
- [ ] ART-116 Arabic/RTL (same as ART-49)
- [ ] ART-117 Loyalty, coupons, recommendations
- [ ] ART-120 Upgrade to Prisma 8 stable (separate branch, read migration guide first)

---

## 9. SPRINT PLAN  (1 sprint ≈ 1 week of focused work, adjust to reality)

| Sprint | Goal | Epics / tasks | Demo at the end |
|---|---|---|---|
| 0 | Finish setup (DONE) | ART-06, 07, 08 | web + api running locally, code on GitHub |
| 1 | Safe foundations | E2 + E3 | CI green, admin creates an artisan who logs in |
| 2 | Catalogue admin | ART-30…32, 34, 37 | admin publishes a product with photos |
| 3 | Public catalogue | ART-35, 36, 40…44 | customer browses and opens a product |
| 4 | Ordering | ART-45…47, E6 | multi-artisan order split into sub-orders |
| 5 | Money & artisan space | E7 + E8 | artisan sees sales, commission, net due; admin records a payout |
| 6 | Admin & safety | E9 + E10 | admin runs everything; isolation + finance tests pass |
| 7 | Go live | E11 | site online on HTTPS with working backups |

---

## 10. PLANNED DATA MODEL (to build progressively)

`Category` · `Product` · `ProductImage` · `Address` · `Order` · `SubOrder` · `OrderItem` · `OrderStatusHistory` · `Shipment` · `ShipmentEvent` · `LedgerEntry` · `Payout` · `PayoutItem` · `Setting` (commission rate) · `AuditLog` · `Notification` · (P2: `Review`, `Promotion`, `ProductVariant`).

Rules: all ids are UUID v7 (`@default(uuid(7)) @db.Uuid`); money fields are `Int` named `…Millimes`; every table that needs it has `createdAt`/`updatedAt`; never hard-delete financial or order data.

---

## 11. COSTS (to re-check when buying)

VPS ≈ €8.50–9/month · `.com` domain ≈ 15 TND/year (verify renewal) · Cloudflare free · R2 free tier (10 GB) · Resend free tier (post-MVP) · GitHub free · **Expected running budget ≈ 30–60 TND/month** (excludes developer time, marketing, delivery, legal fees).

---

## 12. SESSION LOG  (add one line per session)

| Date | Done | Next |
|---|---|---|
| 2026-12-16 | ART-01…04 (setup, Prisma, auth) | — |
| 2026-12-22 | PC reformatted; project rebuilt from zip | reinstall tools |
| 2026-12-27 | Docker/Git/Node reinstalled; auth re-tested; pushed to GitHub (ART-05); full plan written; Jira dropped (ART-08); ART-06 and ART-07 validated | ART-10 |

---

## 13. RESUME PROMPT (copy this under the file when starting a conversation)

```text
Here is my project file. Continue at task ART-__.
Follow section 0 (instructions). Environment: Windows, PowerShell.
Give me one block of commands, then wait for my output.
```
