import React from 'react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getSiteConfig, formatNgn } from '@/lib/settings';
import { EMPLOYMENT_TYPE_LABELS, expirePastDueJobs } from '@/lib/jobs';
import { WhatsAppButton } from '@/components/WhatsAppButton';

export const dynamic = 'force-dynamic';

export default async function FindJobsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  await expirePastDueJobs();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page || 1));
  const limit = 12;

  const where: Record<string, unknown> = {
    approvalStatus: 'APPROVED',
    deletedAt: null,
    expiresAt: { gte: new Date() },
  };
  if (sp.q) {
    where.OR = [
      { title: { contains: sp.q, mode: 'insensitive' } },
      { description: { contains: sp.q, mode: 'insensitive' } },
      { employerDisplayName: { contains: sp.q, mode: 'insensitive' } },
    ];
  }
  if (sp.employer) where.employerDisplayName = { contains: sp.employer, mode: 'insensitive' };
  if (sp.category) where.category = { slug: sp.category };
  if (sp.industry) where.industry = { contains: sp.industry, mode: 'insensitive' };
  if (sp.country) where.country = { contains: sp.country, mode: 'insensitive' };
  if (sp.state) where.state = { contains: sp.state, mode: 'insensitive' };
  if (sp.city) where.city = { contains: sp.city, mode: 'insensitive' };
  if (sp.location) where.locationDisplay = { contains: sp.location, mode: 'insensitive' };
  if (sp.employmentType) where.employmentType = sp.employmentType;
  if (sp.workMode) where.workMode = sp.workMode;
  if (sp.careerLevel) where.careerLevel = sp.careerLevel;
  if (sp.qualification) where.qualification = { contains: sp.qualification, mode: 'insensitive' };
  if (sp.minSalary && !Number.isNaN(Number(sp.minSalary))) where.salaryMax = { gte: Number(sp.minSalary) };
  if (sp.maxExp && !Number.isNaN(Number(sp.maxExp))) where.experienceMinYears = { lte: Number(sp.maxExp) };
  if (sp.publishedDays && !Number.isNaN(Number(sp.publishedDays))) {
    where.publishedAt = { gte: new Date(Date.now() - Number(sp.publishedDays) * 86400000) };
  }

  const [config, categories, total, jobs] = await Promise.all([
    getSiteConfig(),
    prisma.jobCategory.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
    prisma.job.count({ where }),
    prisma.job.findMany({
      where,
      include: { employer: { select: { verificationStatus: true } }, category: true },
      orderBy: [{ isUrgent: 'desc' }, { isFeatured: 'desc' }, { publishedAt: 'desc' }],
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <>
      <div
        className="hero-wrap hero-wrap-2"
        style={{ backgroundImage: "url('/images/bg_1.jpg')" }}
        data-stellar-background-ratio="0.5"
      >
        <div className="overlay" />
        <div className="container">
          <div className="row no-gutters slider-text align-items-end justify-content-start">
            <div className="col-md-12 ftco-animate text-center mb-5">
              <p className="breadcrumbs mb-0">
                <span className="mr-3">
                  <Link href="/">
                    Home <i className="ion-ios-arrow-forward" />
                  </Link>
                </span>
                <span>Find Jobs</span>
              </p>
              <h1 className="mb-3 bread">Browse Verified Jobs</h1>
            </div>
          </div>
        </div>
      </div>

      {/* EXACT SKILLHUNT browsejobs.html 9+3 LAYOUT */}
      <section className="ftco-section bg-light">
        <div className="container">
          <div className="row">
            <div className="col-lg-9 pr-lg-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <p className="mb-0 text-dark">
                  Showing <strong>{jobs.length}</strong> of <strong>{total}</strong> verified active vacanc
                  {total === 1 ? 'y' : 'ies'} (100% free to apply)
                </p>
                {Object.keys(sp).length > 0 && (
                  <Link href="/jobs" className="btn btn-sm btn-outline-secondary">
                    Reset Filters
                  </Link>
                )}
              </div>

              <div className="row">
                {jobs.length === 0 ? (
                  <div className="col-md-12">
                    <div className="job-post-item p-5 text-center">
                      <h3 className="text-dark mb-2">No Matching Verified Vacancies Found</h3>
                      <p className="mb-4">
                        Try clearing one or more filters, create a free Candidate account for Job Alerts, or enquire
                        with our Lagos recruitment desk on WhatsApp.
                      </p>
                      <div className="d-flex flex-wrap justify-content-center" style={{ gap: '10px' }}>
                        <Link href="/jobs" className="btn btn-primary px-4 py-2">
                          View All Jobs
                        </Link>
                        <Link href="/auth/register?type=CANDIDATE" className="btn btn-secondary px-4 py-2">
                          Create Free Job Alert
                        </Link>
                        <WhatsAppButton
                          whatsappNumber={config.whatsappNumber}
                          message={config.waTemplateGeneral}
                          buttonLocation="jobs_empty_state"
                          className="btn btn-whatsapp px-4 py-2"
                        >
                          Ask on WhatsApp
                        </WhatsAppButton>
                      </div>
                    </div>
                  </div>
                ) : (
                  jobs.map((job) => (
                    <div key={job.id} className="col-md-12 ftco-animate">
                      <div className="job-post-item p-4 d-block d-lg-flex align-items-center">
                        <div className="one-third mb-4 mb-md-0">
                          <div className="job-post-item-header align-items-center">
                            <span className="subadge mr-2">
                              {EMPLOYMENT_TYPE_LABELS[job.employmentType] || job.employmentType}
                            </span>
                            <span className="dg-badge dg-badge-muted mr-2">{job.workMode}</span>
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
                            {job.salaryDisclosed && (job.salaryMin || job.salaryMax) && (
                              <div className="mr-3">
                                <span className="text-primary font-weight-bold">
                                  {job.salaryCurrency === 'NGN'
                                    ? `${formatNgn(job.salaryMin || 0)} – ${formatNgn(job.salaryMax || job.salaryMin || 0)}`
                                    : `${job.salaryCurrency} ${job.salaryMin || ''}–${job.salaryMax || ''}`}
                                </span>
                              </div>
                            )}
                            <div>
                              <span className="icon-calendar" />{' '}
                              <span>Deadline: {new Date(job.applicationDeadline).toLocaleDateString('en-NG')}</span>
                            </div>
                          </div>
                        </div>

                        <div className="one-forth ml-auto d-flex align-items-center mt-4 mt-md-0">
                          <div>
                            <Link
                              href={`/jobs/${job.slug}`}
                              className="icon text-center d-flex justify-content-center align-items-center mr-2"
                              title="Bookmark Vacancy"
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

              {totalPages > 1 && (
                <div className="row mt-5">
                  <div className="col text-center">
                    <div className="block-27">
                      <ul>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
                          const params = new URLSearchParams();
                          Object.entries(sp).forEach(([k, v]) => {
                            if (v && k !== 'page') params.set(k, v);
                          });
                          params.set('page', String(p));
                          return (
                            <li key={p} className={p === page ? 'active' : ''}>
                              {p === page ? <span>{p}</span> : <Link href={`/jobs?${params.toString()}`}>{p}</Link>}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 15-DIMENSION SKILLHUNT FILTER SIDEBAR */}
            <div className="col-lg-3 sidebar">
              <form method="GET" action="/jobs">
                <div className="sidebar-box bg-white p-4 ftco-animate">
                  <h3 className="heading-sidebar">Search &amp; Filters</h3>

                  <div className="form-group mb-2">
                    <label className="small font-weight-bold text-dark mb-1">Job Title / Keyword</label>
                    <input name="q" defaultValue={sp.q || ''} className="form-control dg-compact-control" placeholder="e.g. Accountant" />
                  </div>
                  <div className="form-group mb-2">
                    <label className="small font-weight-bold text-dark mb-1">Employer</label>
                    <input name="employer" defaultValue={sp.employer || ''} className="form-control dg-compact-control" placeholder="Company name" />
                  </div>
                  <div className="form-group mb-2">
                    <label className="small font-weight-bold text-dark mb-1">Category</label>
                    <select name="category" defaultValue={sp.category || ''} className="form-control dg-compact-control">
                      <option value="">All Categories</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.slug}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group mb-2">
                    <label className="small font-weight-bold text-dark mb-1">Industry</label>
                    <input name="industry" defaultValue={sp.industry || ''} className="form-control dg-compact-control" placeholder="e.g. Finance, EdTech" />
                  </div>
                  <div className="form-group mb-2">
                    <label className="small font-weight-bold text-dark mb-1">Country</label>
                    <input name="country" defaultValue={sp.country || ''} className="form-control dg-compact-control" placeholder="Nigeria, UK, Remote..." />
                  </div>
                  <div className="form-group mb-2">
                    <label className="small font-weight-bold text-dark mb-1">State / Region</label>
                    <input name="state" defaultValue={sp.state || ''} className="form-control dg-compact-control" placeholder="Lagos, Abuja, Rivers..." />
                  </div>
                  <div className="form-group mb-2">
                    <label className="small font-weight-bold text-dark mb-1">City</label>
                    <input name="city" defaultValue={sp.city || ''} className="form-control dg-compact-control" placeholder="Ikeja, Lekki, VI..." />
                  </div>
                  <div className="form-group mb-2">
                    <label className="small font-weight-bold text-dark mb-1">Employment Type</label>
                    <select name="employmentType" defaultValue={sp.employmentType || ''} className="form-control dg-compact-control">
                      <option value="">Any Type</option>
                      {Object.entries(EMPLOYMENT_TYPE_LABELS).map(([k, label]) => (
                        <option key={k} value={k}>{label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group mb-2">
                    <label className="small font-weight-bold text-dark mb-1">Work Mode</label>
                    <select name="workMode" defaultValue={sp.workMode || ''} className="form-control dg-compact-control">
                      <option value="">Onsite / Hybrid / Remote</option>
                      <option value="ONSITE">Onsite</option>
                      <option value="HYBRID">Hybrid</option>
                      <option value="REMOTE">Remote</option>
                    </select>
                  </div>
                  <div className="form-group mb-2">
                    <label className="small font-weight-bold text-dark mb-1">Career Level</label>
                    <select name="careerLevel" defaultValue={sp.careerLevel || ''} className="form-control dg-compact-control">
                      <option value="">Any Level</option>
                      <option>Graduate/NYSC</option>
                      <option>Entry-Level</option>
                      <option>Mid-Level</option>
                      <option>Senior</option>
                      <option>Executive</option>
                    </select>
                  </div>
                  <div className="form-group mb-2">
                    <label className="small font-weight-bold text-dark mb-1">Qualification</label>
                    <input name="qualification" defaultValue={sp.qualification || ''} className="form-control dg-compact-control" placeholder="BSc, HND, MSc..." />
                  </div>
                  <div className="form-group mb-2">
                    <label className="small font-weight-bold text-dark mb-1">Min Salary (NGN)</label>
                    <input type="number" name="minSalary" defaultValue={sp.minSalary || ''} className="form-control dg-compact-control" placeholder="e.g. 250000" />
                  </div>
                  <div className="form-group mb-2">
                    <label className="small font-weight-bold text-dark mb-1">Max Years Experience</label>
                    <input type="number" name="maxExp" defaultValue={sp.maxExp || ''} className="form-control dg-compact-control" placeholder="e.g. 5" />
                  </div>
                  <div className="form-group mb-3">
                    <label className="small font-weight-bold text-dark mb-1">Date Published</label>
                    <select name="publishedDays" defaultValue={sp.publishedDays || ''} className="form-control dg-compact-control">
                      <option value="">Any Time</option>
                      <option value="1">Last 24 Hours</option>
                      <option value="7">Last 7 Days</option>
                      <option value="30">Last 30 Days</option>
                    </select>
                  </div>

                  <button type="submit" className="btn btn-primary btn-block py-2">
                    Apply Filters
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
