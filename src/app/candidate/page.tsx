import React from 'react';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { CandidateDashboardClient } from '@/components/CandidateDashboardClient';

export const dynamic = 'force-dynamic';

export default async function CandidatePortalPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/auth/login');
  if (user.isStaff) redirect('/admin');
  if (user.roleKey === 'EMPLOYER') redirect('/employer');
  if (!user.candidateProfileId) redirect('/auth/login');

  const [profile, applications, savedJobs, orders, alerts, notifications] = await Promise.all([
    prisma.candidateProfile.findUniqueOrThrow({ where: { id: user.candidateProfileId } }),
    prisma.application.findMany({
      where: { candidateId: user.candidateProfileId, deletedAt: null },
      include: { job: { select: { slug: true, title: true, employerDisplayName: true, locationDisplay: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.savedJob.findMany({
      where: { userId: user.id },
      include: { job: { select: { id: true, slug: true, title: true, employerDisplayName: true, locationDisplay: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.serviceOrder.findMany({
      where: { OR: [{ userId: user.id }, { customerEmail: user.email }], deletedAt: null },
      include: { service: { select: { title: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.jobAlert.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' } }),
    prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, take: 15 }),
  ]);

  return (
    <>
      <div className="dg-portal-hero">
        <div className="container">
          <h1>Candidate Dashboard</h1>
          <p>Welcome back, {user.fullName} &bull; Manage your CV vault, applications, and career service orders</p>
        </div>
      </div>

      <section className="ftco-section bg-light py-5">
        <div className="container">
          <CandidateDashboardClient
            initial={{
              user: { fullName: user.fullName, email: user.email, phone: user.phone },
              profile: {
                id: profile.id,
                headline: profile.headline,
                bio: profile.bio,
                country: profile.country,
                state: profile.state,
                city: profile.city,
                highestQualification: profile.highestQualification,
                yearsExperience: profile.yearsExperience,
                skills: Array.isArray(profile.skills) ? (profile.skills as string[]) : [],
                preferredLocations: Array.isArray(profile.preferredLocations) ? (profile.preferredLocations as string[]) : [],
                preferredTypes: Array.isArray(profile.preferredTypes) ? (profile.preferredTypes as string[]) : [],
                professionalLinks: (profile.professionalLinks as { linkedin?: string; portfolio?: string }) || {},
                cvFileId: profile.cvFileId,
                profileCompletionPct: profile.profileCompletionPct,
                shareConsentGiven: profile.shareConsentGiven,
              },
              applications: applications.map((a) => ({
                id: a.id,
                statusKey: a.statusKey,
                createdAt: a.createdAt.toISOString(),
                job: a.job,
              })),
              savedJobs,
              orders: orders.map((o) => ({
                id: o.id,
                orderNumber: o.orderNumber,
                serviceTitle: o.service.title,
                totalAmountNgn: o.totalAmountNgn,
                paymentStatus: o.paymentStatus,
                orderStatus: o.orderStatus,
                deliverableFileId: o.deliverableFileId,
                createdAt: o.createdAt.toISOString(),
              })),
              alerts,
              notifications: notifications.map((n) => ({
                id: n.id,
                title: n.title,
                message: n.message,
                createdAt: n.createdAt.toISOString(),
              })),
            }}
          />
        </div>
      </section>
    </>
  );
}
