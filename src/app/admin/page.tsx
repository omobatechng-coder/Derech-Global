import React from 'react';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { AdminDashboardClient } from '@/components/AdminDashboardClient';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/auth/login');
  if (!user.isStaff) redirect(user.roleKey === 'EMPLOYER' ? '/employer' : '/candidate');

  const [
    settings,
    pages,
    deletedPages,
    services,
    deletedServices,
    orders,
    jobs,
    deletedJobs,
    employers,
    applications,
    statuses,
    recruitmentRequests,
    invoices,
    feeds,
    staffRoles,
    staffUsers,
    auditLogs,
    scamReports,
    deletionRequests,
    whatsappClicks,
    whatsappByLocation,
    candidatesCount,
  ] = await Promise.all([
    prisma.siteSetting.findMany({ orderBy: [{ group: 'asc' }, { key: 'asc' }] }),
    prisma.cmsPage.findMany({ where: { deletedAt: null }, orderBy: { sortOrder: 'asc' } }),
    prisma.cmsPage.findMany({ where: { deletedAt: { not: null } }, select: { id: true, title: true } }),
    prisma.careerService.findMany({ where: { deletedAt: null }, orderBy: { sortOrder: 'asc' } }),
    prisma.careerService.findMany({ where: { deletedAt: { not: null } }, select: { id: true, title: true } }),
    prisma.serviceOrder.findMany({
      where: { deletedAt: null },
      include: { service: { select: { title: true } } },
      orderBy: { createdAt: 'desc' },
      take: 50,
    }),
    prisma.job.findMany({ where: { deletedAt: null }, orderBy: { createdAt: 'desc' }, take: 60 }),
    prisma.job.findMany({ where: { deletedAt: { not: null } }, select: { id: true, title: true } }),
    prisma.employerProfile.findMany({
      where: { deletedAt: null },
      include: { user: { select: { email: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.application.findMany({
      where: { deletedAt: null },
      include: {
        job: { select: { title: true, employerDisplayName: true } },
        candidate: { include: { user: { select: { fullName: true, email: true } } } },
      },
      orderBy: { createdAt: 'desc' },
      take: 60,
    }),
    prisma.applicationStatusConfig.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
    prisma.managedRecruitmentRequest.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
      take: 50,
    }),
    prisma.invoice.findMany({ where: { deletedAt: null }, orderBy: { createdAt: 'desc' }, take: 60 }),
    prisma.approvedJobFeed.findMany({ orderBy: { name: 'asc' } }),
    prisma.role.findMany({ where: { isStaff: true }, orderBy: { name: 'asc' } }),
    prisma.user.findMany({
      where: { role: { isStaff: true }, deletedAt: null },
      include: { role: { select: { name: true } } },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 30 }),
    prisma.jobReport.findMany({
      include: { job: { select: { title: true } } },
      orderBy: { createdAt: 'desc' },
      take: 30,
    }),
    prisma.deletionRequest.findMany({ orderBy: { createdAt: 'desc' }, take: 30 }),
    prisma.whatsAppClickEvent.count(),
    prisma.whatsAppClickEvent.groupBy({ by: ['buttonLocation'], _count: true }),
    prisma.candidateProfile.count({ where: { deletedAt: null } }),
  ]);

  const paidRevenueNgn = invoices
    .filter((i) => i.status === 'PAID')
    .reduce((acc, i) => acc + i.amountNgn, 0);
  const unpaidRevenueNgn = invoices
    .filter((i) => i.status === 'UNPAID')
    .reduce((acc, i) => acc + i.amountNgn, 0);

  const deletedItems = [
    ...deletedPages.map((p) => ({ entityType: 'CmsPage', id: p.id, label: p.title })),
    ...deletedServices.map((s) => ({ entityType: 'CareerService', id: s.id, label: s.title })),
    ...deletedJobs.map((j) => ({ entityType: 'Job', id: j.id, label: j.title })),
  ];

  return (
    <>
      <div className="dg-portal-hero">
        <div className="container">
          <h1>Derech Global — Owner &amp; Staff Control Panel</h1>
          <p>
            Full operational control over CMS, Career Services, Jobs, Central ATS Screening, Employers, Finance,
            WhatsApp Settings &amp; Staff Permissions
          </p>
        </div>
      </div>

      <section className="ftco-section bg-light py-5">
        <div className="container-fluid px-md-5">
          <AdminDashboardClient
            data={{
              actor: {
                fullName: user.fullName,
                roleName: user.roleName,
                roleKey: user.roleKey,
                twoFactorEnabled: user.twoFactorEnabled,
              },
              kpis: {
                paidRevenueNgn,
                unpaidRevenueNgn,
                liveJobs: jobs.filter((j) => j.approvalStatus === 'APPROVED').length,
                pendingJobs: jobs.filter((j) => j.approvalStatus === 'PENDING_APPROVAL').length,
                verifiedEmployers: employers.filter((e) => e.verificationStatus === 'VERIFIED').length,
                candidates: candidatesCount,
                whatsappClicks,
              },
              whatsappByLocation,
              settings,
              pages,
              services,
              orders: orders.map((o) => ({
                id: o.id,
                orderNumber: o.orderNumber,
                serviceTitle: o.service.title,
                customerName: o.customerName,
                customerEmail: o.customerEmail,
                customerPhone: o.customerPhone,
                totalAmountNgn: o.totalAmountNgn,
                orderStatus: o.orderStatus,
                paymentStatus: o.paymentStatus,
                uploadedFileId: o.uploadedFileId,
                deliverableFileId: o.deliverableFileId,
              })),
              jobs: jobs.map((j) => ({
                id: j.id,
                title: j.title,
                employerDisplayName: j.employerDisplayName,
                locationDisplay: j.locationDisplay,
                sourceType: j.sourceType,
                approvalStatus: j.approvalStatus,
                isFeatured: j.isFeatured,
                applicationDeadline: j.applicationDeadline.toISOString(),
              })),
              employers: employers.map((e) => ({
                id: e.id,
                companyName: e.companyName,
                ownerEmail: e.user.email,
                cacNumber: e.cacNumber,
                state: e.state,
                country: e.country,
                verificationDocId: e.verificationDocId,
                verificationStatus: e.verificationStatus,
                isSuspended: e.isSuspended,
              })),
              applications: applications.map((a) => ({
                id: a.id,
                jobTitle: a.job.title,
                employerName: a.job.employerDisplayName,
                candidateName: a.candidate.user.fullName,
                candidateEmail: a.candidate.user.email,
                cvFileId: a.cvFileId || a.candidate.cvFileId,
                statusKey: a.statusKey,
                internalRating: a.internalRating,
                sharedWithEmployer: a.sharedWithEmployer,
              })),
              statuses,
              recruitmentRequests,
              invoices,
              feeds: feeds.map((f) => ({
                id: f.id,
                name: f.name,
                lastSyncAt: f.lastSyncAt ? f.lastSyncAt.toISOString() : null,
                lastCount: f.lastCount,
              })),
              staffRoles,
              staffUsers: staffUsers.map((u) => ({
                id: u.id,
                fullName: u.fullName,
                email: u.email,
                roleName: u.role.name,
              })),
              auditLogs: auditLogs.map((l) => ({
                id: l.id,
                actorEmail: l.actorEmail,
                action: l.action,
                summary: l.summary,
                createdAt: l.createdAt.toISOString(),
              })),
              scamReports: scamReports.map((r) => ({
                id: r.id,
                jobTitle: r.job.title,
                reason: r.reason,
                details: r.details,
                status: r.status,
              })),
              deletionRequests,
              deletedItems,
              trashCount: deletedItems.length + scamReports.filter((r) => r.status === 'OPEN').length + deletionRequests.filter((d) => d.status !== 'COMPLETED').length,
            }}
          />
        </div>
      </section>
    </>
  );
}
