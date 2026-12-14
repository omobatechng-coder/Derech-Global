import React from 'react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getSiteConfig, formatNgn } from '@/lib/settings';
import { WhatsAppButton } from '@/components/WhatsAppButton';

export const dynamic = 'force-dynamic';

export default async function EmployersPage() {
  const [config, tiers, plans] = await Promise.all([
    getSiteConfig(),
    prisma.jobPricingTier.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
    prisma.employerSubscriptionPlan.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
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
                <span>Employers</span>
              </p>
              <h1 className="mb-3 bread">Hire Verified Talent Across Nigeria &amp; Globally</h1>
            </div>
          </div>
        </div>
      </div>

      <section className="ftco-section bg-light">
        <div className="container">
          <div className="row justify-content-center mb-5">
            <div className="col-md-8 heading-section text-center ftco-animate">
              <span className="subheading">Employer Job Posting Packages</span>
              <h2 className="mb-3">Pay-Per-Vacancy Options</h2>
              <p>
                Every application submitted to your listing is screened centrally by Derech Global so you spend time
                only on qualified, verified shortlists.
              </p>
            </div>
          </div>

          <div className="row mb-5">
            {tiers.map((tier) => (
              <div key={tier.id} className="col-md-4 mb-4 ftco-animate">
                <div className="dg-service-card">
                  <div className="d-flex justify-content-between mb-2">
                    <span className={`dg-badge ${tier.isUrgent ? 'dg-badge-urgent' : tier.isFeatured ? 'dg-badge-featured' : 'dg-badge-verified'}`}>
                      {tier.durationDays} Days Active
                    </span>
                  </div>
                  <h3>{tier.name}</h3>
                  <div className="dg-service-price my-2">{formatNgn(tier.priceNgn)}</div>
                  <p className="flex-grow-1 mb-4">{tier.description}</p>
                  <Link href={`/employer/jobs/new?tier=${tier.slug}`} className="btn btn-primary btn-block py-2">
                    Post Vacancy With This Tier
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="row justify-content-center mb-5 pt-4">
            <div className="col-md-8 heading-section text-center ftco-animate">
              <span className="subheading">Recurring Hiring Teams</span>
              <h2 className="mb-3">Employer Subscription Packages</h2>
            </div>
          </div>

          <div className="row mb-5">
            {plans.map((plan) => {
              const benefits = Array.isArray(plan.benefits) ? (plan.benefits as string[]) : [];
              return (
                <div key={plan.id} className="col-md-4 mb-4 ftco-animate">
                  <div className="dg-service-card">
                    <span className="dg-badge dg-badge-verified align-self-start mb-2">{plan.billingCycle}</span>
                    <h3>{plan.name}</h3>
                    <div className="dg-service-price my-2">{formatNgn(plan.priceNgn)}</div>
                    <ul className="pl-3 flex-grow-1 mb-4">
                      {benefits.map((b, i) => (
                        <li key={i} className="mb-2">
                          {b}
                        </li>
                      ))}
                    </ul>
                    <WhatsAppButton
                      whatsappNumber={config.whatsappNumber}
                      message={`Hello Derech Global. I would like to activate the ${plan.name} employer subscription for my organisation.`}
                      buttonLocation="employers_subscription"
                      entityType="EMPLOYER"
                      entityId={plan.id}
                      className="btn btn-whatsapp btn-block py-2 mb-2"
                    >
                      Activate via WhatsApp
                    </WhatsAppButton>
                    <Link href="/auth/register?type=EMPLOYER" className="btn btn-outline-primary btn-block py-2">
                      Create Employer Account
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-white p-5 text-center" style={{ borderRadius: '5px' }}>
            <h3 className="text-dark mb-2">Need End-to-End Managed Recruitment?</h3>
            <p className="mb-4">
              Let Derech Global manage sourcing, screening, preliminary interviews, and shortlisting for your SME,
              school, NGO, or corporate team.
            </p>
            <div className="d-flex flex-wrap justify-content-center" style={{ gap: '12px' }}>
              <Link href="/recruitment-solutions/request" className="btn btn-primary px-4 py-3">
                Submit Managed Recruitment Request
              </Link>
              <WhatsAppButton
                whatsappNumber={config.whatsappNumber}
                message={config.waTemplateRecruitment}
                buttonLocation="employers_bottom_cta"
                entityType="EMPLOYER"
                className="btn btn-whatsapp px-4 py-3"
              >
                Speak With Recruitment Desk on WhatsApp
              </WhatsAppButton>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
