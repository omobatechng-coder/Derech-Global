import React from 'react';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { EmployerDashboardClient } from '@/components/EmployerDashboardClient';

export const dynamic = 'force-dynamic';

export default async function EmployerPortalPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/auth/login');
  if (user.isStaff) redirect('/admin');
  if (!user.employerProfileId) redirect('/candidate');

  const [employer, jobs, sharedApplications, recruitmentRequests, invoices] = await Promise.all([
    prisma.employerProfile.findUniqueOrThrow({ where: { id: user.employerProfileId } }),
    prisma.job.findMany({
      where: { employerId: user.employerProfileId, deletedAt: null },
      include: { _count: { select: { applications: { where: { sharedWithEmployer: true } } } } },
      orderBy: { createdAt: 'desc' },
    }),
    // STRICT CENTRAL SCREENING RULE: Only load applications explicitly sharedWithEmployer = true
    prisma.application.findMany({
      where: {
        sharedWithEmployer: true,
        consentConfirmed: true,
        deletedAt: null,
        job: { employerId: user.employerProfileId },
      },
      include: {
        job: { select: { title: true } },
        candidate: { include: { user: { select: { fullName: true, email: true } } } },
      },
      orderBy: { sharedAt: 'desc' },
    }),
    prisma.managedRecruitmentRequest.findMany({
      where: { employerId: user.employerProfileId, deletedAt: null },
      include: { quotations: { orderBy: { createdAt: 'desc' } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.invoice.findMany({
      where: { employerId: user.employerProfileId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  return (
    <>
      <div className="dg-portal-hero">
        <div className="container">
          <h1>Employer Portal — {employer.companyName}</h1>
          <p>Post verified vacancies, review Derech Global pre-screened shortlists, and manage recruitment</p>
        </div>
      </div>

      <section className="ftco-section bg-light py-5">
        <div className="container">
          <EmployerDashboardClient
            initial={{
              employer: {
                id: employer.id,
                companyName: employer.companyName,
                industry: employer.industry,
                companySize: employer.companySize,
                website: employer.website,
                country: employer.country,
                state: employer.state,
                city: employer.city,
                description: employer.description,
                cacNumber: employer.cacNumber,
                verificationDocId: employer.verificationDocId,
                verificationStatus: employer.verificationStatus,
              },
              jobs: jobs.map((j) => ({
                id: j.id,
                slug: j.slug,
                title: j.title,
                approvalStatus: j.approvalStatus,
                applicationDeadline: j.applicationDeadline.toISOString(),
                sharedCount: j._count.applications,
              })),
              shortlists: sharedApplications.map((a) => ({
                id: a.id,
                jobTitle: a.job.title,
                candidateName: a.candidate.user.fullName,
                candidateEmail: a.candidate.user.email,
                candidateHeadline: a.candidate.headline,
                candidateLocation: [a.candidate.city, a.candidate.state, a.candidate.country].filter(Boolean).join(', '),
                cvFileId: a.cvFileId || a.candidate.cvFileId,
                employerStage: a.employerStage,
                internalRating: a.internalRating,
              })),
              recruitmentRequests: recruitmentRequests.map((r) => ({
                id: r.id,
                requestNumber: r.requestNumber,
                roleTitle: r.roleTitle,
                status: r.status,
                quotations: r.quotations.map((q) => ({
                  id: q.id,
                  quoteNumber: q.quoteNumber,
                  totalNgn: q.totalNgn,
                  terms: q.terms,
                  status: q.status,
                })),
              })),
              invoices: invoices.map((i) => ({
                id: i.id,
                invoiceNumber: i.invoiceNumber,
                description: i.description,
                amountNgn: i.amountNgn,
                status: i.status,
                createdAt: i.createdAt.toISOString(),
              })),
            }}
          />
        </div>
      </section>
    </>
  );
}
