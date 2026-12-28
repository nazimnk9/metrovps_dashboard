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
| Dashboard | balance, stats, action needed, monthly spending, renewals, account health |
| B2B | reseller pricing, API key and IP whitelist, ledger, credit transfer |
| Domain | .bd registration with document upload, my domains, DNS zones and records |
| Service | order a VPS, my services (power controls), IPs and reverse DNS |
| Security | two-factor (TOTP, asked at sign-in once enabled), SSH keys, passkeys |
| Billing | add funds, invoices |
| Support | open ticket, ticket list, replies |
| Account | profile, information, email preferences, change password |

Demo behaviour: data lives in memory and resets when the server restarts (including a changed password and 2FA).
Uploads are checked for type and size, then discarded. Passkeys are list entries only (no WebAuthn).
Coupon `DEMO10` is made up. Domain price, OS versions, application list, the SSH Keys page and the profile
"Information" and "Email Preferences" fields are assumptions to confirm against the real system.

## Architecture

```
src/
  app/(auth)/        sign in, register, forgot password
  app/(console)/     overview, b2b, domains, dns, deploy, servers, ips, security, billing, support, settings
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
2. Add what needs the real backend: registration, password reset, passkey sign-in, captcha (Turnstile; add it to the CSP),
   real payment gateway.
3. Confirm plans, prices and lists in `src/lib/catalog.ts`. Commission rates and money rules must come from the backend.
   Scan and store uploads safely. Keep TOTP secrets encrypted and add recovery codes.
4. Sessions are stateless: signing out clears the browser cookie but cannot revoke a copied one. Use the backend's
   sessions if you need revocation.
5. The rate limiter is per process. Use a shared store for more than one instance, and add an IP limit at the reverse proxy.
6. Add automated tests and have the security reviewed.
