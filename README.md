# Derech Global — Career Development, Recruitment & Job Marketplace Platform

**Tagline:** *Paving Global Paths for Careers and Businesses.*  
**Operating Headquarters:** Lagos State, Nigeria (Nationwide & International Coverage)  
**Official Public WhatsApp Desk:** `+2349068416416` ([https://wa.me/2349068416416](https://wa.me/2349068416416))  
**Live Global HTTPS Preview:** [https://derech-global-preview.onrender.com](https://derech-global-preview.onrender.com) *(Render Cloud • Auto-deploys on push to `main`)*  

Built with **100% visual and interactive fidelity** to the supplied `skillhunt-master` Bootstrap 4/SCSS design system on a full-stack **Next.js (App Router, TypeScript) + PostgreSQL (Prisma ORM)** architecture with **$0/year recurring plugin licensing**.

## Core Capabilities

- **Exact Skillhunt Master Visual & Animation System:** Preserves `#206dfb` primary, `#fdab44` amber secondary, `#207dff → #a16ae8` gradient, `Source Sans Pro`, all 4 icon fonts (`Flaticon`, `Icomoon`, `Ionicons`, `Open Iconic`), sticky navbar state machine (`scrolled`/`awake`/`sleep`), staggered `.ftco-animate` waypoint reveals, hover transitions, `#ftco-loader` SVG preloader, and responsive breakpoints.
- **Career Development Services & Online Ordering (`/services`):** 8 core services (International CV, Nigerian CV, Academic CV, Cover Letter, SOP, Personal Statement, Motivational Letters, LinkedIn Optimisation) + career bundles with private CV uploads, discount codes, Paystack/Flutterwave/Bank Transfer checkout, and secure completed-file delivery.
- **Verified Job Marketplace (`/jobs`):** 15-dimension search & filter, 100% free for candidates, Google `JobPosting` JSON-LD structured data with automated expiry enforcement, duplicate detection, verified employer badges, and Job Scam Reporting (`/report-scam`).
- **Central Recruitment Screening Gate (`/admin` ATS):** Every job application enters Derech Global’s central ATS first for rating, internal notes, and consent verification before being shared with authorised employers.
- **Candidate Portal (`/candidate`):** Profile builder with live completion meter, private CV vault, 8-stage application tracker, saved jobs, service orders, job alerts, and NDPA 2023 data export & account deletion controls.
- **Employer Portal (`/employer`):** Strictly tenant-isolated dashboard with company verification/CAC upload, vacancy drafting/pausing/closing, Derech Global approved shortlist viewer, managed recruitment quotations, and invoices.
- **Owner & Staff Admin Control Panel (`/admin`):** Zero-developer-dependency CMS (pages, blog, verified testimonials, branding), live price & WhatsApp number configuration, 8-role RBAC staff permissions, TOTP 2FA, immutable audit logs, soft-delete trash recovery, authorised public API feed importer (Arbeitnow/Remotive -> Moderation Queue), and CSV BI exports.
- **WhatsApp-First Public Communication:** Every public enquiry button routes to the Admin-editable official WhatsApp number (`+2349068416416`) with context-aware prefilled messages and privacy-compliant click attribution tracking, while sensitive CVs/certificates stay strictly inside secure website forms.

## Quick Local Setup

```bash
cp .env.example .env
# Update DATABASE_URL and OWNER_ADMIN_PASSWORD in .env
npm install
npx prisma db push
npm run db:seed
npm run build
npm run start
```

## Automated End-to-End Verification

With the server running on `http://localhost:3000`:

```bash
npm run test:e2e
```

See [docs/OWNER_HANDOVER_AND_OPERATIONS.md](docs/OWNER_HANDOVER_AND_OPERATIONS.md) for full Owner Handover, Production Deployment, Backup/Recovery, and Legal Compliance instructions.
