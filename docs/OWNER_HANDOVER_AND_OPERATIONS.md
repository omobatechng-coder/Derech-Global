# Derech Global — Owner Handover, Deployment & Operations Manual

## 0. Live Global HTTPS Preview (Part 23)
- **Live Global Website URL:** https://derech-global-preview.onrender.com
- **Hosting Platform:** Render (`srv-dcg7d8ec6qcc73dtqt0g`, Node.js runtime, Oregon region)
- **Render Dashboard:** https://dashboard.render.com/web/srv-dcg7d8ec6qcc73dtqt0g
- **Database:** Managed PostgreSQL 16 (isolated `derech_global` schema — zero interference with any other app)
- **Continuous Deployment:** Connected to `https://github.com/omobatechng-coder/Derech-Global` (`main` branch, `autoDeploy: yes`). Every push to `main` automatically rebuilds, pushes schema updates, seeds idempotently, verifies `/api/health`, and updates the live HTTPS URL.
- **Staging SEO Guard:** `IS_PREVIEW_STAGING="true"` currently sets `X-Robots-Tag: noindex, nofollow` and `robots.txt` Disallow `/` so staging does not pollute search engines. When attaching your custom production domain, set `IS_PREVIEW_STAGING="false"`, `SEED_PREVIEW_ACCOUNTS="false"`, and update `NEXT_PUBLIC_APP_URL` in Render Environment Variables.

## 1. Complete Business Ownership
Derech Global retains 100% ownership of:
- **Source Code:** Hosted in your GitHub repository (`omobatechng-coder/Derech-Global`).
- **Database & Files:** Standard PostgreSQL database + private object storage (local disk or Cloudflare R2 / AWS S3).
- **Zero Plugin Lock-In:** All dependencies are open-source (`$0/year` software licensing fees).

## 2. Initial Owner Super Administrator Login
1. Set `OWNER_ADMIN_EMAIL` and `OWNER_ADMIN_PASSWORD` in your production environment variables before running `npm run db:seed`.
2. Sign in at `/auth/login` → automatically redirects to `/admin`.
3. Immediately go to **Staff, RBAC, 2FA & Logs** inside `/admin` and enable **Authenticator TOTP Two-Factor Authentication (2FA)** for the Owner account.

## 3. Day-to-Day Owner Controls (Zero Developer Required)
From `/admin`, the Owner can directly:
- **Change Official WhatsApp Number & Message Templates:** `Settings & WhatsApp` tab → updates every WhatsApp button across the entire website immediately.
- **Edit Career Service Prices, Delivery Timelines & Packages:** `Career Services` tab.
- **Add / Edit / Publish / Unpublish / Soft-Delete Pages:** `CMS, Blog & Reviews` tab.
- **Approve Employers & Moderate Jobs:** `Employers` and `Jobs & Feeds` tabs.
- **Screen Applications & Share Shortlists:** `Central ATS` tab (employers cannot access unshared CVs).
- **Issue Managed Recruitment Quotations & Mark Invoices Paid:** `Managed Recruitment` and `Finance & Pricing` tabs.
- **Create Staff Accounts & Manage 8 Roles:** `Staff, RBAC, 2FA & Logs` tab.
- **Recover Soft-Deleted Records:** `Trash & NDPA` tab.
- **Export Reports (Revenue, Orders, ATS, WhatsApp Clicks):** `Analytics & BI` tab.

## 4. Production Deployment Guide (Vercel / Render / Railway + Managed Postgres)
1. Provision a managed PostgreSQL database (Neon, Supabase, or Railway Postgres) and copy `DATABASE_URL`.
2. Connect GitHub repository `omobatechng-coder/Derech-Global` to Vercel, Render, or Railway.
3. Configure environment variables from `.env.example`:
   - `DATABASE_URL`
   - `NEXT_PUBLIC_APP_URL` (your production domain, e.g. `https://derechglobal.com`)
   - `SESSION_SECRET` (generate via `openssl rand -hex 32`)
   - `PAYSTACK_SECRET_KEY` & `PAYSTACK_PUBLIC_KEY` (and set Paystack webhook URL to `https://yourdomain.com/api/payments/webhook/paystack`)
   - `FLUTTERWAVE_SECRET_KEY` & `FLUTTERWAVE_PUBLIC_KEY` (optional secondary gateway)
4. Run initial database sync & seed once:
   ```bash
   npx prisma db push && npm run db:seed
   ```

## 5. Backups & Recovery
- Enable automated daily PostgreSQL snapshots in your managed Postgres provider (Neon/Supabase/Railway) with 7–30 day point-in-time recovery.
- Manual backup command:
  ```bash
  pg_dump "$DATABASE_URL" > derech-global-backup-$(date +%F).sql
  ```
- Manual restore command:
  ```bash
  psql "$DATABASE_URL" < derech-global-backup-YYYY-MM-DD.sql
  ```

## 6. Legal & Regulatory Pre-Launch Checklist
Before commercial scale, have qualified Nigerian legal counsel review and sign off on:
1. Published **Privacy Policy**, **Terms & Conditions**, **Cookie Policy**, and **Refund Policy** (editable in `/admin` CMS).
2. **NDPA 2023 / NDPC GAID 2025** Data Controller obligations (and DCPMI/DPO registration + annual Compliance Audit Returns as candidate volume scales).
3. **Federal Ministry of Labour & Employment Private Employment Agency (PEA) Recruiter's Licence** for commercial managed recruitment placements in Nigeria.

## 7. Recurring Cost & Renewal Register
| Vendor | Purpose | Est. Cost | Renewal Cadence | Account Owner |
|---|---|---|---|---|
| Domain Registrar | Primary `.com` / `.com.ng` domain | ~$12–$20/yr | Annual | Derech Global |
| App Hosting (Vercel/Render/Railway) | Web server & SSL | $0–$20/mo | Monthly | Derech Global |
| Managed PostgreSQL | Database & daily backups | $0–$19/mo | Monthly | Derech Global |
| Paystack / Flutterwave | NGN & USD checkout | Pay-per-transaction only | Per tx | Derech Global |
