import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getSiteConfig, formatNgn } from '@/lib/settings';
import { WhatsAppButton } from '@/components/WhatsAppButton';

export const dynamic = 'force-dynamic';

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [config, service] = await Promise.all([
    getSiteConfig(),
    prisma.careerService.findFirst({ where: { slug, isActive: true, deletedAt: null } }),
  ]);

  if (!service) notFound();

  const benefits = Array.isArray(service.benefits) ? (service.benefits as string[]) : [];
  const requirements = Array.isArray(service.requirements) ? (service.requirements as string[]) : [];
  const faqs = Array.isArray(service.faqs) ? (service.faqs as Array<{ q: string; a: string }>) : [];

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
                <span className="mr-3">
                  <Link href="/services">
                    Career Services <i className="ion-ios-arrow-forward" />
                  </Link>
                </span>
                <span>{service.title}</span>
              </p>
              <h1 className="mb-3 bread">{service.title}</h1>
            </div>
          </div>
        </div>
      </div>

      <section className="ftco-section bg-light">
        <div className="container">
          <div className="row">
            <div className="col-lg-8 mb-4">
              <div className="bg-white p-4 p-md-5 mb-4" style={{ borderRadius: '5px' }}>
                <span className="dg-badge dg-badge-verified mb-3">{service.category}</span>
                <h2 className="text-dark mb-3">Service Overview</h2>
                <p className="lead text-dark">{service.shortDescription}</p>
                <p>{service.description}</p>

                <h3 className="h5 text-dark font-weight-bold mt-4 mb-3">Who This Service Is For</h3>
                <p>{service.targetAudience}</p>

                {benefits.length > 0 && (
                  <>
                    <h3 className="h5 text-dark font-weight-bold mt-4 mb-3">What You Receive (Benefits)</h3>
                    <ul className="pl-3">
                      {benefits.map((b, i) => (
                        <li key={i} className="mb-2">
                          {b}
                        </li>
                      ))}
                    </ul>
                  </>
                )}

                {requirements.length > 0 && (
                  <>
                    <h3 className="h5 text-dark font-weight-bold mt-4 mb-3">What We Need From You</h3>
                    <ul className="pl-3">
                      {requirements.map((r, i) => (
                        <li key={i} className="mb-2">
                          {r}
                        </li>
                      ))}
                    </ul>
                  </>
                )}

                {faqs.length > 0 && (
                  <div className="mt-5 pt-4 border-top">
                    <h3 className="h5 text-dark font-weight-bold mb-3">Frequently Asked Questions</h3>
                    {faqs.map((f, i) => (
                      <div key={i} className="mb-3">
                        <strong className="text-dark d-block">{f.q}</strong>
                        <p className="mb-0">{f.a}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="col-lg-4">
              <div className="bg-white p-4 mb-4" style={{ borderRadius: '5px' }}>
                <div className="small text-uppercase text-muted font-weight-bold">Transparent One-Time Fee</div>
                <div className="dg-service-price my-2" style={{ fontSize: '34px' }}>
                  {formatNgn(service.priceNgn)}
                </div>
                {service.priceUsd && <p className="text-muted mb-3">International Card Equiv.: ${service.priceUsd} USD</p>}
                <p className="mb-4">
                  <strong>Standard Turnaround:</strong> {service.deliveryDays} working day(s)
                </p>

                <Link href={`/services/${service.slug}/order`} className="btn btn-primary btn-block py-3 mb-3">
                  Proceed to Secure Order Form
                </Link>
                <WhatsAppButton
                  whatsappNumber={config.whatsappNumber}
                  message={config.waTemplateService.replace('[SERVICE_TITLE]', service.title)}
                  buttonLocation="service_detail"
                  entityType="SERVICE"
                  entityId={service.id}
                  className="btn btn-whatsapp btn-block py-3"
                >
                  Ask About This Service on WhatsApp
                </WhatsAppButton>

                <div className="alert alert-light border mt-4 mb-0 small">
                  <strong>Secure Document Handling:</strong> Existing CVs and supporting files are uploaded privately on
                  the order page — never over public WhatsApp.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
