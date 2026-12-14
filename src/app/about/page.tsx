import React from 'react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getSiteConfig } from '@/lib/settings';
import { WhatsAppButton } from '@/components/WhatsAppButton';

export const dynamic = 'force-dynamic';

export default async function AboutPage() {
  const [config, page, faqs] = await Promise.all([
    getSiteConfig(),
    prisma.cmsPage.findFirst({ where: { slug: 'about', deletedAt: null } }),
    prisma.faqItem.findMany({ where: { isPublished: true, deletedAt: null }, orderBy: { sortOrder: 'asc' } }),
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
                <span>About Us</span>
              </p>
              <h1 className="mb-3 bread">{page?.title || 'About Derech Global'}</h1>
            </div>
          </div>
        </div>
      </div>

      <section className="ftco-section bg-light">
        <div className="container">
          <div className="row">
            <div className="col-lg-8 mb-4 ftco-animate">
              <div className="bg-white p-4 p-md-5" style={{ borderRadius: '5px' }}>
                <div className="mb-4 text-center">
                  <img
                    src="/images/derech-logo.png"
                    alt={config.businessName}
                    style={{ maxWidth: '220px', height: 'auto' }}
                  />
                </div>
                <div dangerouslySetInnerHTML={{ __html: page?.contentHtml || '' }} />
              </div>

              {faqs.length > 0 && (
                <div className="bg-white p-4 p-md-5 mt-4" style={{ borderRadius: '5px' }}>
                  <h3 className="mb-4">Frequently Asked Questions</h3>
                  {faqs.map((faq) => (
                    <div key={faq.id} className="mb-3 pb-3 border-bottom">
                      <h4 className="h6 font-weight-bold text-dark mb-1">{faq.question}</h4>
                      <p className="mb-0">{faq.answer}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="col-lg-4 ftco-animate">
              <div className="bg-white p-4 mb-4" style={{ borderRadius: '5px' }}>
                <h3 className="h5 text-dark font-weight-bold mb-3">Operating Headquarters</h3>
                <p className="mb-2">
                  <strong>Location:</strong> {config.location}
                </p>
                <p className="mb-2">
                  <strong>Coverage:</strong> All 36 Nigerian States, FCT Abuja &amp; International
                </p>
                <p className="mb-3">
                  <strong>Official WhatsApp:</strong> {config.whatsappNumber}
                </p>
                <WhatsAppButton
                  whatsappNumber={config.whatsappNumber}
                  message={config.waTemplateGeneral}
                  buttonLocation="about_sidebar"
                  className="btn btn-whatsapp btn-block py-2"
                >
                  Chat on WhatsApp
                </WhatsAppButton>
              </div>
              <div className="bg-white p-4" style={{ borderRadius: '5px' }}>
                <h3 className="h5 text-dark font-weight-bold mb-3">Explore Our Platform</h3>
                <Link href="/services" className="btn btn-primary btn-block py-2 mb-2">
                  Career Development Services
                </Link>
                <Link href="/jobs" className="btn btn-secondary btn-block py-2 mb-2">
                  Browse Verified Jobs
                </Link>
                <Link href="/recruitment-solutions" className="btn btn-outline-primary btn-block py-2">
                  Managed Recruitment
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
