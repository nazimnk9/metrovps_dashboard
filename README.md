# MetroVPS Console (frontend)

Next.js 16 (App Router, Server Actions) · React 19 · Tailwind CSS 4 · TypeScript

**It runs on sample data.** No real server, payment, account or email is touched.

## Run

```bash
npm install
cp .env.example .env.local   # skip if .env.local exists; set SESSION_SECRET and DEMO_PASSWORD
npm run dev                  # http://localhost:3000
npm run build && npm start   # production; needs ALLOW_DEMO=true while on sample data
```

Sign in with `DEMO_EMAIL` / `DEMO_PASSWORD` from `.env.local`.

## Pages

| Group | Pages |
|---|---|
| Auth | sign in (with 2FA step and one-click demo sign-in), create account, reset password (6-digit code shown on screen in demo mode) |
| Dashboard | balance, stats, fleet health, action needed, monthly spending, renewals, account health (incl. backup check) |
| Activity | activity log of every account change, grouped by day, CSV export |
| B2B | reseller pricing, API key and IP whitelist, ledger (CSV export), credit transfer |
| Domain | .bd registration with document upload, my domains (CSV export), DNS zones and records |
| Service | order a VPS, my services (CSV export, power controls), server details with snapshots (create, restore, delete, daily auto-backup) and per-server activity, IPs and reverse DNS |
| Security | two-factor (TOTP, asked at sign-in once enabled), SSH keys, passkeys |
| Billing | add funds (auto-apply credit pays due invoices), invoices (CSV export), printable invoice `/invoice/[id]` with Print / Save PDF |
| Support | open ticket, ticket list, replies |
| Account | profile, information, email preferences, change password |

CSV exports live at `/api/export/{invoices,ledger,services,domains,activity}`; they require a signed-in session and
neutralise spreadsheet formulas. The invoice page is a plain light-theme sheet, outside the console shell, so printing
or saving as PDF gives a clean document. Snapshots and auto-backup are simulated by the mock store (no disk is copied).

Demo behaviour: accounts, sessions' data, changed passwords and 2FA live in memory and reset when the server restarts.
Registering creates a real account in the mock store (hashed with scrypt) and signs you in; new accounts share the
sample workspace so every page has data. "Try the demo account" signs in as `DEMO_EMAIL` directly while `ALLOW_DEMO=true`.
Password reset generates a 6-digit code that the page shows instead of emailing it.
Uploads are checked for type and size, then discarded. Passkeys are list entries only (no WebAuthn).
Coupon `DEMO10` is made up. Domain price, OS versions, application list, the SSH Keys page and the profile
"Information" and "Email Preferences" fields are assumptions to confirm against the real system.

## Architecture

```
src/
  app/(auth)/        sign in, register, forgot password
  app/(console)/     overview, activity, b2b, domains, dns, deploy, servers, ips, security, billing, support, settings
  app/invoice/[id]/  printable invoice sheet (outside the console shell)
  app/api/export/    CSV export route handlers (session required)
  features/<domain>/ server actions + components for that domain
  components/        shared UI and layout
  server/            server-only: env, session, auth gate (dal), rate limit, backend adapter
  proxy.ts           per-request CSP, early redirect
```

Data flow: page or action → `requireUser()` → `backend()` → adapter.

## Security in place

- Encrypted session cookie (`httpOnly`, `SameSite=Lax`; `Secure` + `__Host-` in production)
- Auth checked in every protected page and action, not only in the proxy
- Input validated on the server with Zod
- Nonce-based Content Security Policy, HSTS, frame denial and related headers
- Server Actions' built-in Origin check against cross-site requests
- Rate limits on every action, with tighter ones for sign-in, 2FA codes, password checks and tickets

## Before going live

1. Implement `Backend` (`src/server/backend/types.ts`) against the real API, add it to `BACKEND` in `server/env.ts`
   and select it in `backend/index.ts`. Every method must enforce ownership. Set `ALLOW_DEMO=false`.
2. Add what needs the real backend: email delivery for the reset code (and remove the on-screen demo code), passkey
   sign-in (WebAuthn), captcha (Turnstile; add it to the CSP), real payment gateway. `registerAccount` and
   `requestPasswordReset`/`resetPassword` in `Backend` are the hooks for your account service.
3. Confirm plans, prices and lists in `src/lib/catalog.ts`. Commission rates and money rules must come from the backend.
   Scan and store uploads safely. Keep TOTP secrets encrypted and add recovery codes.
4. Sessions are stateless: signing out clears the browser cookie but cannot revoke a copied one. Use the backend's
   sessions if you need revocation.
5. The rate limiter is per process. Use a shared store for more than one instance, and add an IP limit at the reverse proxy.
6. Snapshots, activity entries and the derived invoice PDF are demo features: wire `createSnapshot`/`restoreSnapshot`/
   `deleteSnapshot`/`setAutoBackup` and the activity log to the real API (snapshots must be real disk copies, with limits).
   CSV exports read the same account data, so they follow automatically once the adapter is real. Rate-limit the export
   route at the reverse proxy for large accounts.
7. Add automated tests and have the security reviewed.
