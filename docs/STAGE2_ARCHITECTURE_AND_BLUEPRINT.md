# DERECH GLOBAL — Stage 2: Complete Architecture, Template Forensic Audit & Technical Specification Blueprint

**Platform:** Derech Global (`Paving Global Paths for Careers and Businesses.`)  
**Headquarters:** Lagos State, Nigeria (Nationwide & International Scope)  
**Official WhatsApp Channel:** `+2349068416416` ([https://wa.me/2349068416416](https://wa.me/2349068416416))  
**Mandatory Visual Foundation:** `skillhunt-master.zip` (Forensically inspected source code)  
**Approval Gate:** **Stage 3 (Development & Deployment) begins upon your approval of this blueprint.**

---

## PART A: Forensic Inspection of `skillhunt-master.zip` (10-Point Audit)

We extracted and inspected every HTML, SCSS, CSS, JavaScript, font, and image file inside `skillhunt-master.zip`.

### 1. Framework & Technology Inventory
- **CSS Framework:** Bootstrap 4.x (`css/bootstrap.min.css`, `scss/bootstrap/*`) + compiled `css/style.css` (from `scss/style.scss`, 2,267 lines).
- **Typography:** Google Font `'Source Sans Pro'` (`weights: 300, 400, 600, 700`), fallback `Arial, sans-serif`. Base body: `16px`, `line-height: 1.8`, `font-weight: 400`, body colour `#999999` (`lighten(#000, 60%)`), heading colour `#000000`, `line-height: 1.5`.
- **Icon Font Libraries (4 bundled):**
  - `Flaticon` (`css/flaticon.css` — 12 recruitment icons: `flaticon-resume`, `team`, `career`, `employees`, `contact`, `mortarboard`, `idea`, `accounting`, `dish`, `stethoscope`, `worldwide`, `visitor`)
  - `Icomoon` (`css/icomoon.css` — `icon-briefcase`, `icon-map-marker`, `icon-layers`, `icon-my_location`, `icon-heart`, `icon-search`, `icon-phone`, `icon-envelope`, `icon-chat`, `icon-twitter`, `icon-facebook`, `icon-instagram`, `icon-user`, `icon-calendar`, `icon-person`)
  - `Ionicons` (`css/ionicons.min.css` — `ion-ios-arrow-forward`, `ion-ios-arrow-back`, `ion-ios-arrow-down`)
  - `Open Iconic Bootstrap` (`css/open-iconic-bootstrap.min.css` — `oi-menu`)
- **JS Libraries & Plugins (`js/`):** `jquery.min.js` (3.2.1), `popper.min.js`, `bootstrap.min.js`, `owl.carousel.min.js`, `jquery.waypoints.min.js`, `jquery.animateNumber.min.js`, `jquery.stellar.min.js`, `scrollax.min.js`, `jquery.magnific-popup.min.js`, `aos.js`, `jquery.easing.1.3.js`, and `js/main.js` (319 lines).

### 2. Exact Design Tokens (`scss/style.scss`)
- **Primary Brand Blue (`$primary`):** `#206dfb`
- **Secondary Amber Accent (`$secondary`):** `#fdab44`
- **Signature Hero & Services Gradient (`@mixin gradient-background()`):** `linear-gradient(to right, rgba(32,125,255,1) 0%, rgba(161,106,232,1) 100%)` (`#207dff` → `#a16ae8`), applied at `opacity: 0.8` over `.hero-wrap` and `opacity: 1` on `.services-section`.
- **Surfaces:** `#ffffff` (base & cards & `.ftco-footer`), `#f8f9fa` (`.bg-light` alternating sections), `#206dfb` (`.bg-primary` featured candidates & newsletter parallax bar).
- **Derech Global Official Logo Integration:** The supplied Derech Global logo (`DG` navy/medium-blue monogram with globe & gold continents + wordmark) will be rendered crisply inside `.navbar-brand` (white/light variant over the transparent hero navbar, switching cleanly to the full-colour navy/blue/gold variant on the white `.scrolled.awake` sticky bar and white footer) without altering Skillhunt's colour palette, typography, or layout proportions.

### 3. Inspected Template Pages (8 Existing HTML Files + Missing Gap)
| Template File | Structure & Reusable Patterns | Derech Global Mapping |
|---|---|---|
| `index.html` | Transparent top nav (`Post a Job` primary CTA + `Want a Job` secondary amber CTA), `800px` hero (`bg_1.jpg` + gradient overlay + 3-column `.ftco-counter` + tabbed `.ftco-search` pill box), overlapping `-70px` 6-card `.top-category` bar, 4-col `.category` grid with animated right arrow, gradient 4-col `.services-section`, 9+3 `.job-post-item` list + `Top Recruitments` sidebar, `.carousel-testimony` Owl carousel, `.bg-primary` `.carousel-candidates`, 4-col `.blog-entry` grid, `.ftco-section-parallax` newsletter bar, 5-col `.ftco-footer`. | **Homepage (`/`)** — preserves exact section rhythm & CSS classes; adapts hero CTAs, verified stats (real DB metrics only), Career Services showcase, Featured Verified Jobs, Employer Recruitment Solutions, Verified Testimonials, Career Resources, and WhatsApp CTAs. |
| `browsejobs.html` | `400px` `.hero-wrap-2` banner + breadcrumbs, 9-col `.job-post-item` feed + `.block-27` circular pagination + 3-col `.sidebar` filter boxes (Category, Location, Job Type with `.search-form` + `.browse-form` checkboxes). | **Find Jobs (`/jobs`)** — extended with all 15 required filters inside Skillhunt's exact `.sidebar-box bg-white p-4` pattern. |
| `job-post.html` | `400px` hero + 4-col Top Categories + `.ftco-search` Advanced Search tabs + 9+3 job listing & sidebar. | **Jobs by Category / Advanced Search (`/jobs/categories`)** & **Career Services Hub (`/services`)** reuse this exact card/search rhythm. |
| `new-post.html` | `400px` hero + 8-col `.p-5 bg-white` job posting form (pricing tier options, title, company, job type radios, location, description, submit) + 4-col Contact Info & More Info cards. | **Employer Post a Vacancy (`/employer/jobs/new`)**, **Career Service Order Form (`/services/[slug]/order`)**, and **Managed Recruitment Request (`/recruitment-solutions/request`)**. |
| `candidates.html` | `400px` hero + 8-col `.ftco-candidates-2` horizontal `.team` cards (circular `180px` avatar, location, name, amber `.position` badge, bio, `Shortlist` button) + 4-col filter sidebar. | **Employer Approved Shortlist & Admin Candidate Directory (`/admin/candidates`, `/employer/shortlists`)** — *never publicly exposes private candidate data without consent!* |
| `blog.html` & `blog-single.html` | 4-col `.blog-entry` grid (`250px` `.block-20` cover, meta, heading) + `.block-27` pagination; single view with 8-col article, `.tagcloud`, `.about-author`, nested comments + 4-col sidebar (`.categories`, `.block-21` recent posts). | **Career Resources (`/resources` & `/resources/[slug]`)** + **About Us (`/about`)** + **Policy Pages (`/legal/*`)**. |
| `contact.html` | `400px` hero + 4-col `.contact-info` row + 6+6 `.block-9` contact form & map panel. | **Contact Us (`/contact`)** — Lagos State HQ, official WhatsApp `+2349068416416` primary channel, map centred on Lagos State, Nigeria. |
| *(Missing in ZIP: `job-single.html`)* | Linked from `index.html` & `browsejobs.html` (`Apply Job` buttons) but omitted from ZIP. | **Single Vacancy Detail & Secure Application Page (`/jobs/[slug]`)** — built strictly using `blog-single.html` 8+4 layout + `.job-post-item` badges + `new-post.html` form styling + WhatsApp job enquiry & Report Job buttons. |

### 4. Exact Animations, Timings & Breakpoints to Reproduce 100%
- **Bootstrap 4 Responsive Breakpoints:** `xs: 0`, `sm: 576px`, `md: 768px`, `lg: 992px`, `xl: 1200px` (mobile navbar switches at `<= 991.98px` `media-breakpoint-down(md)` to black solid bar with `.oi-menu` "Menu" toggle).
- **Sticky Navbar State Machine (`js/main.js` L136–173):**
  - `scrollTop <= 150`: transparent absolute at `top: 20px`.
  - `scrollTop > 150`: adds `.scrolled` (`position: fixed; margin-top: -130px; background: #fff; box-shadow: 0 0 10px rgba(0,0,0,.1)`).
  - `scrollTop > 350`: adds `.awake` (`margin-top: 0; transition: .3s all ease-out`).
  - `scrollTop < 350` (while `> 150`): removes `.awake`, adds `.sleep` (`transition: .3s all ease-out`).
- **Staggered Scroll Reveal (`.ftco-animate`, `js/main.js` L223–257):** Starts `opacity: 0; visibility: hidden`. Triggers at `95%` viewport offset, batches entering elements after `100ms`, staggers each item by `k * 50ms` applying `animate.css` `fadeInUp` (or `fadeIn` / `fadeInLeft` / `fadeInRight`).
- **Animated Stat Counters (`js/main.js` L196–220):** `animateNumber` with comma separator over `7000ms` on viewport `95%` (driven strictly by real database metrics or configurable verified milestones).
- **Hover Transitions (`scss/style.scss`):**
  - `.top-category`: `transition: all 0.3s ease`; `.active` = `#fdab44`, `:hover` = `#206dfb` with white icon/text.
  - `.category li a`: `transition: all 0.3s ease`; hover applies `lighten(#fdab44, 30%)` background and slides `.ion-ios-arrow-forward` from `right: 30px; opacity: 0` → `right: 15px; opacity: 1`.
  - `.job-post-item`: `transition: all 0.3s ease`; hover raises `box-shadow: 0px 0px 24px 5px rgba(0,0,0,0.1)` and fades `.icon` heart button from `opacity: 0` → `1` with `#fdab44` fill.
  - Carousels: Testimonial carousel (center, loop, 1/2/3 items across `0/600/1000px`, `30px` margin); Featured carousel (autoplay, 1/3/5 items, `#fdab44` ringed active dots).
  - Preloader (`#ftco-loader`): fullscreen white overlay with `48px` circular rotating SVG (`#F96D00` stroke, `loader-rotate 2s linear infinite`, `loader-dash 1.5s ease-in-out infinite`) fading out in `0.4s ease-out`.

---

## 8. Complete Sitemap

```text
Derech Global Platform
├── PUBLIC WEBSITE (Exact Skillhunt Master Theme)
│   ├── /                                 Home (Hero, Verified Stats/Trust, Career Services, Featured Jobs, Employers, How It Works, Why Derech, Resources, Testimonials, WhatsApp CTA)
│   ├── /about                            About Us (Mission, Lagos State HQ, Verification Standards, Leadership)
│   ├── /services                         Career Development Services Catalog (All 8+ services, packages, transparent prices)
│   │   ├── /services/[slug]              Service Detail (Benefits, Audience, Pricing, Timeline, Requirements, FAQs, Order & WhatsApp CTAs)
│   │   └── /services/[slug]/order        Secure Online Service Order & Document Upload Flow + Checkout
│   ├── /jobs                             Find Jobs (15-dimension search & filter, verified badges, save/apply)
│   │   ├── /jobs/[slug]                  Single Job Detail (JSON-LD JobPosting, Verified Employer, Secure Apply Form, WhatsApp Job Enquiry, Report Suspicious Job)
│   │   ├── /jobs/location/[location]     SEO Location Landing Pages (Lagos, Abuja, Port Harcourt, Remote, International)
│   │   └── /jobs/category/[category]     SEO Industry/Category Landing Pages
│   ├── /employers                        Employers Hub (Why Partner, Pricing Packages, Subscriptions, Post a Vacancy CTA)
│   ├── /recruitment-solutions            Managed Recruitment Services (Full-Cycle, Screening, Bulk, Executive)
│   │   └── /recruitment-solutions/request Managed Recruitment Request Form
│   ├── /resources                        Career Resources & Blog (CV Guides, Interview Prep, Market Insights)
│   │   └── /resources/[slug]             Single Resource Article + Author + Related Services
│   ├── /contact                          Contact Us (Lagos State HQ, WhatsApp +2349068416416 Primary Channel, Enquiry Form)
│   ├── /report-scam                      Job Scam & Suspicious Vacancy Reporting Portal
│   ├── /legal/*                          Privacy Policy (NDPA 2023), Terms & Conditions, Cookie Policy, Refund Policy
│   └── /auth/*                           Login, Register (Candidate / Employer), 2FA Challenge, Password Reset, Email Verification
│
├── CANDIDATE PORTAL (/candidate/*) — Authenticated Candidate Role
│   ├── /candidate                        Dashboard Overview (Profile Completion %, Application Pipeline, Active Service Orders)
│   ├── /candidate/profile                Profile Builder (Qualifications, Work Experience, Skills, Links, Preferred Locations/Types)
│   ├── /candidate/documents              Secure Private CV & Certificates Vault (Encrypted Upload/Download/Replace)
│   ├── /candidate/applications           Submitted Applications & 8-Stage Real-Time Status Tracker
│   ├── /candidate/saved-jobs             Saved / Bookmarked Vacancies
│   ├── /candidate/alerts                 Job Alert Preferences (Category, Location, Type, Frequency)
│   ├── /candidate/orders                 Career Service Orders, Progress Updates & Secure Completed Document Downloads
│   └── /candidate/privacy                NDPA Consent Controls, Data Export & Account Deletion Request
│
├── EMPLOYER PORTAL (/employer/*) — Authenticated Employer Role (Strict Tenant Isolation)
│   ├── /employer                         Dashboard Overview (Verification Status, Active Jobs, Approved Shortlists, Subscription Quota)
│   ├── /employer/company                 Company Profile, Logo & Verification Document Submission (CAC / Business Docs)
│   ├── /employer/jobs                    Manage Vacancies (Draft, Pending Approval, Live, Paused, Closed, Renew)
│   │   └── /employer/jobs/new            Job Posting Wizard (Standard / Featured / Urgent + Pre-Qualifying Questions)
│   ├── /employer/shortlists              Derech Global Approved Candidate Shortlists (View Consent-Authorised Profiles & CVs, Stage Actions)
│   ├── /employer/recruitment             Managed Recruitment Requests, Quotations (Approve/Decline) & Assignment Progress
│   └── /employer/billing                 Subscriptions, Invoices, Payment History & Receipt Downloads
│
└── OWNER / STAFF ADMIN CONTROL PANEL (/admin/*) — 8-Role RBAC + 2FA
    ├── /admin                            Executive BI & Analytics Dashboard (Revenue, Funnel, WhatsApp Clicks, Alerts, CSV/PDF Exports)
    ├── /admin/cms                        Full Website CMS (Homepage Sections, Pages, Banners, Testimonials, FAQs, Blog, Menus, Footer, Branding/Logo/Colours)
    ├── /admin/services                   Career Services Catalog Manager (CRUD Services, Prices, Packages, Discounts, Timelines, Requirements)
    ├── /admin/orders                     Career Service Orders & Secure Deliverable Upload Manager
    ├── /admin/jobs                       Vacancy Moderation Queue (Approve, Reject, Feature, Duplicate Check, Expiry/Renewal, Approved API Feeds)
    ├── /admin/employers                  Employer Accounts & Verification Review Desk (Approve/Suspend/Verify Badges)
    ├── /admin/candidates                 Candidate Directory, Consent Ledger & NDPA Deletion Requests Queue
    ├── /admin/ats                        Central Recruitment Screening Desk (ALL Incoming Applications → Screen, Rate, Internal Notes, Custom Stages, Consent-Gated Share to Employer)
    ├── /admin/managed-recruitment        Managed Recruitment Assignments, Quotation Builder, Shortlist Presenter & Placement Tracker
    ├── /admin/finance                    Pricing Config (Job Tiers, Subscriptions), Invoices, Payments (Paystack/Flutterwave/Manual), Refunds, Revenue Reports
    ├── /admin/reports-scams              Suspicious Job Reports & Moderation Action Queue
    ├── /admin/whatsapp                   Official WhatsApp Number Config (`+2349068416416`), Prefilled Message Templates & Click Attribution Logs
    ├── /admin/staff                      Staff Accounts & Granular 8-Role Permission Editor
    ├── /admin/audit-logs                 Immutable Activity Logs (Who Changed What, Before/After Diff, Timestamp, IP)
    ├── /admin/trash                      Soft-Deleted Records & One-Click Restore
    └── /admin/settings                   Email/SMTP, Payment Keys, SEO Metadata, Analytics IDs, Security/2FA, Backups & Full Data Export
```

---

## 9. Functional Requirements Document (FRD Summary)

### 9.1 Career Development Services & Ordering System
- **Initial 8 Services (100% Admin-Editable):** International CV Writing, Nigerian CV Writing, Academic CV Writing, Cover Letter Writing, Statement of Purpose (SOP), Personal Statement, Motivational Letters, LinkedIn Profile Optimisation.
- **Recommended Expandable Add-Ons:** ATS Compatibility Review, Executive CV Suite, Graduate/NYSC Bundle, Interview Preparation, 1-on-1 Career Consultation, Scholarship Application Support.
- **Order Workflow:** Select service/bundle → Complete structured intake form → Securely upload existing CV/supporting docs (PDF/DOCX, strict MIME/size validation, private storage) → Review order & apply discount code → Pay via Paystack / Flutterwave / Manual Bank Transfer → Receive confirmation & order ID → Track statuses (`Order Received` → `Writer Assigned` → `In Progress` → `Draft Ready` → `Revision Requested` → `Completed`) → Securely download completed document via time-limited signed URL.

### 9.2 Recruitment & Job Marketplace with Central Oversight
- **15 Search & Filter Dimensions:** Job title/keyword, employer, industry, location, country, state, city, salary range, employment type (`Full-time`, `Part-time`, `Contract`, `Temporary`, `Internship`, `Graduate Trainee`, `Remote`, `Freelance`), career level, experience requirements, qualification, work mode (`Onsite`, `Hybrid`, `Remote`), application deadline, date published.
- **Central Screening Rule (Non-Negotiable):** Every application enters `/admin/ats` first (`application_visibility = INTERNAL_SCREENING`). Derech Global HR Screeners/Recruiters review, rate (1–5 structured criteria), add private internal notes, conduct preliminary screening, and explicitly click **"Share with Employer"** (verifying candidate consent) before the candidate appears in the employer's `/employer/shortlists` view.
- **Customisable Application Statuses:** Default 8 statuses (`Application Received`, `Under Review`, `Shortlisted`, `Interview Stage`, `Assessment Stage`, `Rejected`, `Selected`, `Position Filled`) editable/reorderable by Super Admin.
- **Managed Recruitment 12-Step Lifecycle:** Employer submits request → Admin reviews → Admin generates itemised quotation (with configurable fees/terms) → Employer views & approves online → Invoice auto-generated → Payment recorded (Paystack/Flutterwave/Bank Transfer) → Assignment marked Active → Candidates sourced/screened → Approved Shortlist presented in Employer Portal → Placement outcome & guarantee period logged.

### 9.3 WhatsApp-First Communication System (`+2349068416416`)
- **Single Central Number:** Stored in `site_settings.whatsapp_number` (seeded to `+2349068416416`, editable only by Owner/Super Admin). Zero competing public enquiry phone numbers anywhere on the site.
- **10 Mandatory Touchpoints:** Floating action button, Header button, Homepage Hero & Final CTA, Service catalog/detail cards, Service order enquiry, Job detail pages, Employer page, Managed Recruitment page, Contact page, Footer.
- **Context-Aware Prefilled Messages & Tracking:** Every button calls a lightweight privacy-compliant click logger (`POST /api/whatsapp/track` logging `button_location`, `page_path`, `entity_type`, `entity_id`, `utm_source` — *zero PII*) before opening `https://wa.me/2349068416416?text=<encoded_context>`.
- **Strict Privacy Boundary:** CVs, certificates, IDs, and passwords are NEVER sent via WhatsApp; WhatsApp prompts clearly direct document submission to the secure website portal.

### 9.4 Owner Control & Administrative Safeguards
- **Zero Developer Dependency:** Owner can edit all copy, pages, banners, branding, logo, WhatsApp number, service catalog, prices, discounts, job tiers, statuses, staff roles, SEO meta, and payment settings from `/admin`.
- **Safeguards:** Mandatory TOTP 2FA for all Admin/Staff accounts, confirmation modals for destructive actions, soft-delete (`deleted_at`) with `/admin/trash` restore across core entities, immutable `audit_logs`, automated daily database backups, and one-click CSV/JSON data exports.

---

## 10. User Journey Diagrams

### 10.1 Candidate Job Discovery, Central Screening & Employer Shortlist Flow
```mermaid
flowchart LR
    A["Candidate Searches Jobs (15 Filters)"] --> B["Views Verified Job Page"]
    B --> C{"Action?"}
    C -->|"Enquiry"| WA["WhatsApp +2349068416416 (Prefilled Job Title + Click Tracked)"]
    C -->|"Suspicious"| REP["Report Suspicious Job -> Admin Queue"]
    C -->|"Apply (Free)"| D["Secure Website Form + Private CV Upload + NDPA Consent"]
    D --> E["Derech Global Central ATS (Internal Screening)"]
    E --> F{"HR Screener Review & Rating"}
    F -->|"Not Matched"| G["Status: Rejected (Optional Ethical Link to Career Services)"]
    F -->|"Shortlisted + Consent Verified"| H["Shared to Authorised Employer Portal"]
    H --> I["Interview / Assessment / Selected -> Placement Logged"]
```

### 10.2 Career Service Ordering & Secure Delivery Flow
```mermaid
sequenceDiagram
    participant C as Customer
    participant W as Derech Global Portal
    participant P as Paystack / Flutterwave
    participant A as Derech Global Admin / Writer
    C->>W: Select Service or Bundle + Fill Intake + Upload Existing CV (Encrypted)
    C->>W: Confirm Order (Transparent NGN/USD Price)
    W->>P: Initialize Payment Session (or Generate Bank Transfer Invoice)
    P-->>W: Signed Webhook Confirmation (PAID)
    W-->>C: Order Confirmation + Tracking Number
    W-->>A: New Paid Order Notification
    A->>W: Update Status (In Progress -> Draft Ready) & Upload Final CV
    W-->>C: Email Notification -> Secure Signed-URL Download in Dashboard
```

### 10.3 Managed Recruitment B2B Workflow
```mermaid
flowchart TD
    E1["Employer Registers & Uploads CAC/Verification Docs"] --> A1["Admin Verifies Employer -> Verified Badge Issued"]
    A1 --> E2["Employer Submits Managed Recruitment Request"]
    E2 --> A2["Admin Reviews Scope & Prepares Custom Quotation"]
    A2 --> E3["Employer Reviews & Approves Quotation in Portal"]
    E3 --> INV["System Generates Invoice (e.g. 30% Mobilisation / Flat Fee)"]
    INV --> PAY["Payment Recorded (Paystack / Flutterwave / Bank Transfer)"]
    PAY --> SRC["Derech Global Sources, Screens & Interviews Candidates in Central ATS"]
    SRC --> SH["Consent-Verified Shortlist Published to Employer Portal"]
    SH --> PL["Candidate Hired -> Balance Invoice & Placement Guarantee Tracked"]
```

---

## 11. Recommended Technical Architecture

```mermaid
flowchart TB
    subgraph Client["Frontend Layer (Exact Skillhunt Master HTML/SCSS/CSS + Bootstrap 4 + Animations)"]
        PUB["Public SSR Pages (SEO + JSON-LD JobPosting)"]
        CAND["Candidate Portal"]
        EMP["Employer Portal"]
        ADM["Owner & Staff Admin Control Panel"]
    end

    subgraph App["Application & API Layer (Next.js App Router + TypeScript)"]
        AUTH["Auth & Session Engine (Argon2id + RBAC + TOTP 2FA)"]
        API["REST/Server Actions API (Zod Validation + Rate Limiting + CSRF)"]
        CMS["Dynamic CMS, Pricing & WhatsApp Config Engine"]
        ATS["Central Screening ATS & Managed Recruitment Engine"]
        JOBS["Job Lifecycle, Duplicate Detection & Approved API Sync Cron"]
        PAY["Payment Abstraction (Paystack + Flutterwave + Manual Bank Transfer)"]
        NOTIFY["Transactional Email & Job Alert Worker (Resend/SMTP)"]
    end

    subgraph Data["Data & Private Storage Layer"]
        PG[("PostgreSQL Database (Prisma ORM + Soft Deletes + Audit Logs)")]
        OBJ[("Private Encrypted Object Storage (Cloudflare R2 / AWS S3 — Pre-Signed URLs Only)")]
    end

    PUB & CAND & EMP & ADM --> AUTH & API
    API --> CMS & ATS & JOBS & PAY & NOTIFY
    CMS & ATS & JOBS & PAY & NOTIFY --> PG
    API --> OBJ
```

---

## 12. Plugin & Technology Comparison (Verified December 2026 Research)

| Option | Core Stack & Verified 2026 Licensing Costs | Strengths | Critical Limitations for Derech Global | Verdict |
|---|---|---|---|---|
| **Option A: Custom Full-Stack (Next.js + TypeScript + PostgreSQL + Prisma + Exact Skillhunt SCSS/CSS Layer)** | **$0/yr software licensing** (100% open-source MIT/Apache stack; owner owns 100% of code & IP). Paystack/Flutterwave official APIs. | • **100% Exact Skillhunt Master fidelity** (zero plugin CSS/DOM clashes)<br>• Native Central Screening ATS (hidden from employers until admin approves)<br>• Native Managed Recruitment Quote → Invoice → Placement workflow<br>• Granular 8-role RBAC + immutable audit logs + soft-delete restore<br>• Private encrypted R2/S3 CV storage with signed URLs (NDPA compliant)<br>• Native SSR + Google `JobPosting` JSON-LD & fast Core Web Vitals | Requires structured initial engineering build (which we deliver in Stage 3 with full admin CMS so daily operations require **zero developer involvement**). | **STRONGLY RECOMMENDED** |
| **Option B: WordPress + WP Job Manager Pro Bundle + WooCommerce + Fluent Forms Pro** | `[Verified Fact]` Core WP/WooCommerce free; **WP Job Manager Pro Bundle: $159/yr (Personal) – $329/yr (Developer)** ([wpjobmanager.com](https://wpjobmanager.com/), [cavuno.com](https://cavuno.com/blog/wordpress-job-board-plugins)); **Fluent Forms Pro: $79/yr** (or $299 lifetime) ([fatlabwebsupport.com](https://fatlabwebsupport.com/blog/website-support/fluent-forms-review/)); or **Gravity Forms Pro/Elite: $159–$259/yr** ([quillforms.com](https://quillforms.com/gravity-forms-pricing/)); plus WooCommerce Subscriptions ($279/yr) + Security/Backup plugins (~$150–$300/yr). **Total: ~$650–$1,100+/yr recurring licenses.** | • Familiar WP admin for blogging<br>• Pre-built Paystack/Flutterwave WooCommerce plugins | • **Breaks 100% Skillhunt Master fidelity:** WPJM & WooCommerce inject conflicting markup/CSS requiring brittle theme overrides<br>• **No native Central Screening Gate:** WPJM Applications routes directly to employers<br>• **No Managed Recruitment Quote/Invoice/Shortlist module**<br>• `wp-content/uploads` CV privacy risks & high plugin CVE/update breakage surface | Not recommended as primary system |
| **Option C: WordPress + JobBoardWP + Ultimate Member** | `[Verified Fact]` JobBoardWP core free; Ultimate Member paid extensions bundle (~$249+/yr) + WooCommerce + Forms. | Lightweight basic job board for simple community sites | Lacks enterprise ATS rating/notes, managed recruitment quotations, employer subscription quotas, and finance reporting; still suffers from Skillhunt CSS clashes. | Insufficient for full business requirements |
| **Option D: WordPress + WP Job Openings Pro** | `[Verified Fact]` Free core + AWSM Pro commercial license (~$99–$199/yr). | Clean internal careers page for a single company | Designed for a *single employer's* careers page, **not** a multi-employer marketplace with employer portals, subscriptions, and central recruitment agency workflows. | Wrong category of plugin |
| **Option E: Hybrid (WordPress CMS + Custom ATS App)** | WP hosting + Custom App hosting + SSO bridge maintenance | Separates blog from recruitment app | Doubles hosting complexity, breaks single-admin-panel requirement, creates split user sessions & duplicated Skillhunt styling across two codebases. | Unnecessary operational overhead |

> [!TIP]
> **Why Option A Beats WordPress Specifically for Derech Global:** Because the Owner requires **both** (1) pixel-faithful replication of the static HTML/Bootstrap `skillhunt-master.zip` template **and** (2) a true multi-role recruitment agency operating system (Central ATS Screening + Managed Recruitment Quotations/Invoicing + Career Services Order Vault + 8-Role RBAC + Audit Logs + Soft-Delete Restore + Full Editable CMS), building Option A gives the Owner **one unified, WordPress-easy admin dashboard** with **$0/yr plugin lock-in** and **100% template fidelity**.

---

## 13. Database Architecture & 8-Role RBAC Matrix

### 13.1 Core Entity-Relationship Diagram (PostgreSQL)
```mermaid
erDiagram
    USERS ||--o| CANDIDATE_PROFILES : has
    USERS ||--o| EMPLOYER_PROFILES : owns
    USERS ||--o{ SERVICE_ORDERS : places
    USERS ||--o{ AUDIT_LOGS : generates
    ROLES ||--o{ USERS : assigns

    EMPLOYER_PROFILES ||--o{ JOBS : submits
    EMPLOYER_PROFILES ||--o{ MANAGED_RECRUITMENT_REQUESTS : requests
    EMPLOYER_PROFILES ||--o{ EMPLOYER_SUBSCRIPTIONS : holds
    EMPLOYER_PROFILES ||--o{ INVOICES : billed

    JOBS ||--o{ APPLICATIONS : receives
    JOBS ||--o{ SAVED_JOBS : bookmarked
    JOBS ||--o{ JOB_REPORTS : flagged
    CANDIDATE_PROFILES ||--o{ APPLICATIONS : submits
    CANDIDATE_PROFILES ||--o{ CANDIDATE_DOCUMENTS : uploads
    CANDIDATE_PROFILES ||--o{ JOB_ALERTS : subscribes

    APPLICATIONS ||--o{ APPLICATION_NOTES : reviewed_with
    APPLICATIONS ||--o{ EMPLOYER_SHORTLISTS : approved_into

    CAREER_SERVICES ||--o{ SERVICE_ORDERS : ordered_as
    SERVICE_ORDERS ||--o{ ORDER_FILES : contains
    SERVICE_ORDERS ||--o| INVOICES : generates

    MANAGED_RECRUITMENT_REQUESTS ||--o{ QUOTATIONS : quoted_by
    QUOTATIONS ||--o| INVOICES : converts_to
    INVOICES ||--o{ PAYMENTS : settled_by
```

**Additional CMS, Config & Analytics Tables:** `site_settings` (WhatsApp number, branding, SMTP, payment keys, SEO defaults — zero hardcoded business data), `cms_pages`, `cms_sections`, `blog_posts`, `testimonials`, `faqs`, `job_categories`, `job_pricing_tiers`, `application_statuses`, `discount_codes`, `whatsapp_click_events`, `consent_records`, `deletion_requests`, `approved_job_feeds`. All primary business tables include `deleted_at` (soft delete), `created_at`, and `updated_at`.

### 13.2 8-Role RBAC Permission Matrix (Owner-Editable)

| Module / Capability | Super Admin (Owner) | Website Manager | Recruitment Manager | Recruitment Officer | HR Screener | Content Editor | Finance Officer | Customer Support |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Website CMS, Branding, Menus, WhatsApp # | Full | Full | — | — | — | Pages/Blog | — | — |
| Career Services Pricing & Packages | Full | Edit | — | — | — | — | View/Edit | View |
| Service Orders & Deliverable Upload | Full | Full | — | — | — | — | View | View/Update |
| Jobs Moderation, Feature & API Feeds | Full | Full | Full | Create/Edit | View | — | — | View |
| Employer Accounts & Verification | Full | View | Approve/Edit | View | — | — | View | View |
| Central ATS Screening, Notes & Ratings | Full | — | Full | Full | Screen/Rate | — | — | — |
| Share Shortlist with Employer (Consent Gate) | Full | — | Full | Approve | — | — | — | — |
| Managed Recruitment & Quotations | Full | — | Full | Create | — | — | View/Invoice | — |
| Invoices, Payments, Refunds & Revenue | Full | — | View Quotes | — | — | — | Full | — |
| Staff Accounts, Roles, Audit Logs, Backups & Trash | **Owner Only** | — | — | — | — | — | — | — |

---

## 14. UI/UX Design System (100% Skillhunt Master Fidelity)

- **Strict Preservation Rule:** All public pages and portal layouts load Skillhunt's exact `Source Sans Pro` typography, `#206dfb` primary, `#fdab44` secondary, `#207dff → #a16ae8` gradient, Bootstrap 4 grid (`container`, `row`, `col-*`), `.ftco-navbar-light`, `.hero-wrap` / `.hero-wrap-2`, `.category-wrap` / `.top-category`, `.category`, `.services-section`, `.job-post-item`, `.sidebar-box`, `.block-20`, `.block-27`, `.testimony-wrap`, `.team`, `.ftco-section-parallax`, `.ftco-footer`, and `#ftco-loader`.
- **New Portal & Dashboard Styling:** Candidate, Employer, and Admin dashboards extend Skillhunt's visual grammar — crisp white cards on `#f8f9fa` (`.bg-light`), `Source Sans Pro` hierarchy, `#206dfb` primary buttons/active states, `#fdab44` highlight badges (`subadge`/amber pills), `5px` border radius, soft `rgba(0,0,0,0.08–0.1)` shadows, `52px` `.form-control` inputs, and consistent Flaticon/Icomoon/Ionicons iconography — so every new feature looks natively built by the original template author.
- **No Generic AI Clutter:** Zero gratuitous neon/glassmorphism deviations, zero fake popups, zero invented counters or logos.

---

## 15. Phased Development Roadmap

- **Phase 1 — Business Foundation & Exact Skillhunt Replication (Core Launch):**
  Exact Skillhunt Master theme + Derech Global logo + Lagos HQ; Homepage, About, Contact, Policy pages, Report Scam; full Career Services catalog & secure order/upload flow; complete WhatsApp-first system (`+2349068416416`) with click tracking; initial verified Job Portal with 15 filters & single job page (`JobPosting` JSON-LD); Owner Admin CMS (edit all pages, prices, services, WhatsApp #, testimonials, blog, branding, staff RBAC, audit logs, soft-delete trash).
- **Phase 2 — Full Recruitment Platform & Central ATS:**
  Candidate Portal (profile builder, completion %, encrypted CV/certificate vault, saved jobs, 8-stage tracker, NDPA consent & deletion requests); Employer Portal (registration, CAC verification upload, vacancy CRUD/draft/pause/close, approved shortlist viewer); Central Derech Global ATS Screening Desk (rating, internal notes, consent-gated shortlist sharing, duplicate detection, auto-expiry cron, scam moderation).
- **Phase 3 — Commercial Monetisation & Managed Recruitment:**
  Paid/Featured/Urgent job packages; Employer Subscriptions (monthly/quarterly/annual); full Managed Recruitment workflow (Request → Quotation → Approval → Invoice → Payment → Shortlist → Placement); Paystack + Flutterwave + Manual Bank Transfer integration; Finance & Revenue BI Analytics with CSV/PDF export.
- **Phase 4 — Growth, Authorised Feeds & Responsible AI:**
  Automated Job Alerts; Authorised API Feed importer (Arbeitnow/Remotive/Jooble routed through Admin Moderation Queue); human-in-the-loop AI assistants (JD drafting aid, candidate ATS keyword readiness suggestions — *never automated opaque rejection*); Employer Branding Spotlights & advanced funnel reporting.

> [!NOTE]
> Because we are building a unified TypeScript/PostgreSQL architecture from day one, **all core database tables, RBAC roles, and portals across Phases 1–3 can be engineered cleanly into our initial production-ready repository build in Stage 3**, with Phase 4 growth modules cleanly toggleable from Admin Settings.

---

## 16. Security, Privacy & Legal Compliance Plan

### 16.1 Verified Nigerian & International Regulatory Requirements
- **`[Verified Fact]` Nigeria Data Protection Act (NDPA) 2023 & NDPC GAID 2025:** The NDPC issued the **General Application and Implementation Directive (GAID) 2025** on March 20, 2025 (effective September 19, 2025) as the binding implementation playbook alongside the NDPA 2023 ([ndpc.gov.ng](https://ndpc.gov.ng/wp-content/uploads/2025/07/NDP-ACT-GAID-2025-MARCH-20TH.pdf), [legal500.com](https://www.legal500.com/intelligence/nigeria/privacy/unlocking-gaid-2025-answers-to-all-your-burning-questions)). Key obligations for recruitment/career platforms: explicit lawful basis & granular candidate consent before sharing CVs with third-party employers, Data Subject Rights (access, rectification, portability, erasure/deletion), breach notification protocols, cross-border data transfer safeguards (for international employers/cloud hosting), and — once qualifying as a Data Controller of Major Importance (DCPMI) — appointing a Data Protection Officer (DPO) under Section 32 and filing annual Compliance Audit Returns (CAR) via an NDPC-licensed DPCO by March 31 ([legal500.com](https://www.legal500.com/intelligence/nigeria/privacy/review-of-nigeria-data-protection-act-ndpa-2023-&-gaid-2025-data-privacy-in-nigeria), [manifieldsolicitors.com](https://manifieldsolicitors.com/ndpc-data-protection-officer-requirements-nigeria/)).
- **`[Verified Fact]` Federal Ministry of Labour Recruiter's Licence (Private Employment Agency — PEA):** Under Sections 23–25 of the Nigerian Labour Act, agencies recruiting and placing workers in Nigeria (and especially internationally) require a **Recruiter's Licence** from the Federal Ministry of Labour and Employment (verifiable via NELEX `nelex.gov.ng`), and optional membership in EAPEAN ([nelex.gov.ng/recruiters-license](https://nelex.gov.ng/recruiters-license), [mypryme.com](https://www.mypryme.com/blog/how-to-check-a-recruitment-agency-licence-nigeria), [eapean.org](https://eapean.org/membership-requirements/)).
- **GDPR / UK GDPR:** Applies whenever Derech Global processes data of EU/UK residents or transfers candidate records to EU/UK employers.

### 16.2 Built-In Technical Security & Privacy Controls
- **Encrypted Private Document Storage:** CVs, certificates, and employer CAC docs stored in private object storage (never in a public `/uploads` folder); served exclusively via short-lived (60–120s) authenticated signed URLs after strict RBAC + tenant-ownership checks.
- **File Upload Hardening:** Server-side magic-byte MIME verification (PDF, DOC, DOCX, PNG/JPG for logos), strict file size caps (5MB), randomised UUID storage keys, no executable uploads.
- **Auth & Access Security:** Argon2id/bcrypt password hashing, HTTP-only `Secure` `SameSite=Lax` sessions, mandatory TOTP 2FA for Admin/Staff, brute-force rate limiting, CSRF protection, strict SQL injection prevention via parameterised ORM queries, Content Security Policy (CSP) & security headers.
- **NDPA / GDPR Self-Service Workflows:** Granular consent checkboxes (timestamped in `consent_records`), configurable data retention schedule, candidate data export, and account deletion workflow.

> [!WARNING]
> **Mandatory Legal Counsel Review Flag:** The Privacy Policy, Terms & Conditions, Cookie Policy, Refund Policy, Employer Terms of Business, and Derech Global's **Federal Ministry of Labour PEA Recruiter's Licence** & **NDPC DPCO/DCPMI registration** MUST be reviewed and signed off by a qualified Nigerian legal practitioner before commercial launch. Draft platform policies are operational starters, not a substitute for formal legal sign-off.

---

## 17. SEO & Google for Jobs Visibility Strategy

- **`[Verified Fact]` Google `JobPosting` Structured Data Rules (2026):** Every live job page (`/jobs/[slug]`) outputs valid JSON-LD `JobPosting` schema (`title`, `description`, `datePosted`, `validThrough`, `employmentType`, `hiringOrganization`, `jobLocation` / `jobLocationType: TELECOMMUTE` + `applicantLocationRequirements`, `baseSalary` where disclosed). Per Google Search Central's active policy, **expired jobs are disallowed** — our automated expiry cron immediately sets `validThrough` in the past and removes `JobPosting` JSON-LD (or returns HTTP `410` / removes from sitemap) once a vacancy closes or expires to prevent manual actions ([developers.google.com](https://developers.google.com/search/docs/appearance/structured-data/job-posting)).
- **Sitemaps & Indexing:** Dynamic XML sitemaps (`/sitemap.xml` split into static pages, live jobs, career services, resources) + optional Google Indexing API integration (respecting Google's current quota guidelines) ([cavuno.com](https://cavuno.com/blog/google-indexing-api-job-postings)).
- **High-Intent Keyword Clusters:**
  - *Nigeria Recruitment:* "verified jobs in Lagos", "jobs in Nigeria 2026", "recruitment agency in Lagos", "hire staff in Lagos SME", "graduate trainee jobs Nigeria".
  - *Career Services:* "international CV writing service Nigeria", "ATS CV writer Lagos", "LinkedIn profile optimisation Nigeria", "SOP writing service Nigeria", "academic CV writing Lagos".
  - *Global / Remote:* "remote jobs hiring in Nigeria", "UK visa sponsorship jobs for Nigerians".
- **Anti-Thin-Content Safeguard:** Programmatic location/category pages only render and index (`index, follow`) when at least 1 active verified job exists in that bucket (zero empty doorway pages).

---

## 18. Testing & Acceptance Criteria Checklist (Stage 3 Verification Gate)

1. **Template Visual & Animation Fidelity:** Side-by-side browser comparison against `skillhunt-master.zip` across Desktop (`1440px`), Laptop (`1024px`), Tablet (`768px`), and Mobile (`375px`); verify sticky navbar `scrolled`/`awake`/`sleep`, `.ftco-animate` staggered reveals, hover shadows/colour flips on `.top-category` / `.category` / `.job-post-item`, carousels, and `#ftco-loader`.
2. **Owner Admin Control:** Create/edit/delete/publish/unpublish a page; change a service price & WhatsApp number (verify live reflection across all pages); approve/reject/feature a job; verify an employer; screen & rate an application in Central ATS and share shortlist to Employer; create quotation → approve → invoice → record payment; assign/restrict staff role; verify audit log entry; soft-delete & restore a record; export CSV report.
3. **Candidate End-to-End:** Register, login, build profile (watch completion % update), upload CV securely, search & filter jobs, save job, apply, track status updates from Admin, order a Career Service, download completed deliverable, request account deletion.
4. **Employer End-to-End:** Register, complete company profile, upload CAC verification doc, draft/post/edit/pause/close a job, verify strict tenant isolation (cannot view unapproved applicants or another employer's data), view Admin-approved shortlist, submit Managed Recruitment request, approve quotation & view invoice.
5. **WhatsApp-First Compliance:** Verify every enquiry button opens `https://wa.me/2349068416416` with accurate context message on mobile & desktop, logs click analytics, respects live Admin number edits, and never transmits CV files over WhatsApp.
6. **Security & Privacy:** Test unauthorised role escalation (403), direct unauthenticated access to CV storage URLs (denied), invalid file upload rejection (`.exe`/`.php`/oversized), rate limiting, 2FA login, and backup/export integrity.

---

## 19. Estimated Operating Costs & 100% Owner Handover Plan

### 19.1 Estimated Ongoing Operating Costs (Option A: Custom Full-Stack — Zero Plugin Lock-In)
| Service | Recommended Provider | Launch Tier (Months 1–6) | Growth Tier (Scale) |
|---|---|---|---|
| **Domain Name** (`.com` / `.com.ng`) | Cloudflare Registrar / Namecheap / NiRA | ~$12–$20 / year | ~$12–$20 / year |
| **Web Application Hosting** | Vercel Pro / Render / Railway / Managed VPS | **$0 – $20 / month** | $20 – $50 / month |
| **Managed PostgreSQL Database** | Neon / Supabase / Railway Postgres | **$0 – $19 / month** | $25 – $60 / month |
| **Private File Storage (CVs/Docs)** | Cloudflare R2 (zero egress fees) | **$0 – $5 / month** | $5 – $15 / month |
| **Transactional Email** | Resend / Postmark / Brevo | **$0 – $20 / month** | $20 / month |
| **Payment Gateways** | Paystack & Flutterwave | **₦0 monthly** (pay-per-transaction only: 1.5% + ₦100, capped ₦2,000 local) | Pay-per-transaction |
| **Recurring Plugin Licenses** | None (100% custom owned code) | **$0 / year** | **$0 / year** |
| **Total Estimated Infrastructure** | — | **~$15 – $65 / month** (~₦25k–₦105k/mo) | ~$70 – $165 / month |

### 19.2 100% Business Owner Handover Package
At Stage 3 completion, the Owner receives complete, unencumbered ownership of:
- Full source code in your GitHub repository (`omobatechng-coder/Derech-Global`) with clean Git history.
- Database schema, migration scripts, seed scripts, and automated backup/restore playbook.
- Deployment & environment configuration guide (`.env.example`, DNS/SSL, Paystack/Flutterwave webhook setup).
- Owner Super Administrator credentials (with mandatory initial password & 2FA setup) + Staff Role Operations Manual.
- Recurring services & renewal register (domain, hosting, DB, storage, email, gateway accounts — all registered in Derech Global's own name).
