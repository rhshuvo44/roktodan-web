# RoktoDan Web — Deployment Documentation (Vercel)

Deployment runbook for the `roktodan-web` repository: a Next.js App Router
application (see `CLAUDE.md` §2 for the Sprint 1 technology stack) deployed to
**Vercel** as the primary platform. The backend is a separate repository
(Node.js + Express.js + TypeScript on PostgreSQL) — see
`../../roktodan-backend/docs/DEPLOYMENT.md`. This web app consumes that backend
over HTTPS; it does not bundle it.

> **Status: NOT YET DEPLOYABLE.** As of 2026-12-14 the repository contains only
> the Sprint 1 specification (`CLAUDE.md`) and brand reference images — there is
> no Next.js application (`package.json`), `.env.example`, or build output yet.
> This runbook is the prospective procedure to execute once Sprint 1 is built,
> and §1.12 lists what blocks the first production deploy. After the first
> successful deploy, update this document with the observed settings (exact
> Node version, build commands, domains) instead of leaving prospective values.

> **Placeholders:** `<WEB_DOMAIN>` and `<API_DOMAIN>` below stand for the real
> production web and API hostnames, which are not yet decided/recorded. Replace
> every placeholder before go-live (§1.12, W-B5). Never commit real secrets to
> this repository; `NEXT_PUBLIC_*` variables are public by design (§1.5).

## Contents

- [1. Deployment Platforms](#1-deployment-platforms)
  - [1.1 Web — Vercel (Primary)](#11-web--vercel-primary)
  - [1.2 Connect the GitHub repository](#12-connect-the-github-repository)
  - [1.3 Build settings](#13-build-settings)
  - [1.4 Environments: Production, Preview, Development](#14-environments-production-preview-development)
  - [1.5 Environment variables](#15-environment-variables)
  - [1.6 API base URL and backend contract](#16-api-base-url-and-backend-contract)
  - [1.7 Custom domain and HTTPS](#17-custom-domain-and-https)
  - [1.8 Automatic deployments](#18-automatic-deployments)
  - [1.9 Rollback and redeployment](#19-rollback-and-redeployment)
  - [1.10 Troubleshooting](#110-troubleshooting)
  - [1.11 Post-deployment verification](#111-post-deployment-verification)
  - [1.12 Known blockers before first production deploy](#112-known-blockers-before-first-production-deploy)

---

## 1. Deployment Platforms

### 1.1 Web — Vercel (Primary)

- Deploy the Next.js App Router application to Vercel.
- Vercel provides Git-triggered deployments, per-PR preview URLs, automatic
  HTTPS for attached domains, and instant rollback to any previous production
  deployment — which matches the rollout needs in §1.8/§1.9.
- The application talks to the RoktoDan backend API over HTTPS (§1.6). Server
  secrets (JWT secrets, SMS keys, database credentials) never belong in this
  project; they live only on the backend host.

### 1.2 Connect the GitHub repository

Prerequisite: the Sprint 1 application exists in the repository and is pushed
to GitHub (currently not the case — §1.12, W-B1). Then:

1. Sign in at vercel.com with the GitHub account/org that owns the repository.
2. **Add New → Project → Import Git Repository**, select `roktodan-web`.
3. Import with framework preset **Next.js** (auto-detected once a Next app is
   present) and **Root Directory `.`** — the app lives at the repository root.
   Only change Root Directory if the app is ever moved into a subdirectory; in
   that case record the new value here.
4. Do not deploy yet: first configure environments and variables (§1.4–§1.5),
   then trigger the first production deployment (§1.8).
5. CLI alternative for an existing checkout: `npx vercel link` inside the repo
   root to attach the local project to the Vercel project.

### 1.3 Build settings

Project Settings → General / Build:

| Setting | Value | Notes |
|---|---|---|
| Framework Preset | Next.js | Auto-detected from the scaffolded app |
| Root Directory | `.` | Repository root contains the app (§1.2) |
| Install Command | `npm install` (default) | Commit `package-lock.json`; never commit `node_modules` |
| Build Command | `npm run build` (default) | Runs the Next.js production build |
| Output Directory | default | Managed by the Next.js preset — do not override |
| Node.js Version | pin at scaffold time | Set an LTS version in project settings / `.nvmrc` and keep it consistent with local development; record the chosen version here once Sprint 1 exists |

Note: Vercel's Next.js build runs type checking and linting. With TypeScript
strict mode (spec §2), type/lint errors fail the deployment — fix the code
locally (`npm run typecheck`, `npm run lint`, `npm run build` per spec §15)
rather than disabling the checks as a lasting fix (§1.10).

### 1.4 Environments: Production, Preview, Development

Vercel has three environment scopes; configure variables per scope
(Settings → Environment Variables):

| Vercel environment | Triggered by | API it should point to | Purpose |
|---|---|---|---|
| **Production** | Pushes to `main` | Production backend `https://<API_DOMAIN>` | Live site on `<WEB_DOMAIN>` |
| **Preview** | Pull requests / non-`main` branches | **Staging** backend (separate deployment) | Reviewable preview at a `*.vercel.app` URL |
| **Development** | `vercel env pull` for local dev | Local/staging backend | Local `next dev` configuration mirror |

Rules:

- Preview deployments must **not** point at the production backend for OTP
  testing — test sign-ins would pollute production data. A staging backend
  deployment is required first (backend runbook §9); until it exists, previews
  are for UI review against a clearly non-production backend only (W-B6).
- The same variable name can (and should) hold different values per environment.
- Changing a variable in one scope does not affect the others.

### 1.5 Environment variables

Per `CLAUDE.md` §13, the web app's client-visible configuration is exactly two
variables (`.env.example` with these keys is a Sprint 1 deliverable — create it
when scaffolding; it does not exist yet):

| Variable | Required | Example (Production) | Notes |
|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes | `https://<API_DOMAIN>` | Backend API base URL (§1.6). HTTPS required in Production/Preview. No trailing slash. |
| `NEXT_PUBLIC_APP_URL` | Yes | `https://<WEB_DOMAIN>` | Canonical app URL for this environment (metadata, redirects). Preview scope gets its preview URL value. |

Critical `NEXT_PUBLIC_*` behaviour:

- Values are **inlined into the client bundle at build time**. Setting or
  changing them requires a **redeploy** to take effect (§1.9, §1.10).
- They are visible to every visitor's browser. **Never** place backend secrets
  (JWT secrets, SMS API keys, `DATABASE_URL`) in this project.
- Local development mirrors them in `.env.local` (git-ignored); never commit
  real `.env` files.

### 1.6 API base URL and backend contract

**Convention (pin this in the Sprint 1 client code and keep it identical in
every environment):** `NEXT_PUBLIC_API_URL` is the API origin with no trailing
path or slash, e.g. `https://<API_DOMAIN>`, and client code appends the
versioned paths below.

Live backend endpoints (verified against `roktodan-backend/src/app.ts`; full
reference in the backend runbook §10 — branch on `error.code`):

```
POST /api/v1/auth/otp/request     POST /api/v1/auth/refresh
POST /api/v1/auth/otp/verify      POST /api/v1/auth/logout
GET  /api/v1/auth/me              POST /api/v1/auth/logout-all
GET  /api/v1/health
```

Two contract gaps must be resolved before the web app can function end-to-end
in production (see §1.12):

1. **Profile endpoints not in backend yet.** The web spec (`CLAUDE.md` §6/§8)
   calls `GET /api/v1/users/me` and `PATCH /api/v1/users/me`. The backend
   currently mounts only `/api/v1/auth` and `/api/v1/health`, so profile pages
   will 404 until the backend ships user routes (W-B3).
2. **Refresh-token storage decision.** The web spec §7 requires refresh
   sessions in `HttpOnly, Secure, SameSite` cookies (never localStorage) with
   CSRF protection for cookie-authenticated mutations. The backend currently
   returns tokens in the JSON response body and sets no cookies. Pick one
   contract before go-live (W-B4): backend sets the HttpOnly cookie (+ CSRF
   defence), or an explicitly designed same-site arrangement — do not paper
   over this with localStorage refresh tokens, which the spec forbids.

Cross-origin notes:

- **CORS:** the backend currently uses open `cors()`. Before it is tightened
  to an allowlist (backend blocker B7), the allowlist must include the
  production origin `https://<WEB_DOMAIN>` and a decided policy for preview
  origins (`*.vercel.app`) — a security trade-off to record here when made.
- **Cookies across subdomains:** if the web and API are on different
  subdomains (`<WEB_DOMAIN>` vs `<API_DOMAIN>`), `SameSite` behaviour constrains
  the cookie contract in W-B4; `Secure` is mandatory and requires HTTPS (§1.7).

The web app also cannot go live before the backend itself is production-ready
(backend runbook §1.3: production SMS provider B1, Docker dependency fix B2,
CORS/rate-limit hardening B7). In particular, with the current `DevSmsProvider`
the backend silently drops OTP codes in production — web login cannot work
until that is fixed backend-side (§1.10).

### 1.7 Custom domain and HTTPS

1. Project Settings → **Domains** → Add `<WEB_DOMAIN>`.
2. Decide the canonical host (apex vs `www`) and make the other a redirect to
   it in the same Domains screen. Record the decision here: `<WEB_DOMAIN>`.
3. At the DNS registrar, create exactly the records Vercel shows for this
   domain/project (A/CNAME values are provided by the dashboard at setup time —
   copy them from there, not from old guides or this document).
4. Wait for Vercel to verify the domain, then confirm `https://<WEB_DOMAIN>`
   loads with a valid certificate. **HTTPS is automatic** via Vercel once DNS
   resolves to the project; no certificate files are managed manually.
5. Assign the domain to the **Production** environment only. Preview
   deployments keep their `*.vercel.app` URLs.
6. Verify the redirect (canonical host) and HTTPS on both hostnames.
   The API hostname `<API_DOMAIN>` and its TLS are backend-side concerns
   (backend runbook §8); the web project only consumes the URL.

### 1.8 Automatic deployments

With the GitHub integration connected (§1.2), deployments are automatic:

- **Push to `main`** → Production deployment on `<WEB_DOMAIN>`.
- **Pull request / other branch** → Preview deployment; the unique preview URL
  is posted on the PR for review. Preview URLs may sit behind Vercel
  Deployment Protection (team SSO) depending on project settings — production
  is unaffected; use share links for external reviewers if needed.
- Optional cost saving: Settings → Git → **Ignored Build Step** can skip
  builds for docs-only changes. If enabled, record the exact command here.

Guardrails:

- Vercel deployment is **not** a quality gate. Require the Sprint 1 checks
  (spec §15: `npm run build`, `npm run lint`, `npm run typecheck`, `npm test`,
  Playwright) as GitHub status checks on the PR before merging to `main`.
- Every production deployment records its commit SHA in the dashboard — use it
  to correlate rollbacks (§1.9) and bug reports.

### 1.9 Rollback and redeployment

**Instant rollback (UI):** Deployments tab → `…` menu on the last known-good
production deployment → **Promote to Production**. The previous build becomes
production immediately. CLI equivalent: `vercel rollback`.

**Redeploy:** Deployments tab → `…` → **Redeploy** (same commit, fresh build).
Required after changing any `NEXT_PUBLIC_*` variable (§1.5) or to clear a stale
build cache when troubleshooting (§1.10).

Caveats:

- Rollback restores that deployment's code and build-time inlined env values.
  It does **not** undo later dashboard env-var edits — if the incident was
  caused by an env change, fix the variable first, then redeploy/rollback.
- Rollback does not change the backend. If the incident is backend-caused
  (e.g. OTP SMS), roll back per the backend runbook §14 instead.

After any rollback: re-run the §1.11 verification checklist.

### 1.10 Troubleshooting

Build/runtime logs: dashboard → Deployments → select deployment → build logs;
runtime/function logs under the deployment's Logs view.

| Symptom | Likely cause | Fix |
|---|---|---|
| "No Next.js version detected" / no framework | App not scaffolded yet, or Root Directory points at the wrong folder | Complete Sprint 1 scaffold at repo root (or set Root Directory to the app folder), push, redeploy (§1.2) |
| Build error: module not found | Dependencies/lockfile not committed, or stale cache | Commit `package-lock.json` (never `node_modules`); redeploy with cache cleared once |
| Build error: Type error / ESLint | Strict TS + lint run during Vercel's Next build | Reproduce locally with `npm run typecheck` / `npm run lint` / `npm run build`; fix the code — do not permanently disable checks |
| API calls go to `undefined` or `localhost` in production | `NEXT_PUBLIC_API_URL` unset in the Production scope, or changed without redeploy | Set it in the correct environment scope, then **Redeploy** (§1.5) |
| Browser console: CORS error | Backend CORS allowlist missing this origin (notably preview URLs after backend hardening B7) | Add the exact origin on the backend; verify the `OPTIONS` preflight |
| Mixed-content blocked | `NEXT_PUBLIC_API_URL` is `http://` while the page is HTTPS | Switch to the `https://` API URL and redeploy |
| Login succeeds then immediately 401 / refresh loop | Refresh cookie not stored/returned (domain/`SameSite` mismatch) or unresolved W-B4 contract | Resolve the cookie contract (§1.6); check `Secure`/`SameSite`/domain attributes; verify backend token endpoints |
| OTP never arrives in production (dev worked) | Backend `DevSmsProvider` drops codes when `NODE_ENV=production` (backend blocker B1) | Backend must ship a real SMS provider; no web-side workaround exists |
| Profile page 404 | `GET/PATCH /api/v1/users/me` not implemented in backend yet (W-B3) | Blocked on backend user routes; do not fake profile data |
| Domain stuck in "Configuration Error" / SSL pending | DNS records wrong or not yet propagated | Re-copy records from Settings → Domains at the registrar; wait for propagation and re-verify (§1.7) |
| `next/image` fails for an external image | Remote host not allowlisted | Prefer local licensed imagery (spec §5); if remote, add `images.remotePatterns` for that host only |
| Preview URL demands login | Vercel Deployment Protection (SSO) enabled | Adjust project/team protection settings or share the deployment link; production is unaffected |
| Site unchanged after env-var edit | `NEXT_PUBLIC_*` values are baked in at build time | Redeploy the deployment (§1.9) |

### 1.11 Post-deployment verification

After the first production deploy — and after every rollback (§1.9) — verify:

- [ ] `https://<WEB_DOMAIN>` loads over HTTPS; canonical-host redirect works (§1.7).
- [ ] Bangla (default) locale renders with Hind Siliguri; English switcher works and persists (spec §10).
- [ ] OTP request/verify works against the **correct environment's backend** (test number only; staging for previews, §1.4).
- [ ] Session survives a page reload (`GET /api/v1/auth/me` succeeds); logout clears it.
- [ ] `/dashboard` redirects to login when logged out; profile blocks on W-B3/backend routes (expected until shipped — not faked).
- [ ] No errors in the browser console; mobile viewport spot-check (spec §15).
- [ ] Dashboard shows the intended commit SHA deployed to Production (§1.8).

### 1.12 Known blockers before first production deploy

| ID | Blocker | Needed from |
|---|---|---|
| W-B1 | Application not scaffolded — repo has spec + brand images only, no `package.json`/Next app/`.env.example` | Sprint 1 implementation (web `CLAUDE.md` §15 checks must actually run) |
| W-B2 | Backend not production-ready (runbook `roktodan-backend/docs/DEPLOYMENT.md` §1.3): B1 production SMS, B2 Docker `@prisma/client` fix, B4 migration step, B7 CORS/rate limits | Backend repo |
| W-B3 | `GET/PATCH /api/v1/users/me` specified by web (§6/§8) but not implemented in backend | Backend repo |
| W-B4 | Refresh-token contract: web spec §7 (HttpOnly cookie + CSRF) vs backend (tokens in JSON body, no cookies) — decide and implement before go-live (§1.6) | Joint web/backend decision |
| W-B5 | Real `<WEB_DOMAIN>` / `<API_DOMAIN>` and per-environment `NEXT_PUBLIC_*` values undecided; GitHub remote for this repo unverified | Project owner |
| W-B6 | No staging backend for Preview environments yet — previews must not test OTP against production (§1.4) | Backend deployment (§9 of backend runbook) |

---

**Related documents:** web spec `CLAUDE.md` (stack §2, auth §6–§7, env §13,
completion criteria §15); backend runbook
`../../roktodan-backend/docs/DEPLOYMENT.md` (§1.3 blockers, §8 TLS, §10 API
reference, §14 operations). Mobile deployment documentation is deferred until
`roktodan-mobile` exists.
