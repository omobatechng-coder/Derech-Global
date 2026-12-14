import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { DEFAULT_ROLE_DEFINITIONS } from '../src/lib/permissions';
import { DEFAULT_SETTINGS } from '../src/lib/settings';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Derech Global PostgreSQL database...');

  // 1. Seed Roles (8 Staff Roles + Candidate + Employer)
  for (const r of DEFAULT_ROLE_DEFINITIONS) {
    await prisma.role.upsert({
      where: { key: r.key },
      update: {
        name: r.name,
        description: r.description,
        isStaff: r.isStaff,
        permissions: r.permissions,
      },
      create: {
        key: r.key,
        name: r.name,
        description: r.description,
        isStaff: r.isStaff,
        permissions: r.permissions,
      },
    });
  }

  // 2. Seed Owner Super Administrator
  const superAdminRole = await prisma.role.findUniqueOrThrow({ where: { key: 'SUPER_ADMIN' } });
  const ownerEmail = process.env.OWNER_ADMIN_EMAIL || 'owner@derechglobal.com';
  const ownerPassword = process.env.OWNER_ADMIN_PASSWORD || 'ChangeMeImmediately!2026';
  const ownerHash = await bcrypt.hash(ownerPassword, 12);

  await prisma.user.upsert({
    where: { email: ownerEmail },
    update: {},
    create: {
      email: ownerEmail,
      passwordHash: ownerHash,
      fullName: 'Derech Global Owner',
      phone: '+2349068416416',
      roleId: superAdminRole.id,
      emailVerified: true,
      isActive: true,
    },
  });

  // 3. Seed Editable Site Settings (Zero hardcoded business config)
  for (const [key, def] of Object.entries(DEFAULT_SETTINGS)) {
    await prisma.siteSetting.upsert({
      where: { key },
      update: {},
      create: { key, value: def.value, group: def.group, label: def.label },
    });
  }

  // 4. Seed Job Categories (matching Skillhunt Flaticon icons)
  const categories = [
    { name: 'Technology & Software', slug: 'technology-software', iconClass: 'flaticon-contact', sortOrder: 1 },
    { name: 'Education & Training', slug: 'education-training', iconClass: 'flaticon-mortarboard', sortOrder: 2 },
    { name: 'Creative & UI/UX Design', slug: 'creative-design', iconClass: 'flaticon-idea', sortOrder: 3 },
    { name: 'Accounting & Finance', slug: 'accounting-finance', iconClass: 'flaticon-accounting', sortOrder: 4 },
    { name: 'Hospitality & Food Services', slug: 'hospitality-food', iconClass: 'flaticon-dish', sortOrder: 5 },
    { name: 'Healthcare & Medical', slug: 'healthcare-medical', iconClass: 'flaticon-stethoscope', sortOrder: 6 },
    { name: 'Sales & Business Development', slug: 'sales-business-development', iconClass: 'flaticon-career', sortOrder: 7 },
    { name: 'Administration & Operations', slug: 'admin-operations', iconClass: 'flaticon-employees', sortOrder: 8 },
    { name: 'Engineering & Construction', slug: 'engineering-construction', iconClass: 'flaticon-team', sortOrder: 9 },
    { name: 'Human Resources & Recruitment', slug: 'human-resources', iconClass: 'flaticon-visitor', sortOrder: 10 },
    { name: 'Marketing & Communications', slug: 'marketing-communications', iconClass: 'flaticon-worldwide', sortOrder: 11 },
    { name: 'Legal, NGO & Development', slug: 'legal-ngo', iconClass: 'flaticon-resume', sortOrder: 12 },
  ];
  for (const c of categories) {
    await prisma.jobCategory.upsert({
      where: { slug: c.slug },
      update: { iconClass: c.iconClass, sortOrder: c.sortOrder },
      create: c,
    });
  }

  // 5. Seed Customizable Application Statuses (8 required stages)
  const statuses = [
    { key: 'APPLICATION_RECEIVED', label: 'Application Received', badgeTone: 'secondary', sortOrder: 1 },
    { key: 'UNDER_REVIEW', label: 'Under Review', badgeTone: 'info', sortOrder: 2 },
    { key: 'SHORTLISTED', label: 'Shortlisted', badgeTone: 'primary', sortOrder: 3 },
    { key: 'INTERVIEW_STAGE', label: 'Interview Stage', badgeTone: 'warning', sortOrder: 4 },
    { key: 'ASSESSMENT_STAGE', label: 'Assessment Stage', badgeTone: 'info', sortOrder: 5 },
    { key: 'REJECTED', label: 'Rejected', badgeTone: 'danger', sortOrder: 6 },
    { key: 'SELECTED', label: 'Selected', badgeTone: 'success', sortOrder: 7 },
    { key: 'POSITION_FILLED', label: 'Position Filled', badgeTone: 'dark', sortOrder: 8 },
  ];
  for (const s of statuses) {
    await prisma.applicationStatusConfig.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    });
  }

  // 6. Seed 8 Initial Career Services + 3 High-Value Bundles (100% Admin-editable prices)
  const services = [
    {
      slug: 'international-cv-writing',
      title: 'International CV Writing',
      category: 'CV Writing',
      shortDescription: 'ATS-compliant international CVs tailored for UK, Canada, Europe, US, Middle East, and global remote hiring standards.',
      description: 'Our International CV Writing service restructures your career achievements to meet international recruiter expectations and Applicant Tracking System (ATS) benchmarks across the UK, Canada, Europe, USA, and global remote employers.',
      benefits: [
        'Country-specific formatting (UK, Canada, US, EU, or GCC standards)',
        'ATS keyword optimisation aligned with target job descriptions',
        'Achievement-focused bullet rewriting with quantified impact',
        'Delivered in both editable DOCX and clean PDF formats',
        'Up to 2 rounds of free revisions within 7 days',
      ],
      targetAudience: 'Nigerian and African professionals applying for international roles, relocation/visa-sponsored jobs, or global remote careers.',
      priceNgn: 45000,
      priceUsd: 45,
      deliveryDays: 3,
      requirements: ['Current CV or career history summary', 'Target country and 1–2 target job descriptions', 'Educational & professional certifications'],
      faqs: [
        { q: 'Will my CV pass Applicant Tracking Systems (ATS)?', a: 'Yes. We structure every International CV with clean ATS-readable headings, role-specific keywords, and zero tables or graphics that break automated parsers.' },
        { q: 'How do I receive my completed CV?', a: 'You download your completed DOCX and PDF files securely inside your Derech Global account dashboard.' },
      ],
      iconClass: 'flaticon-worldwide',
      isFeatured: true,
      sortOrder: 1,
    },
    {
      slug: 'nigerian-cv-writing',
      title: 'Nigerian CV Writing',
      category: 'CV Writing',
      shortDescription: 'Sharp, recruiter-ready Nigerian CVs engineered to stand out with Lagos, Abuja, and nationwide employers.',
      description: 'Built specifically for the Nigerian corporate, SME, banking, oil & gas, NGO, and tech job market. We transform passive duty lists into compelling career accomplishments that Nigerian HR teams shortlist immediately.',
      benefits: [
        'Tailored to Nigerian corporate and SME recruiter expectations',
        'ATS-friendly layout and keyword alignment',
        'Clear executive summary and core competencies matrix',
        'Delivered in editable DOCX and print-ready PDF',
        '2 free revision rounds within 7 days',
      ],
      targetAudience: 'NYSC graduates, job seekers, career switchers, and experienced professionals applying across Nigeria.',
      priceNgn: 20000,
      priceUsd: 20,
      deliveryDays: 2,
      requirements: ['Existing CV or work/education details', 'Target industry or roles'],
      faqs: [
        { q: 'Is this suitable for fresh graduates and NYSC corps members?', a: 'Yes, we tailor structure and emphasis specifically for entry-level, mid-career, and senior Nigerian applicants.' },
      ],
      iconClass: 'flaticon-resume',
      isFeatured: true,
      sortOrder: 2,
    },
    {
      slug: 'academic-cv-writing',
      title: 'Academic CV Writing',
      category: 'Academic & Scholarships',
      shortDescription: 'Comprehensive Academic CVs for Master’s, PhD admissions, research fellowships, and university faculty applications.',
      description: 'Structured for international universities and research boards, highlighting research interests, publications, theses, conference presentations, teaching assistantships, grants, and academic honours.',
      benefits: [
        'International academic CV structure (UK, US, EU, Commonwealth)',
        'Proper formatting of research, publications, and academic projects',
        'Tailored to your target postgraduate programme or faculty role',
        'Editable DOCX + PDF deliverables',
      ],
      targetAudience: 'Postgraduate applicants (MSc/PhD), lecturers, researchers, and scholarship candidates.',
      priceNgn: 35000,
      priceUsd: 35,
      deliveryDays: 3,
      requirements: ['Academic transcripts/degree details', 'Projects, thesis, publications, and awards', 'Target programme or university link'],
      faqs: [
        { q: 'How is an Academic CV different from a corporate CV?', a: 'An Academic CV focuses deeply on scholarship, research outputs, methodology, teaching, and academic awards rather than brief corporate sales summaries.' },
      ],
      iconClass: 'flaticon-mortarboard',
      isFeatured: true,
      sortOrder: 3,
    },
    {
      slug: 'cover-letter-writing',
      title: 'Cover Letter Writing',
      category: 'Application Documents',
      shortDescription: 'Persuasive, role-specific cover letters that connect your experience directly to the employer’s hiring priorities.',
      description: 'Stop sending generic templates. We craft a tailored, confident cover letter that tells your professional story, addresses career transitions cleanly, and encourages hiring managers to open your CV.',
      benefits: [
        'Custom-written for your target role or editable master template',
        'Matches your CV tone and value proposition',
        'Concise single-page executive structure',
      ],
      targetAudience: 'All job applicants applying locally or internationally.',
      priceNgn: 12000,
      priceUsd: 15,
      deliveryDays: 2,
      requirements: ['Your CV', 'Target role or company details'],
      faqs: [
        { q: 'Can I reuse the cover letter for similar roles?', a: 'Yes. We can write it for a specific job or deliver a modular version with clear brackets for easy customisation.' },
      ],
      iconClass: 'flaticon-contact',
      isFeatured: false,
      sortOrder: 4,
    },
    {
      slug: 'statement-of-purpose',
      title: 'Statement of Purpose (SOP)',
      category: 'Academic & Scholarships',
      shortDescription: 'Compelling, original Statements of Purpose for international Master’s, MBA, PhD, and scholarship applications.',
      description: 'We work with your authentic academic background, career trajectory, and research goals to craft a clear, persuasive Statement of Purpose that satisfies admissions committees without clichés or plagiarism.',
      benefits: [
        '100% original narrative built from your real academic journey',
        'Aligned to specific university word limits and essay prompts',
        'Clear articulation of past preparation, programme fit, and future impact',
        '2 rounds of collaborative refinement',
      ],
      targetAudience: 'Students applying to international universities (UK, Canada, US, Europe, Australia) and competitive scholarships.',
      priceNgn: 40000,
      priceUsd: 40,
      deliveryDays: 4,
      requirements: ['Academic history & CV', 'Target university & programme name', 'Prompt questions and word limit'],
      faqs: [
        { q: 'Do you write from scratch based on my real background?', a: 'Yes. We conduct a structured intake questionnaire so every detail reflects your genuine experience and academic motivation.' },
      ],
      iconClass: 'flaticon-idea',
      isFeatured: true,
      sortOrder: 5,
    },
    {
      slug: 'personal-statement',
      title: 'Personal Statement',
      category: 'Academic & Scholarships',
      shortDescription: 'Authentic Personal Statements for UK UCAS/postgraduate admissions, professional fellowships, and healthcare roles.',
      description: 'A focused, human Personal Statement articulating your personal values, motivation, relevant experience, and readiness for competitive academic admissions or NHS/international clinical/professional pathways.',
      benefits: [
        'Tailored to UK/international admissions or NHS supporting-information standards',
        'Structured clarity, strong opening hook, and cohesive conclusion',
        'Zero generic filler — 100% tailored to your profile',
      ],
      targetAudience: 'University applicants, NHS/healthcare applicants, and fellowship candidates.',
      priceNgn: 30000,
      priceUsd: 30,
      deliveryDays: 3,
      requirements: ['Background summary / CV', 'Target institution or role requirements'],
      faqs: [],
      iconClass: 'flaticon-career',
      isFeatured: false,
      sortOrder: 6,
    },
    {
      slug: 'motivational-letters',
      title: 'Motivational Letters',
      category: 'Application Documents',
      shortDescription: 'Targeted Motivational Letters for European universities, DAAD/Erasmus scholarships, NGOs, and international fellowships.',
      description: 'European universities, NGOs, and fellowship boards frequently require a focused Letter of Motivation. We build a disciplined, persuasive narrative connecting your goals to the host institution’s mission.',
      benefits: [
        'Formatted to European and international institutional expectations',
        'Demonstrates clear alignment with scholarship or programme objectives',
        'Delivered in editable DOCX and PDF',
      ],
      targetAudience: 'Applicants to European programmes, international NGOs, fellowships, and volunteer/grant boards.',
      priceNgn: 25000,
      priceUsd: 25,
      deliveryDays: 3,
      requirements: ['CV', 'Target organisation/scholarship prompt'],
      faqs: [],
      iconClass: 'flaticon-employees',
      isFeatured: false,
      sortOrder: 7,
    },
    {
      slug: 'linkedin-profile-optimisation',
      title: 'LinkedIn Profile Optimisation',
      category: 'Personal Branding',
      shortDescription: 'Keyword-rich LinkedIn headline, About section, experience rewrite, and recruiter visibility strategy.',
      description: 'Turn your LinkedIn profile into an inbound magnet for local and international recruiters. We deliver a complete copy blueprint covering Headline, About narrative, Experience achievements, Skills, and Searchability.',
      benefits: [
        'Search-optimised Headline & About summary for recruiter queries',
        'Rewritten Experience bullets aligned with your CV',
        'Recommended Skills, Featured section & profile settings checklist',
        'Step-by-step implementation guide (you never share your password)',
      ],
      targetAudience: 'Professionals, executives, tech talent, and remote job seekers wanting inbound recruiter messages.',
      priceNgn: 30000,
      priceUsd: 30,
      deliveryDays: 3,
      requirements: ['Current LinkedIn URL', 'Current CV and target roles'],
      faqs: [
        { q: 'Do I need to give you my LinkedIn password?', a: 'No! For your security, we deliver a clean copy-and-paste blueprint document and guide so you retain 100% control of your account.' },
      ],
      iconClass: 'flaticon-visitor',
      isFeatured: true,
      sortOrder: 8,
    },
    {
      slug: 'complete-international-application-bundle',
      title: 'Complete International Career Package',
      category: 'Bundles',
      shortDescription: 'International ATS CV + Tailored Cover Letter + Full LinkedIn Profile Optimisation in one discounted bundle.',
      description: 'Our highest-value bundle for professionals targeting international or remote roles: combines International CV Writing, a tailored Cover Letter, and complete LinkedIn Profile Optimisation at bundled savings.',
      benefits: [
        'International ATS CV (DOCX + PDF)',
        'Tailored Cover Letter',
        'Full LinkedIn Profile Optimisation Blueprint',
        'Priority 3-day turnaround & 2 free revisions',
      ],
      targetAudience: 'Mid-to-senior professionals and remote/relocation job seekers.',
      priceNgn: 75000,
      priceUsd: 75,
      deliveryDays: 4,
      requirements: ['Current CV', 'LinkedIn URL', 'Target country & role'],
      faqs: [],
      iconClass: 'flaticon-worldwide',
      isPackage: true,
      isFeatured: true,
      sortOrder: 9,
    },
    {
      slug: 'graduate-career-starter-bundle',
      title: 'Graduate & NYSC Career Starter Bundle',
      category: 'Bundles',
      shortDescription: 'Nigerian ATS CV + Cover Letter + LinkedIn Optimisation designed specifically for graduates and early-career professionals.',
      description: 'Launch your career with confidence. Combines a recruiter-ready Nigerian CV, adaptable Cover Letter, and LinkedIn Optimisation tailored for graduate trainee schemes and entry-level roles.',
      benefits: [
        'Graduate/NYSC ATS-Friendly CV',
        'Adaptable Cover Letter',
        'LinkedIn Profile Starter Blueprint',
      ],
      targetAudience: 'Final-year students, NYSC corps members, and graduates (0–3 years experience).',
      priceNgn: 45000,
      priceUsd: 45,
      deliveryDays: 3,
      requirements: ['Education, internship/NYSC details, and career goals'],
      faqs: [],
      iconClass: 'flaticon-mortarboard',
      isPackage: true,
      isFeatured: false,
      sortOrder: 10,
    },
    {
      slug: 'interview-preparation-consultation',
      title: 'Interview Preparation & Career Consultation',
      category: 'Coaching & Advisory',
      shortDescription: '60-minute structured mock interview, STAR answer coaching, and personalised career strategy session.',
      description: 'Prepare thoroughly for high-stakes Nigerian corporate, multinational, or international remote interviews with a guided mock session, role-specific competency drills, and actionable written feedback.',
      benefits: [
        '60-minute live 1-on-1 mock interview & coaching session',
        'STAR method storytelling refinement',
        'Salary negotiation & employer research briefing',
        'Written scorecard and improvement roadmap',
      ],
      targetAudience: 'Candidates with upcoming interviews or professionals planning a strategic career pivot.',
      priceNgn: 25000,
      priceUsd: 25,
      deliveryDays: 2,
      requirements: ['Your CV', 'Job description for target role'],
      faqs: [],
      iconClass: 'flaticon-team',
      isPackage: false,
      isFeatured: false,
      sortOrder: 11,
    },
  ];

  for (const srv of services) {
    await prisma.careerService.upsert({
      where: { slug: srv.slug },
      update: {},
      create: srv,
    });
  }

  // 7. Seed Configurable Job Pricing Tiers
  const pricingTiers = [
    {
      slug: 'standard-verified',
      name: 'Standard Verified Listing',
      description: 'Verified 30-day job listing with Derech Global central application screening & candidate quality filtering.',
      priceNgn: 10000,
      durationDays: 30,
      isFeatured: false,
      isUrgent: false,
      sortOrder: 1,
    },
    {
      slug: 'featured-vacancy',
      name: 'Featured Vacancy',
      description: 'Priority homepage & category placement for 30 days, verified badge, and central shortlist screening.',
      priceNgn: 25000,
      durationDays: 30,
      isFeatured: true,
      isUrgent: false,
      sortOrder: 2,
    },
    {
      slug: 'urgent-priority',
      name: 'Urgent Priority Hire',
      description: 'Top-pinned urgent badge, 45-day validity, accelerated Derech Global HR screening, and candidate alert priority.',
      priceNgn: 40000,
      durationDays: 45,
      isFeatured: true,
      isUrgent: true,
      sortOrder: 3,
    },
  ];
  for (const t of pricingTiers) {
    await prisma.jobPricingTier.upsert({
      where: { slug: t.slug },
      update: {},
      create: t,
    });
  }

  // 8. Seed Configurable Employer Subscription Plans
  const subPlans = [
    {
      slug: 'growth-monthly',
      name: 'Growth Employer Plan',
      billingCycle: 'MONTHLY',
      priceNgn: 50000,
      jobPostsLimit: 5,
      featuredLimit: 1,
      benefits: ['Up to 5 active verified vacancies/month', '1 Featured Vacancy slot', 'Verified Employer company profile', 'Access to Derech Global pre-screened shortlists'],
      sortOrder: 1,
    },
    {
      slug: 'corporate-quarterly',
      name: 'Corporate Quarterly Plan',
      billingCycle: 'QUARTERLY',
      priceNgn: 135000,
      jobPostsLimit: 20,
      featuredLimit: 5,
      benefits: ['Up to 20 verified vacancies per quarter', '5 Featured Vacancy slots', 'Dedicated recruitment officer support', 'Discounted managed recruitment rates'],
      sortOrder: 2,
    },
    {
      slug: 'enterprise-annual',
      name: 'Enterprise Annual Partner',
      billingCycle: 'ANNUAL',
      priceNgn: 480000,
      jobPostsLimit: -1,
      featuredLimit: 20,
      benefits: ['Unlimited verified job postings for 12 months', '20 Featured Vacancy boosts', 'Featured Employer spotlight profile', 'Priority central screening & shortlist delivery'],
      sortOrder: 3,
    },
  ];
  for (const p of subPlans) {
    await prisma.employerSubscriptionPlan.upsert({
      where: { slug: p.slug },
      update: {},
      create: p,
    });
  }

  // 9. Seed Editable System CMS Pages (About + Legal Policies)
  const cmsPages = [
    {
      slug: 'about',
      title: 'About Derech Global',
      subtitle: 'Paving Global Paths for Careers and Businesses.',
      heroBreadcrumb: 'About Us',
      isSystem: true,
      showInNav: true,
      showInFooter: true,
      sortOrder: 1,
      contentHtml: `<h3>Who We Are</h3>
<p><strong>Derech Global</strong> is a professional career development and recruitment company operating from <strong>Lagos State, Nigeria</strong>, serving ambitious individuals and verified organisations across all Nigerian states and international markets.</p>
<p>We bridge two sides of the talent economy: equipping professionals with globally competitive career documents and interview readiness, while partnering with SMEs, schools, NGOs, and corporate employers to screen, shortlist, and recruit qualified talent efficiently.</p>
<h3>Our Operating Principles</h3>
<ul>
  <li><strong>Verified Opportunities Only:</strong> We vet employers and review vacancies before publication to protect job seekers from fraudulent listings.</li>
  <li><strong>Centralised Screening & Privacy:</strong> Every application enters our recruitment desk first. Candidate documents are stored securely and shared with authorised employers strictly in line with candidate consent and the Nigeria Data Protection Act (NDPA) 2023.</li>
  <li><strong>Transparent Pricing:</strong> Job seekers never pay simply to browse or apply for vacancies. Optional career development services and employer recruitment packages carry clear, published pricing.</li>
  <li><strong>Accessible Communication:</strong> General enquiries are handled promptly through our official WhatsApp desk (<code>+2349068416416</code>), while applications and sensitive personal files remain protected inside our secure web portal.</li>
</ul>`,
    },
    {
      slug: 'privacy-policy',
      title: 'Privacy Policy',
      subtitle: 'Data Protection & Candidate Privacy Standards (NDPA 2023 & GDPR Aligned)',
      heroBreadcrumb: 'Privacy Policy',
      isSystem: true,
      showInFooter: true,
      sortOrder: 2,
      contentHtml: `<p><em>Operational Compliance Starter — Recommended for final sign-off by Derech Global’s qualified Nigerian legal counsel prior to commercial scale.</em></p>
<h3>1. Data Controller</h3>
<p>Derech Global (operating from Lagos State, Nigeria) acts as Data Controller for personal data collected through this platform in accordance with the <strong>Nigeria Data Protection Act (NDPA) 2023</strong>, the NDPC General Application and Implementation Directive (GAID) 2025, and applicable international privacy regulations including GDPR where cross-border recruitment occurs.</p>
<h3>2. Information We Collect</h3>
<p>We collect account details, professional profiles, CVs, academic certificates, service order intake information, employer business verification documents, and non-sensitive interaction analytics.</p>
<h3>3. How We Use & Protect Candidate Data</h3>
<p>All job applications are received centrally by Derech Global for screening. Your CV and contact details are <strong>never publicly exposed</strong> and are shared with an employer only after your explicit consent and Derech Global’s verification of the employer. Confidential documents must be uploaded exclusively via our secure website forms — never via public WhatsApp messages.</p>
<h3>4. Your Data Subject Rights</h3>
<p>You have the right to access, rectify, export, restrict, or request erasure of your personal data at any time through your Candidate Dashboard Privacy Controls or by contacting our official desk.</p>`,
    },
    {
      slug: 'terms-and-conditions',
      title: 'Terms and Conditions',
      subtitle: 'Platform Usage Terms for Job Seekers, Employers & Career Service Clients',
      heroBreadcrumb: 'Terms & Conditions',
      isSystem: true,
      showInFooter: true,
      sortOrder: 3,
      contentHtml: `<p><em>Operational Starter Terms — Recommended for review by qualified Nigerian legal counsel.</em></p>
<h3>1. Honest Representation & No Guaranteed Employment</h3>
<p>Derech Global provides professional career development documents, recruitment screening, and verified job listings. While we work diligently to position clients competitively, Derech Global does <strong>not</strong> guarantee job offers, visa approvals, or university admissions.</p>
<h3>2. Free Job Access for Candidates</h3>
<p>Searching and applying for verified job listings on Derech Global is free for candidates. Report any employer demanding payment from applicants immediately via our Job Scam Reporting page.</p>
<h3>3. Employer Verification & Conduct</h3>
<p>Employers must provide accurate company and registration information and comply with fair employment laws. Derech Global reserves the right to reject, pause, or remove any listing that violates our verification standards.</p>`,
    },
    {
      slug: 'cookie-policy',
      title: 'Cookie Policy',
      subtitle: 'How Derech Global Uses Essential and Analytics Cookies',
      heroBreadcrumb: 'Cookie Policy',
      isSystem: true,
      showInFooter: true,
      sortOrder: 4,
      contentHtml: `<h3>Essential Cookies</h3>
<p>We use secure HTTP-only session cookies strictly required for user authentication, CSRF protection, and role-based portal access.</p>
<h3>Analytics & Preferences</h3>
<p>With your consent, privacy-compliant analytics help us understand popular job categories, improve search performance, and measure service enquiry journeys without selling personal data.</p>`,
    },
    {
      slug: 'refund-policy',
      title: 'Refund Policy',
      subtitle: 'Clear & Transparent Refund Terms for Career Services and Employer Packages',
      heroBreadcrumb: 'Refund Policy',
      isSystem: true,
      showInFooter: true,
      sortOrder: 5,
      contentHtml: `<h3>1. Career Development Services</h3>
<p>Full refunds are available if cancelled before a writer begins work on your order. Once drafting begins, orders are covered by our <strong>2-round free revision policy</strong> within 7 days of draft delivery to ensure your document meets the agreed brief.</p>
<h3>2. Employer Job Listings & Managed Recruitment</h3>
<p>If an employer job posting is declined during verification before publication, any paid listing fee is refunded in full. Managed recruitment fees and replacement guarantees are governed by the signed engagement quotation approved in the Employer Portal.</p>`,
    },
  ];
  for (const page of cmsPages) {
    await prisma.cmsPage.upsert({
      where: { slug: page.slug },
      update: {},
      create: page,
    });
  }

  // 10. Seed 4 Genuine Career Resource Articles (Real helpful Nigerian & International guides)
  const posts = [
    {
      slug: 'how-to-structure-an-ats-ready-cv-for-nigerian-and-international-employers',
      title: 'How to Structure an ATS-Ready CV for Nigerian and International Employers',
      excerpt: 'Learn why qualified candidates get filtered out before human review and the exact structural fixes recruiters look for in 2026.',
      category: 'CV & Career Guides',
      coverImage: '/images/image_1.jpg',
      authorName: 'Derech Global Career Desk',
      tags: ['CV Writing', 'ATS', 'International Careers'],
      contentHtml: `<p>Many skilled Nigerian professionals miss interviews not because they lack competence, but because their CVs fail Applicant Tracking System (ATS) parsing or bury measurable impact beneath generic job descriptions.</p>
<h3>1. Eliminate Complex Tables, Columns & Text Boxes</h3>
<p>Use a clean single-column hierarchy with standard section titles: Professional Summary, Core Competencies, Professional Experience, Education, and Certifications.</p>
<h3>2. Quantify Outcomes Instead of Listing Duties</h3>
<p>Replace passive statements like <em>"Responsible for managing client accounts"</em> with specific business results: <em>"Managed 35 SME accounts across Lagos, increasing quarterly retention by 18%."</em></p>
<h3>3. Adapt to Country Standards</h3>
<p>Nigerian corporate CVs often include referees or personal biodata that UK, US, and Canadian employers explicitly discourage. Remove date of birth, marital status, state of origin, and photographs when applying internationally.</p>`,
    },
    {
      slug: 'preparing-for-competency-interviews-using-the-star-framework',
      title: 'Preparing for Competency Interviews Using the STAR Framework',
      excerpt: 'A practical breakdown for answering behavioural interview questions clearly with Situation, Task, Action, and Result.',
      category: 'Interview Preparation',
      coverImage: '/images/image_2.jpg',
      authorName: 'Derech Global Career Desk',
      tags: ['Interviews', 'STAR Method', 'Career Advice'],
      contentHtml: `<p>Whether interviewing with a Lagos fintech, an NGO in Abuja, or a remote team in London, hiring panels rely on behavioural questions to predict future performance.</p>
<h3>Structure Every Example with STAR</h3>
<ul><li><strong>Situation:</strong> Brief context (1–2 sentences).</li><li><strong>Task:</strong> Your specific responsibility or challenge.</li><li><strong>Action:</strong> The exact steps <em>you</em> took (spend 60% of your answer here).</li><li><strong>Result:</strong> The measurable outcome and what you learned.</li></ul>`,
    },
    {
      slug: 'how-nigerian-smes-and-schools-can-hire-faster-without-cv-overload',
      title: 'How Nigerian SMEs and Schools Can Hire Faster Without CV Overload',
      excerpt: 'Why unvetted job postings flood hiring managers with unqualified applications and how structured pre-screening cuts time-to-hire.',
      category: 'Employer Insights',
      coverImage: '/images/image_3.jpg',
      authorName: 'Derech Global Recruitment Team',
      tags: ['Employers', 'Recruitment', 'Lagos SMEs'],
      contentHtml: `<p>Business owners and school administrators frequently spend weeks sifting through hundreds of unaligned CVs after posting a single open role.</p>
<h3>Define Non-Negotiable Criteria Before Advertising</h3>
<p>Separate must-have qualifications from trainable skills, state work mode and location transparently, and use structured screening rubrics so you only interview the top 3–5 verified matches.</p>`,
    },
    {
      slug: 'spotting-and-avoiding-job-scams-in-nigeria',
      title: 'Spotting and Avoiding Job Scams in Nigeria: A Candidate Safety Checklist',
      excerpt: 'Protect your personal information and finances with five essential red flags every Nigerian job seeker should check before interviewing.',
      category: 'Candidate Safety',
      coverImage: '/images/image_4.jpg',
      authorName: 'Derech Global Trust & Safety',
      tags: ['Job Safety', 'Scam Prevention', 'Nigeria Jobs'],
      contentHtml: `<p>Legitimate employers and licensed recruitment firms never charge candidates money to attend an interview, buy a form, or secure an employment letter.</p>
<h3>Five Red Flags to Watch Out For</h3>
<ol><li>Requests for upfront "registration", "medical", or "processing" fees.</li><li>Vague interview invites sent via SMS for roles you never applied to.</li><li>No verifiable corporate website, CAC registration, or business address.</li><li>Requests for sensitive banking credentials, BVN, or NIN via WhatsApp chat.</li><li>Unrealistic salary promises with zero skill requirements.</li></ol>
<p>If you ever spot a suspicious listing on Derech Global, click <strong>Report Suspicious Job</strong> immediately for urgent review.</p>`,
    },
  ];
  for (const post of posts) {
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: {},
      create: post,
    });
  }

  // 11. Seed Approved Public Job Feeds (Disabled by default, Moderation Queue enforced)
  const feeds = [
    {
      name: 'Arbeitnow Verified Remote & Visa Jobs API',
      provider: 'ARBEITNOW',
      endpointUrl: 'https://www.arbeitnow.com/api/job-board-api',
      isEnabled: true,
      autoApprove: false, // STRICT RULE: Enters Admin Moderation Queue
    },
    {
      name: 'Remotive Global Remote Jobs API',
      provider: 'REMOTIVE',
      endpointUrl: 'https://remotive.com/api/remote-jobs?limit=20',
      isEnabled: true,
      autoApprove: false,
    },
  ];
  for (const f of feeds) {
    const existing = await prisma.approvedJobFeed.findFirst({ where: { provider: f.provider } });
    if (!existing) {
      await prisma.approvedJobFeed.create({ data: f });
    }
  }

  // 12. Seed Essential FAQs
  const faqs = [
    { category: 'Job Seekers', question: 'Do job seekers pay to apply for jobs on Derech Global?', answer: 'No. Searching, saving, and applying for verified vacancies on Derech Global is 100% free for candidates.', sortOrder: 1 },
    { category: 'Career Services', question: 'How do I submit my existing CV for a CV Writing or SOP order?', answer: 'Submit your documents exclusively through our secure online Career Service Order form so your personal data stays protected. Use our WhatsApp desk (+2349068416416) for general enquiries and guidance.', sortOrder: 2 },
    { category: 'Employers', question: 'How does Derech Global screen job applicants?', answer: 'Every application first enters Derech Global’s central recruitment desk where our team screens, rates, and verifies candidate consent before sharing qualified shortlists to your Employer Dashboard.', sortOrder: 3 },
    { category: 'General', question: 'Where is Derech Global located?', answer: 'Derech Global operates from Lagos State, Nigeria, supporting employers and job seekers across all 36 Nigerian states, FCT Abuja, and international markets.', sortOrder: 4 },
  ];
  for (const faq of faqs) {
    const exists = await prisma.faqItem.findFirst({ where: { question: faq.question } });
    if (!exists) await prisma.faqItem.create({ data: faq });
  }

  // 13. Optional Dedicated Preview Test Accounts (Part 23.3 — enabled only when SEED_PREVIEW_ACCOUNTS=true)
  if (process.env.SEED_PREVIEW_ACCOUNTS === 'true') {
    const candidateRole = await prisma.role.findUniqueOrThrow({ where: { key: 'CANDIDATE' } });
    const employerRole = await prisma.role.findUniqueOrThrow({ where: { key: 'EMPLOYER' } });

    const testCandEmail = 'candidate.test@derechglobal.com';
    const testCandHash = await bcrypt.hash('CandidateTest!2026', 12);
    const testCand = await prisma.user.upsert({
      where: { email: testCandEmail },
      update: {},
      create: {
        email: testCandEmail,
        passwordHash: testCandHash,
        fullName: 'Preview Test Candidate',
        phone: '+2348000000101',
        roleId: candidateRole.id,
        emailVerified: true,
        isActive: true,
      },
    });
    await prisma.candidateProfile.upsert({
      where: { userId: testCand.id },
      update: {},
      create: {
        userId: testCand.id,
        headline: 'Preview Test Professional — Lagos, Nigeria',
        bio: 'Dedicated test candidate account for inspecting Derech Global candidate portal workflows.',
        country: 'Nigeria',
        state: 'Lagos',
        city: 'Ikeja',
        highestQualification: 'BSc',
        yearsExperience: 3,
        skills: ['Project Management', 'Data Analysis', 'Communication'],
        preferredLocations: ['Lagos', 'Abuja', 'Remote'],
        preferredTypes: ['FULL_TIME', 'REMOTE'],
        profileCompletionPct: 75,
        shareConsentGiven: true,
        shareConsentAt: new Date(),
      },
    });

    const testEmpEmail = 'employer.test@derechglobal.com';
    const testEmpHash = await bcrypt.hash('EmployerTest!2026', 12);
    const testEmp = await prisma.user.upsert({
      where: { email: testEmpEmail },
      update: {},
      create: {
        email: testEmpEmail,
        passwordHash: testEmpHash,
        fullName: 'Preview Test Employer',
        phone: '+2348000000202',
        roleId: employerRole.id,
        emailVerified: true,
        isActive: true,
      },
    });
    await prisma.employerProfile.upsert({
      where: { userId: testEmp.id },
      update: {},
      create: {
        userId: testEmp.id,
        companyName: 'Derech Preview Test Employer',
        slug: 'derech-preview-test-employer',
        industry: 'Business Services',
        companySize: '11-50 employees',
        country: 'Nigeria',
        state: 'Lagos',
        city: 'Victoria Island',
        description: 'Dedicated test employer account for inspecting the Derech Global Employer Portal.',
        verificationStatus: 'VERIFIED',
        verifiedAt: new Date(),
      },
    });
    console.log('Seeded dedicated Preview Test Candidate & Employer accounts.');
  }

  console.log('Derech Global database seeded cleanly!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
