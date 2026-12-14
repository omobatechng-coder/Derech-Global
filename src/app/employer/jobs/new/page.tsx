import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { getSiteConfig } from '@/lib/settings';
import { PostJobForm } from '@/components/PostJobForm';
import { WhatsAppButton } from '@/components/WhatsAppButton';

export const dynamic = 'force-dynamic';

export default async function PostJobPage({
  searchParams,
}: {
  searchParams: Promise<{ tier?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user || (!user.employerProfileId && !user.isStaff)) {
    redirect('/auth/register?type=EMPLOYER');
  }
  const sp = await searchParams;
  const [config, categories, tiers] = await Promise.all([
    getSiteConfig(),
    prisma.jobCategory.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
    prisma.jobPricingTier.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
  ]);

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
                <span>Post a Vacancy</span>
              </p>
              <h1 className="mb-3 bread">Post A Verified Job</h1>
            </div>
          </div>
        </div>
      </div>

      {/* EXACT SKILLHUNT new-post.html 8+4 LAYOUT */}
      <section className="ftco-section bg-light">
        <div className="container">
          <div className="row">
            <div className="col-md-12 col-lg-8 mb-5">
              <PostJobForm
                categories={categories}
                tiers={tiers}
                isStaff={user.isStaff}
                defaultTier={sp.tier || ''}
              />
            </div>

            <div className="col-lg-4">
              <div className="p-4 mb-3 bg-white" style={{ borderRadius: '5px' }}>
                <h3 className="h5 text-black mb-3">Derech Global Employer Desk</h3>
                <p className="mb-0 font-weight-bold">Location</p>
                <p className="mb-3">{config.location}</p>
                <p className="mb-0 font-weight-bold">Official WhatsApp</p>
                <p className="mb-3">{config.whatsappNumber}</p>
                <WhatsAppButton
                  whatsappNumber={config.whatsappNumber}
                  message={config.waTemplateRecruitment}
                  buttonLocation="post_job_sidebar"
                  entityType="EMPLOYER"
                  className="btn btn-whatsapp btn-block py-2"
                >
                  Need Posting Help? WhatsApp Us
                </WhatsAppButton>
              </div>
              <div className="p-4 mb-3 bg-white" style={{ borderRadius: '5px' }}>
                <h3 className="h5 text-black mb-2">Verification &amp; Screening Policy</h3>
                <p className="small mb-0">
                  Employer vacancies enter our moderation queue for rapid verification before going live. All incoming
                  applications are screened centrally by Derech Global so you only interview qualified candidates.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
