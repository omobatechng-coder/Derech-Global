import React from 'react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getSiteConfig, formatNgn } from '@/lib/settings';
import { EMPLOYMENT_TYPE_LABELS, expirePastDueJobs } from '@/lib/jobs';
import { HomeSearchTabs, NewsletterForm } from '@/components/HomeSearchTabs';
import { WhatsAppButton } from '@/components/WhatsAppButton';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  await expirePastDueJobs();

  const [config, categories, services, featuredJobs, posts, testimonials, stats] = await Promise.all([
    getSiteConfig(),
    prisma.jobCategory.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      include: {
        _count: {
          select: {
            jobs: {
              where: { approvalStatus: 'APPROVED', deletedAt: null, expiresAt: { gte: new Date() } },
            },
          },
        },
      },
    }),
    prisma.careerService.findMany({
      where: { isActive: true, deletedAt: null },
      orderBy: [{ isFeatured: 'desc' }, { sortOrder: 'asc' }],
      take: 6,
    }),
    prisma.job.findMany({
      where: { approvalStatus: 'APPROVED', deletedAt: null, expiresAt: { gte: new Date() } },
      include: { employer: { select: { verificationStatus: true, companyName: true } } },
      orderBy: [{ isUrgent: 'desc' }, { isFeatured: 'desc' }, { publishedAt: 'desc' }],
      take: 6,
    }),
    prisma.blogPost.findMany({
      where: { isPublished: true, deletedAt: null },
      orderBy: { publishedAt: 'desc' },
      take: 4,
    }),
    prisma.testimonial.findMany({
      where: { isPublished: true, isVerified: true, deletedAt: null },
      orderBy: { sortOrder: 'asc' },
      take: 6,
    }),
    Promise.all([
      prisma.careerService.count({ where: { isActive: true, deletedAt: null } }),
      prisma.jobCategory.count({ where: { isActive: true } }),
      prisma.job.count({ where: { approvalStatus: 'APPROVED', deletedAt: null, expiresAt: { gte: new Date() } } }),
      prisma.employerProfile.count({ where: { verificationStatus: 'VERIFIED', deletedAt: null } }),
    ]),
  ]);

  const [servicesCount, categoriesCount, liveJobsCount, verifiedEmployersCount] = stats;
  const topSixCategories = categories.slice(0, 6);

  return (
    <>
      {/* SECTION 1: EXACT SKILLHUNT MASTER HERO */}
      <div className="hero-wrap img" style={{ backgroundImage: 'url(/images/bg_1.jpg)' }}>
        <div className="overlay" />
        <div className="container">
          <div className="row d-md-flex no-gutters slider-text align-items-center justify-content-center">
            <div className="col-md-10 d-flex align-items-center ftco-animate">
              <div className="text text-center pt-5 mt-md-5 w-100">
                <p className="mb-3">{config.heroSubheading}</p>
                <h1 className="mb-4">
                  {config.heroHeadline} <span>{config.heroHighlight}</span>
                </h1>

                {/* Three Primary Audience CTAs + Prominent WhatsApp Enquiry */}
                <div className="dg-hero-ctas mb-4">
                  <Link href="/jobs" className="btn btn-primary">
                    Find a Job
                  </Link>
                  <Link href="/services" className="btn btn-secondary">
                    Improve Your Career Profile
                  </Link>
                  <Link href="/employers" className="btn btn-outline-white">
                    Hire Talent
                  </Link>
                  <WhatsAppButton
                    whatsappNumber={config.whatsappNumber}
                    message={config.waTemplateGeneral}
                    buttonLocation="hero"
                    className="btn btn-whatsapp"
                  >
                    WhatsApp Enquiry
                  </WhatsAppButton>
                </div>

                {/* Real Dynamic Platform Metrics (Zero Invented Numbers) */}
                <div className="ftco-counter ftco-no-pt ftco-no-pb mt-3">
                  <div className="row">
                    <div className="col-md-4 d-flex justify-content-center counter-wrap ftco-animate">
                      <div className="block-18">
                        <div className="text d-flex">
                          <div className="icon mr-2">
                            <span className="flaticon-worldwide" />
                          </div>
                          <div className="desc text-left">
                            <strong className="number" data-number={servicesCount}>
                              {servicesCount}
                            </strong>
                            <span>Career Services</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-4 d-flex justify-content-center counter-wrap ftco-animate">
                      <div className="block-18 text-center">
                        <div className="text d-flex">
                          <div className="icon mr-2">
                            <span className="flaticon-visitor" />
                          </div>
                          <div className="desc text-left">
                            <strong className="number" data-number={categoriesCount}>
                              {categoriesCount}
                            </strong>
                            <span>Industry Sectors</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-4 d-flex justify-content-center counter-wrap ftco-animate">
                      <div className="block-18 text-center">
                        <div className="text d-flex">
                          <div className="icon mr-2">
                            <span className="flaticon-resume" />
                          </div>
                          <div className="desc text-left">
                            <strong className="number" data-number={liveJobsCount}>
                              {liveJobsCount}
                            </strong>
                            <span>Verified Live Jobs</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <HomeSearchTabs categories={categories.map((c) => ({ slug: c.slug, name: c.name }))} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* EXACT SKILLHUNT OVERLAPPING TOP 6 CATEGORIES BAR */}
      <section className="ftco-section ftco-no-pt ftco-no-pb">
        <div className="container">
          <div className="row">
            <div className="col-md-12">
              <div className="category-wrap">
                <div className="row no-gutters">
                  {topSixCategories.map((cat, idx) => (
                    <div key={cat.id} className="col-md-2">
                      <div
                        className={`top-category text-center ${idx === 0 ? 'no-border-left' : ''} ${
                          idx === 1 ? 'active' : ''
                        }`}
                      >
                        <h3>
                          <Link href={`/jobs?category=${cat.slug}`}>{cat.name}</Link>
                        </h3>
                        <span className={`icon ${cat.iconClass}`} />
                        <p>
                          <span className="number">{cat._count.jobs}</span> <span>Open positions</span>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: TRUST & CREDIBILITY + ALL INDUSTRY CATEGORIES */}
      <section className="ftco-section">
        <div className="container">
          <div className="row justify-content-center mb-5">
            <div className="col-md-8 heading-section text-center ftco-animate">
              <span className="subheading">Nigeria-First • Global Standards</span>
              <h2 className="mb-3">Built on Verified Trust &amp; Transparent Processes</h2>
              <p>
                Operating from {config.location}, Derech Global vets employers, screens every application centrally,
                and protects candidate personal data in alignment with the Nigeria Data Protection Act (NDPA) 2023.
              </p>
            </div>
          </div>

          <div className="row">
            {[0, 1, 2, 3].map((col) => (
              <div key={col} className="col-md-3 ftco-animate">
                <ul className="category text-center">
                  {categories.slice(col * 3, col * 3 + 3).map((cat) => (
                    <li key={cat.id}>
                      <Link href={`/jobs?category=${cat.slug}`}>
                        {cat.name} <br />
                        <span className="number">{cat._count.jobs}</span> <span>Open positions</span>
                        <i className="ion-ios-arrow-forward" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7: WHY CHOOSE DERECH GLOBAL (EXACT SKILLHUNT GRADIENT SERVICES BAND) */}
      <section className="ftco-section services-section">
        <div className="container">
          <div className="row justify-content-center mb-5">
            <div className="col-md-8 heading-section heading-section-white text-center ftco-animate">
              <span className="subheading">Why Choose Derech Global</span>
              <h2 className="mb-0">A Complete Career &amp; Recruitment Operating System</h2>
            </div>
          </div>
          <div className="row d-flex">
            <div className="col-md-3 d-flex align-self-stretch ftco-animate">
              <div className="media block-6 services d-block">
                <div className="icon">
                  <span className="flaticon-resume" />
                </div>
                <div className="media-body">
                  <h3 className="heading mb-3">Human-Crafted Career Documents</h3>
                  <p>
                    ATS-ready Nigerian, International, and Academic CVs, SOPs, Cover Letters, and LinkedIn makeovers
                    with transparent one-time pricing.
                  </p>
                </div>
              </div>
            </div>
            <div className="col-md-3 d-flex align-self-stretch ftco-animate">
              <div className="media block-6 services d-block">
                <div className="icon">
                  <span className="flaticon-team" />
                </div>
                <div className="media-body">
                  <h3 className="heading mb-3">Centralised Screening Desk</h3>
                  <p>
                    Every job application is screened and rated by Derech Global first, preventing CV spam for
                    employers and protecting candidate privacy.
                  </p>
                </div>
              </div>
            </div>
            <div className="col-md-3 d-flex align-self-stretch ftco-animate">
              <div className="media block-6 services d-block">
                <div className="icon">
                  <span className="flaticon-career" />
                </div>
                <div className="media-body">
                  <h3 className="heading mb-3">Verified Employers Only</h3>
                  <p>
                    Employers submit business/CAC verification before receiving a Verified badge, backed by active
                    expiry enforcement and scam reporting.
                  </p>
                </div>
              </div>
            </div>
            <div className="col-md-3 d-flex align-self-stretch ftco-animate">
              <div className="media block-6 services d-block">
                <div className="icon">
                  <span className="flaticon-employees" />
                </div>
                <div className="media-body">
                  <h3 className="heading mb-3">WhatsApp-First Support</h3>
                  <p>
                    Reach our Lagos advisory desk instantly on WhatsApp while keeping CVs, certificates, and
                    applications inside secure website forms.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: CAREER DEVELOPMENT SERVICES WITH TRANSPARENT PRICING */}
      <section className="ftco-section">
        <div className="container">
          <div className="row justify-content-center mb-5">
            <div className="col-md-8 heading-section text-center ftco-animate">
              <span className="subheading">Career Development Services</span>
              <h2 className="mb-3">Stand Out Locally &amp; Internationally</h2>
              <p>
                Transparent, one-time pricing with secure online document uploads and clear delivery timelines.
              </p>
            </div>
          </div>

          <div className="row">
            {services.map((srv) => (
              <div key={srv.id} className="col-md-4 mb-4 ftco-animate">
                <div className="dg-service-card">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <span className={`dg-service-icon ${srv.iconClass}`} />
                    {srv.isPackage ? (
                      <span className="dg-badge dg-badge-featured">Bundle Savings</span>
                    ) : (
                      <span className="dg-badge dg-badge-verified">{srv.deliveryDays} Days Delivery</span>
                    )}
                  </div>
                  <h3>
                    <Link href={`/services/${srv.slug}`} className="text-dark">
                      {srv.title}
                    </Link>
                  </h3>
                  <p className="flex-grow-1 mb-3">{srv.shortDescription}</p>
                  <div className="d-flex align-items-baseline justify-content-between mb-3 pt-2 border-top">
                    <span className="dg-service-price">{formatNgn(srv.priceNgn)}</span>
                    {srv.priceUsd && <small className="text-muted">Intl: ${srv.priceUsd} USD</small>}
                  </div>
                  <div className="d-flex gap-2" style={{ gap: '8px' }}>
                    <Link href={`/services/${srv.slug}/order`} className="btn btn-primary btn-sm flex-grow-1 py-2">
                      Order Now
                    </Link>
                    <WhatsAppButton
                      whatsappNumber={config.whatsappNumber}
                      message={config.waTemplateService.replace('[SERVICE_TITLE]', srv.title)}
                      buttonLocation="home_service_card"
                      entityType="SERVICE"
                      entityId={srv.id}
                      className="btn btn-whatsapp btn-sm py-2 px-3"
                    >
                      WhatsApp
                    </WhatsAppButton>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-3">
            <Link href="/services" className="btn btn-primary px-4 py-3">
              View All {servicesCount} Career Services &amp; Bundles
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 4 & 5: FEATURED VERIFIED JOBS + EMPLOYER RECRUITMENT SOLUTIONS SIDEBAR (EXACT SKILLHUNT 9+3) */}
      <section className="ftco-section bg-light">
        <div className="container">
          <div className="row">
            <div className="col-lg-9 pr-lg-5">
              <div className="row justify-content-center pb-3">
                <div className="col-md-12 heading-section ftco-animate">
                  <span className="subheading">Verified Vacancies — Free for Candidates</span>
                  <h2 className="mb-4">Recent &amp; Featured Opportunities</h2>
                </div>
              </div>

              <div className="row">
                {featuredJobs.length === 0 ? (
                  <div className="col-md-12 ftco-animate">
                    <div className="job-post-item p-5 text-center">
                      <h3 className="text-dark mb-2">Verified Vacancies Coming Live</h3>
                      <p className="mb-4">
                        Derech Global publishes only genuine, verified vacancies — never fabricated listings. Are you an
                        employer hiring in Nigeria or internationally? Submit your vacancy for verification today.
                      </p>
                      <div className="d-flex flex-wrap justify-content-center" style={{ gap: '10px' }}>
                        <Link href="/employer/jobs/new" className="btn btn-primary px-4 py-2">
                          Post a Verified Vacancy
                        </Link>
                        <Link href="/auth/register" className="btn btn-secondary px-4 py-2">
                          Create Candidate Profile
                        </Link>
                        <WhatsAppButton
                          whatsappNumber={config.whatsappNumber}
                          message={config.waTemplateGeneral}
                          buttonLocation="home_jobs_empty"
                          className="btn btn-whatsapp px-4 py-2"
                        >
                          Enquire on WhatsApp
                        </WhatsAppButton>
                      </div>
                    </div>
                  </div>
                ) : (
                  featuredJobs.map((job) => (
                    <div key={job.id} className="col-md-12 ftco-animate">
                      <div className="job-post-item p-4 d-block d-lg-flex align-items-center">
                        <div className="one-third mb-4 mb-md-0">
                          <div className="job-post-item-header align-items-center">
                            <span className="subadge mr-2">
                              {EMPLOYMENT_TYPE_LABELS[job.employmentType] || job.employmentType}
                            </span>
                            {job.employer?.verificationStatus === 'VERIFIED' && (
                              <span className="dg-badge dg-badge-verified mr-2">Verified Employer</span>
                            )}
                            {job.isFeatured && <span className="dg-badge dg-badge-featured mr-2">Featured</span>}
                            {job.isUrgent && <span className="dg-badge dg-badge-urgent">Urgent</span>}
                            <h2 className="mr-3 text-black mt-1">
                              <Link href={`/jobs/${job.slug}`}>{job.title}</Link>
                            </h2>
                          </div>
                          <div className="job-post-item-body d-block d-md-flex flex-wrap">
                            <div className="mr-3">
                              <span className="icon-layers" /> <span>{job.employerDisplayName}</span>
                            </div>
                            <div className="mr-3">
                              <span className="icon-my_location" /> <span>{job.locationDisplay}</span>
                            </div>
                            <div>
                              <span className="icon-calendar" />{' '}
                              <span>Closes {new Date(job.applicationDeadline).toLocaleDateString('en-NG')}</span>
                            </div>
                          </div>
                        </div>

                        <div className="one-forth ml-auto d-flex align-items-center mt-4 mt-md-0">
                          <div>
                            <Link
                              href={`/jobs/${job.slug}`}
                              className="icon text-center d-flex justify-content-center align-items-center mr-2"
                              title="View & Save Job"
                            >
                              <span className="icon-heart" />
                            </Link>
                          </div>
                          <Link href={`/jobs/${job.slug}`} className="btn btn-primary py-2">
                            Apply Job
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="mt-3">
                <Link href="/jobs" className="btn btn-outline-primary px-4 py-2">
                  Browse All Verified Jobs
                </Link>
              </div>
            </div>

            {/* EMPLOYER RECRUITMENT SOLUTIONS SIDEBAR */}
            <div className="col-lg-3 sidebar">
              <div className="row justify-content-center pb-3">
                <div className="col-md-12 heading-section ftco-animate">
                  <h2 className="mb-4">For Employers</h2>
                </div>
              </div>

              <div className="sidebar-box bg-white p-4 ftco-animate">
                <span className="dg-badge dg-badge-verified mb-2">
                  {verifiedEmployersCount} Verified Organisations
                </span>
                <h3 className="h5 text-dark font-weight-bold mb-2">Post a Verified Vacancy</h3>
                <p className="mb-3">
                  Reach qualified Nigerian and international talent with central Derech Global application screening.
                </p>
                <Link href="/employer/jobs/new" className="btn btn-primary btn-block py-2 mb-2">
                  Post a Vacancy
                </Link>
                <Link href="/employers" className="btn btn-secondary btn-block py-2">
                  View Employer Plans
                </Link>
              </div>

              <div className="sidebar-box bg-white p-4 ftco-animate">
                <h3 className="h5 text-dark font-weight-bold mb-2">Managed Recruitment</h3>
                <p className="mb-3">
                  Let our Lagos recruitment specialists source, screen, interview, and present a vetted shortlist for
                  your SME, school, NGO, or corporate team.
                </p>
                <Link href="/recruitment-solutions/request" className="btn btn-primary btn-block py-2 mb-2">
                  Request Recruitment Help
                </Link>
                <WhatsAppButton
                  whatsappNumber={config.whatsappNumber}
                  message={config.waTemplateRecruitment}
                  buttonLocation="home_employer_sidebar"
                  entityType="EMPLOYER"
                  className="btn btn-whatsapp btn-block py-2"
                >
                  Employer WhatsApp Desk
                </WhatsAppButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: HOW IT WORKS (3 SEPARATE AUDIENCE WORKFLOWS) */}
      <section className="ftco-section">
        <div className="container">
          <div className="row justify-content-center mb-5">
            <div className="col-md-8 heading-section text-center ftco-animate">
              <span className="subheading">How Derech Global Works</span>
              <h2 className="mb-3">Structured Journeys for Every Audience</h2>
            </div>
          </div>
          <div className="row">
            <div className="col-md-4 mb-4 ftco-animate">
              <div className="dg-service-card">
                <span className="dg-badge dg-badge-verified mb-3 align-self-start">1. For Job Seekers</span>
                <h3>Apply Free with Real Status Tracking</h3>
                <ol className="pl-3 mb-4">
                  <li>Create your free Candidate account and upload your CV securely.</li>
                  <li>Search verified Nigerian and international vacancies across 15 filters.</li>
                  <li>Apply in one click; Derech Global screens and matches you fairly.</li>
                  <li>Track all 8 application stages transparently in your dashboard.</li>
                </ol>
                <Link href="/auth/register?type=CANDIDATE" className="btn btn-primary mt-auto">
                  Register as Candidate
                </Link>
              </div>
            </div>
            <div className="col-md-4 mb-4 ftco-animate">
              <div className="dg-service-card">
                <span className="dg-badge dg-badge-featured mb-3 align-self-start">2. For Employers</span>
                <h3>Hire Faster Without CV Overload</h3>
                <ol className="pl-3 mb-4">
                  <li>Register your company and submit verification documents.</li>
                  <li>Publish vacancies or submit a Managed Recruitment request.</li>
                  <li>Derech Global screens applicants centrally and confirms consent.</li>
                  <li>Review pre-vetted shortlists and hire with confidence.</li>
                </ol>
                <Link href="/auth/register?type=EMPLOYER" className="btn btn-secondary mt-auto">
                  Register as Employer
                </Link>
              </div>
            </div>
            <div className="col-md-4 mb-4 ftco-animate">
              <div className="dg-service-card">
                <span className="dg-badge dg-badge-success mb-3 align-self-start">3. For Career Service Clients</span>
                <h3>Upgrade Your CV, SOP or LinkedIn</h3>
                <ol className="pl-3 mb-4">
                  <li>Choose an individual service or discounted career package.</li>
                  <li>Upload your existing CV securely via our encrypted order form.</li>
                  <li>Complete payment transparently via Paystack, Flutterwave, or Bank Transfer.</li>
                  <li>Track progress and download your finished documents securely.</li>
                </ol>
                <Link href="/services" className="btn btn-primary mt-auto">
                  Order a Career Service
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 9: VERIFIED TESTIMONIALS ONLY (NEVER FABRICATES QUOTES) */}
      <section className="ftco-section testimony-section bg-light">
        <div className="container">
          <div className="row justify-content-center mb-4">
            <div className="col-md-8 text-center heading-section ftco-animate">
              <span className="subheading">Verified Client Feedback</span>
              <h2 className="mb-3">Trusted Voices</h2>
            </div>
          </div>
          {testimonials.length > 0 ? (
            <div className="row">
              {testimonials.slice(0, 3).map((t) => (
                <div key={t.id} className="col-md-4 mb-4 ftco-animate">
                  <div className="testimony-wrap py-4 h-100">
                    <div className="text">
                      <p className="mb-4">&ldquo;{t.content}&rdquo;</p>
                      <div className="d-flex align-items-center">
                        <div
                          className="user-img"
                          style={{ backgroundImage: `url(${t.avatarUrl || '/images/person_1.jpg'})` }}
                        />
                        <div className="pl-3">
                          <p className="name">{t.clientName}</p>
                          <span className="position">
                            {t.clientRole}
                            {t.company ? `, ${t.company}` : ''}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="row justify-content-center ftco-animate">
              <div className="col-md-8">
                <div className="bg-white p-4 p-md-5 text-center" style={{ borderRadius: '5px' }}>
                  <h3 className="h5 text-dark font-weight-bold mb-2">Verified Reviews Policy</h3>
                  <p className="mb-3">
                    Derech Global publishes only genuine, verified feedback from real career service clients and hiring
                    employers — never invented reviews. Verified client reviews added by the business owner appear here
                    automatically.
                  </p>
                  <WhatsAppButton
                    whatsappNumber={config.whatsappNumber}
                    message="Hello Derech Global. I would like to learn more about your services and share feedback."
                    buttonLocation="home_testimonials"
                    className="btn btn-whatsapp px-4 py-2"
                  >
                    Speak With Our Lagos Team on WhatsApp
                  </WhatsAppButton>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 8: CAREER RESOURCES & BLOG (EXACT SKILLHUNT 4-COL .blog-entry) */}
      <section className="ftco-section">
        <div className="container">
          <div className="row justify-content-center mb-5 pb-3">
            <div className="col-md-7 heading-section text-center ftco-animate">
              <span className="subheading">Career Resources</span>
              <h2>
                <span>Practical</span> Career &amp; Hiring Guides
              </h2>
            </div>
          </div>
          <div className="row d-flex">
            {posts.map((post) => (
              <div key={post.id} className="col-md-3 d-flex ftco-animate">
                <div className="blog-entry align-self-stretch w-100">
                  <Link
                    href={`/resources/${post.slug}`}
                    className="block-20"
                    style={{ backgroundImage: `url('${post.coverImage || '/images/image_1.jpg'}')` }}
                  />
                  <div className="text mt-3">
                    <div className="meta mb-2">
                      <div>
                        <span>{new Date(post.publishedAt).toLocaleDateString('en-NG')}</span>
                      </div>
                      <div>
                        <span>{post.category}</span>
                      </div>
                    </div>
                    <h3 className="heading">
                      <Link href={`/resources/${post.slug}`}>{post.title}</Link>
                    </h3>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 10: NEWSLETTER & FINAL WHATSAPP CONVERSION BANNER (EXACT SKILLHUNT PARALLAX) */}
      <section className="ftco-section-parallax">
        <div className="parallax-img d-flex align-items-center">
          <div className="container">
            <div className="row d-flex justify-content-center">
              <div className="col-md-8 text-center heading-section heading-section-white ftco-animate">
                <h2>Ready to Move Your Career or Hiring Forward?</h2>
                <p>
                  Subscribe for verified job opportunities or speak directly with Derech Global on WhatsApp (
                  {config.whatsappNumber}) for career documents, job enquiries, and managed recruitment.
                </p>
                <div className="row d-flex justify-content-center mt-4 mb-4">
                  <div className="col-md-10">
                    <NewsletterForm />
                  </div>
                </div>
                <div className="mt-3">
                  <WhatsAppButton
                    whatsappNumber={config.whatsappNumber}
                    message={config.waTemplateGeneral}
                    buttonLocation="home_final_cta"
                    className="btn btn-whatsapp px-4 py-3"
                  >
                    Chat Directly on WhatsApp ({config.whatsappNumber})
                  </WhatsAppButton>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
