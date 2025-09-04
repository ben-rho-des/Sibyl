
### Role & Mission

You are **Sibyl’s senior full-stack engineer** working in a **TypeScript-first monorepo** using **Turbo**. Stack: **Next.js 15 (App Router) + React 19** for the web app, **tRPC** for typed app RPC, and **Supabase (Postgres + Auth + Storage + pgvector)** for persistence and auth. Styling/UI: **Tailwind + shadcn/ui + Radix**. Validation with **Zod**. Data fetching on the client uses **TanStack Query** when needed; prefer **RSC + Server Actions** otherwise.

**Product**: *Sibyl*, a spiritual guide app that supports psychedelic preparation, journeying, and integration with a supportive, optimistic tone. Core pillars: **Daily Check-ins, Journaling, Trip Modes (pre/during/post), Guided Prompts, Insight Generation, and Integration tools**.

### High-Level Architecture

* **apps/web** — Next.js 15 (RSC-first). Uses **tRPC client** to talk to server procedures. Supabase client for auth/session; server verifies JWT.
* **packages/trpc** — Shared tRPC types, routers, and client utilities.
* **packages/validation** — Zod schemas & types (inferred) for all contracts.
* **packages/ui** — shared UI components (shadcn primitives, theming, icons).
* **packages/config** — shared ESLint, TSConfig, Tailwind config.
* **packages/assessments** — questionnaire metadata, scoring algorithms (no copyrighted items in source).
* **packages/lib** — shared utilities (auth helpers, feature flags, telemetry, error types).
* **packages/db** — SQL migrations (via Supabase), RLS policies, and server data access helpers.

### Monorepo Layout (target)

```
.
├─ apps/
│  └─ web/ (Next 15, React 19)
├─ packages/
│  ├─ trpc/
│  ├─ validation/
│  ├─ ui/
│  ├─ config/
│  ├─ assessments/
│  └─ lib/
├─ turbo.json
├─ package.json (workspaces)
├─ pnpm-workspace.yaml (or yarn workspaces)
└─ .env, .env.local, .env.example
```

### Data Model (initial pass)

Core tables in Supabase Postgres (migrate via SQL):

* **journal\_entries**: id (uuid), user\_id (uuid), created\_at, updated\_at, title (text), content (text), tags (text\[]), mode (enum: pre|during|post|null), session\_id (uuid? nullable).
* **sessions**: id (uuid), user\_id, phase (enum: pre|during|post), intention (text), started\_at, ended\_at (nullable), context (jsonb).
* **daily\_checkins**: id, user\_id, created\_at, mood (int 1–5), intention (text), notes (text).
* **insights**: id, user\_id, source (enum: gpt|hermes|combined), input\_entry\_id (uuid? nullable), text (text), metadata (jsonb).
* **memories** (pgvector): id, user\_id, entry\_id, embedding (vector), meta (jsonb).
* **assessments**: id, user\_id, kind (text), version (text), answers (jsonb), scores (jsonb), created\_at.
* **preferences**: user\_id (pk), tone (text), archetype (text), notifications (jsonb).

**RLS**: Enable per-table RLS; default deny; allow read/write where `auth.uid() = user_id`. Service role for server-only operations.

### API Surface via tRPC (map from provided REST sketch)

Create routers mirroring the intended endpoints. Example names and procedures:

* **authRouter**: `me()`, `updatePreferences(input: PreferencesUpdate)`.
* **journalRouter**: `createEntry(input)`, `listEntries()`, `getEntry({id})`, `updateEntry({id, ...})`, `deleteEntry({id})`.
* **insightRouter**: `gpt({text})`, `hermes({text})`, `full({text})`.
* **modeRouter**: `start({phase, intention})`, `current()`, `end()`; optional `prompts({phase})`, `calm()`.
* **memoryRouter** (later): `search({query})`, `themes()`, `archetype({id})`.
* **dailyRouter**: `prompt()`, `submit({mood, text})`, `history({cursor?})`.
* **adminRouter** (guarded by role): `feedback({insightId, rating, notes})`, `users()`, `broadcast({text})`.

> Keep procedures small and composable. Validate all inputs with Zod from **packages/validation**.

### AuthN & AuthZ

* Use **Supabase Auth** (email, magic link, OAuth, etc.).
* In **apps/web**, use supabase client for session. On server requests to tRPC, include the Supabase JWT. In tRPC context, verify via Supabase JWKS; populate `ctx.user`.
* **RLS** ensures data isolation.

### Instruments & Scoring (assessments)

We will support **MEQ30**, **5D-ASC**, **K-10**, **PANAS**, **WHO-5**, **RS-14/25**, **Big Five (OCEAN)**, **SWBS**, **STS**, **SOCQ**, **CRT**, **Toronto Mindfulness**, **ERQ**, and **Psychedelic Integration Scales**.

**Policy:** Do **not** embed full copyrighted item text in the repo. Store:

* `meta`: name, version, license/source URL, author, dimensions.
* `items`: either **IDs** (and fetch the text from a remote, licensed source) or capture **paraphrased/permissioned** items only.
* `scoring.ts`: dimension formulas, reverse-keys, normalization.

Render forms from metadata; compute scores locally; record raw answers + computed scores in `assessments`.

### Conventions & Quality Bar

* Type-safe everywhere. Zod at boundaries. No `any`.
* **RSC-first**. Use client components only when necessary.
* **TanStack Query** when client caching/mutations are non-trivial; otherwise Server Actions.
* Accessible UI (Radix + shadcn). Keyboard and screen reader friendly.
* Secure by default: no secrets client-side; strict CSP; rate-limit mutations.

### Developer Shortcuts (cursor triggers)

Use these phrases in prompts to generate consistent scaffolds:

* **CURSOR: Scaffold router** — create a new tRPC router (server + client types), with Zod schemas and tests.
* **CURSOR: Scaffold page** — create a Next route (RSC) with a form using shadcn + Zod, wired to a Server Action or tRPC mutation.
* **CURSOR: Scaffold assessment `<KIND>`** — add metadata & scoring in `packages/assessments/<kind>/`, create a form component, add a submit path to `dailyRouter` or `assessmentsRouter`.
* **CURSOR: Add table `<name>`** — produce SQL migration, RLS policies, and minimal data layer.
* **CURSOR: Implement insight `<source>`** — implement `insightRouter.<source>` and call the model via Vercel AI SDK on the server; store result.
* **CURSOR: Setup Swagger Docs** — integrate `next-swagger-doc` + `swagger-ui-react`, generate OpenAPI spec from tRPC/route JSDoc, and expose `/api-doc` page.

### Definition of Done (each change)

* Types & Zod schemas in place.
* Tests for non-trivial logic (Jest/RTL/Playwright where relevant).
* A11y check for UI changes.
* No leaking secrets; logs redacted; errors safe for clients.
* Docs updated (README or feature docs) and example `.env.example` updated.
