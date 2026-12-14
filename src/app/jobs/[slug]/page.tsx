import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getSiteConfig, formatNgn } from '@/lib/settings';
import { getCurrentUser } from '@/lib/auth';
import { buildJobPostingJsonLd, EMPLOYMENT_TYPE_LABELS } from '@/lib/jobs';
import { JobApplyBox } from '@/components/JobApplyBox';

export const dynamic = 'force-dynamic';

export default async function SingleJobPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [config, user, job] = await Promise.all([
    getSiteConfig(),
    getCurrentUser(),
    prisma.job.findFirst({
      where: { slug, deletedAt: null, approvalStatus: { in: ['APPROVED', 'EXPIRED', 'CLOSED'] } },
      include: { employer: true, category: true },
    }),
  ]);

  if (!job) notFound();

  // Increment views non-blocking
  await prisma.job.update({ where: { id: job.id }, data: { viewsCount: { increment: 1 } } }).catch(() => {});

  const [existingApp, savedRecord, candidate] = user?.candidateProfileId
    ? await Promise.all([
        prisma.application.findUnique({
          where: { jobId_candidateId: { jobId: job.id, candidateId: user.candidateProfileId } },
        }),
        prisma.savedJob.findUnique({ where: { userId_jobId: { userId: user.id, jobId: job.id } } }),
        prisma.candidateProfile.findUnique({ where: { id: user.candidateProfileId } }),
      ])
    : [null, null, null];

  const jsonLd = buildJobPostingJsonLd(job, config.domain);
  const isClosed = job.approvalStatus !== 'APPROVED' || job.applicationDeadline < new Date();

  return (
    <>
      {jsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      )}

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
                <span className="mr-3">
                  <Link href="/jobs">
                    Find Jobs <i className="ion-ios-arrow-forward" />
                  </Link>
                </span>
                <span>{job.title}</span>
              </p>
              <h1 className="mb-3 bread" style={{ fontSize: '38px' }}>
                {job.title}
              </h1>
            </div>
          </div>
        </div>
      </div>

      <section className="ftco-section bg-light">
        <div className="container">
          <div className="row">
            <div className="col-lg-8 mb-4">
              <div className="bg-white p-4 p-md-5" style={{ borderRadius: '5px' }}>
                {isClosed && (
                  <div className="alert alert-warning mb-4">
                    This vacancy is closed or past its application deadline.
                  </div>
                )}

                <div className="d-flex flex-wrap align-items-center mb-3" style={{ gap: '8px' }}>
                  <span className="dg-badge dg-badge-verified">
                    {EMPLOYMENT_TYPE_LABELS[job.employmentType] || job.employmentType}
                  </span>
                  <span className="dg-badge dg-badge-muted">{job.workMode}</span>
                  <span className="dg-badge dg-badge-muted">{job.careerLevel}</span>
                  {job.employer?.verificationStatus === 'VERIFIED' && (
                    <span className="dg-badge dg-badge-success">Verified Employer</span>
                  )}
                </div>

                <h2 className="text-dark mb-2">{job.title}</h2>
                <p className="text-muted mb-4">
                  <strong>{job.employerDisplayName}</strong> &bull; {job.locationDisplay} &bull; Industry: {job.industry}
                </p>

                <div className="row bg-light p-3 rounded mb-4">
                  <div className="col-sm-6 mb-2">
                    <small className="text-muted d-block">Application Deadline</small>
                    <strong className="text-dark">
                      {new Date(job.applicationDeadline).toLocaleDateString('en-NG')}
                    </strong>
                  </div>
                  <div className="col-sm-6 mb-2">
                    <small className="text-muted d-block">Compensation</small>
                    <strong className="text-dark">
                      {job.salaryDisclosed && (job.salaryMin || job.salaryMax)
                        ? job.salaryCurrency === 'NGN'
                          ? `${formatNgn(job.salaryMin || 0)} – ${formatNgn(job.salaryMax || job.salaryMin || 0)}`
                          : `${job.salaryCurrency} ${job.salaryMin || ''}–${job.salaryMax || ''}`
                        : 'Competitive (Discussed at Shortlist)'}
                    </strong>
                  </div>
                  <div className="col-sm-6">
                    <small className="text-muted d-block">Min. Experience</small>
                    <strong className="text-dark">{job.experienceMinYears} year(s)</strong>
                  </div>
                  <div className="col-sm-6">
                    <small className="text-muted d-block">Qualification</small>
                    <strong className="text-dark">{job.qualification || 'Specified in requirements'}</strong>
                  </div>
                </div>

                <h3 className="h5 text-dark font-weight-bold mb-2">Job Description</h3>
                <div className="mb-4" style={{ whiteSpace: 'pre-line' }}>
                  {job.description}
                </div>

                {job.responsibilities && (
                  <>
                    <h3 className="h5 text-dark font-weight-bold mb-2">Key Responsibilities</h3>
                    <div className="mb-4" style={{ whiteSpace: 'pre-line' }}>
                      {job.responsibilities}
                    </div>
                  </>
                )}

                <h3 className="h5 text-dark font-weight-bold mb-2">Requirements &amp; Qualifications</h3>
                <div className="mb-4" style={{ whiteSpace: 'pre-line' }}>
                  {job.requirements}
                </div>

                {job.sourceName && (
                  <p className="small text-muted border-top pt-3 mb-0">
                    Verified Source: {job.sourceName}
                    {job.sourceUrl ? (
                      <>
                        {' '}
                        (
                        <a href={job.sourceUrl} target="_blank" rel="noopener noreferrer">
                          Official Reference
                        </a>
                        )
                      </>
                    ) : null}
                  </p>
                )}
              </div>
            </div>

            <div className="col-lg-4">
              {!isClosed && (
                <JobApplyBox
                  job={{
                    id: job.id,
                    title: job.title,
                    applicationMethod: job.applicationMethod,
                    externalApplyUrl: job.externalApplyUrl,
                  }}
                  whatsappNumber={config.whatsappNumber}
                  waJobTemplate={config.waTemplateJob}
                  isCandidate={Boolean(user?.candidateProfileId)}
                  hasAppliedInitial={Boolean(existingApp)}
                  isSavedInitial={Boolean(savedRecord)}
                  existingCvId={candidate?.cvFileId ?? null}
                />
              )}

              <div className="bg-white p-4" style={{ borderRadius: '5px' }}>
                <h3 className="h6 text-dark font-weight-bold mb-2">Need a Stronger CV for This Role?</h3>
                <p className="small mb-3">
                  Stand out before our screening desk with an ATS-ready Nigerian or International CV written by Derech
                  Global.
                </p>
                <Link href="/services" className="btn btn-secondary btn-block btn-sm py-2">
                  Explore CV Writing Services
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
