import React from 'react';
import Link from 'next/link';
import { getSiteConfig } from '@/lib/settings';
import { WhatsAppButton } from '@/components/WhatsAppButton';

export const dynamic = 'force-dynamic';

export default async function RecruitmentSolutionsPage() {
  const config = await getSiteConfig();
  const offerings = [
    { icon: 'flaticon-team', title: 'Full-Cycle Managed Recruitment', desc: 'End-to-end role scoping, sourcing, screening, interviews, shortlist presentation, and offer support.' },
    { icon: 'flaticon-resume', title: 'Application Screening & Shortlisting', desc: 'Already collecting CVs? Send applicants through our structured scoring rubric and receive the top 3–5 matches.' },
    { icon: 'flaticon-mortarboard', title: 'School & Institutional Recruitment', desc: 'Dedicated hiring for private schools, colleges, and educational organisations across Lagos and Nigeria.' },
    { icon: 'flaticon-employees', title: 'Bulk & Graduate Trainee Hiring', desc: 'Structured high-volume screening for retail, logistics, customer operations, and corporate trainee cohorts.' },
    { icon: 'flaticon-visitor', title: 'Executive & Specialist Search', desc: 'Discreet headhunting for senior finance, operations, HR, commercial, and technology leadership.' },
    { icon: 'flaticon-worldwide', title: 'Remote & International Talent Sourcing', desc: 'Connecting international employers with vetted Nigerian professionals for remote or relocated positions.' },
  ];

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
                <span>Recruitment Solutions</span>
              </p>
              <h1 className="mb-3 bread">Managed Recruitment Solutions</h1>
            </div>
          </div>
        </div>
      </div>

      <section className="ftco-section bg-light">
        <div className="container">
          <div className="row justify-content-center mb-5">
            <div className="col-md-8 heading-section text-center ftco-animate">
              <span className="subheading">Dedicated Recruitment Partnership</span>
              <h2 className="mb-3">From Requirement Brief to Verified Hire</h2>
              <p>
                Submit your hiring brief online, receive a transparent custom quotation, approve in your Employer
                Portal, and track every vetted shortlist in real time.
              </p>
            </div>
          </div>

          <div className="row mb-5">
            {offerings.map((o) => (
              <div key={o.title} className="col-md-4 mb-4 ftco-animate">
                <div className="dg-service-card">
                  <span className={`dg-service-icon ${o.icon}`} />
                  <h3>{o.title}</h3>
                  <p className="flex-grow-1 mb-3">{o.desc}</p>
                  <Link href="/recruitment-solutions/request" className="btn btn-outline-primary btn-sm">
                    Request Quotation
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white p-5 text-center" style={{ borderRadius: '5px' }}>
            <h3 className="text-dark mb-3">Ready to Start a Recruitment Assignment?</h3>
            <div className="d-flex flex-wrap justify-content-center" style={{ gap: '12px' }}>
              <Link href="/recruitment-solutions/request" className="btn btn-primary px-5 py-3">
                Submit Recruitment Request
              </Link>
              <WhatsAppButton
                whatsappNumber={config.whatsappNumber}
                message={config.waTemplateRecruitment}
                buttonLocation="recruitment_solutions_cta"
                entityType="EMPLOYER"
                className="btn btn-whatsapp px-5 py-3"
              >
                Discuss on WhatsApp ({config.whatsappNumber})
              </WhatsAppButton>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
