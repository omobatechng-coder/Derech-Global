import React from 'react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getSiteConfig, formatNgn } from '@/lib/settings';
import { WhatsAppButton } from '@/components/WhatsAppButton';

export const dynamic = 'force-dynamic';

export default async function ServicesCatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; ordered?: string }>;
}) {
  const sp = await searchParams;
  const [config, allServices] = await Promise.all([
    getSiteConfig(),
    prisma.careerService.findMany({
      where: {
        isActive: true,
        deletedAt: null,
        ...(sp.category ? { category: sp.category } : {}),
        ...(sp.q
          ? {
              OR: [
                { title: { contains: sp.q, mode: 'insensitive' } },
                { shortDescription: { contains: sp.q, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: [{ isPackage: 'asc' }, { sortOrder: 'asc' }],
    }),
  ]);

  const categories = ['CV Writing', 'Academic & Scholarships', 'Application Documents', 'Personal Branding', 'Bundles', 'Coaching & Advisory'];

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
                <span>Career Services</span>
              </p>
              <h1 className="mb-3 bread">Career Development Services</h1>
            </div>
          </div>
        </div>
      </div>

      <section className="ftco-section bg-light">
        <div className="container">
          {sp.ordered && (
            <div className="alert alert-success mb-4">
              <strong>Order {sp.ordered} Received!</strong> Check your Candidate Dashboard for order progress, invoice
              status, and secure document delivery.
            </div>
          )}

          <div className="d-flex flex-wrap align-items-center justify-content-between mb-4" style={{ gap: '10px' }}>
            <div className="d-flex flex-wrap" style={{ gap: '8px' }}>
              <Link href="/services" className={`btn btn-sm ${!sp.category ? 'btn-primary' : 'btn-outline-primary'}`}>
                All Services
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat}
                  href={`/services?category=${encodeURIComponent(cat)}`}
                  className={`btn btn-sm ${sp.category === cat ? 'btn-primary' : 'btn-outline-primary'}`}
                >
                  {cat}
                </Link>
              ))}
            </div>
            <WhatsAppButton
              whatsappNumber={config.whatsappNumber}
              message="Hello Derech Global. I need advice on choosing the best career service package for my goals."
              buttonLocation="services_catalog_top"
              entityType="SERVICE"
              className="btn btn-whatsapp btn-sm px-3 py-2"
            >
              Need Help Choosing? WhatsApp Us
            </WhatsAppButton>
          </div>

          <div className="row">
            {allServices.map((srv) => (
              <div key={srv.id} className="col-md-4 mb-4 ftco-animate">
                <div className="dg-service-card">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <span className={`dg-service-icon ${srv.iconClass}`} />
                    <span className={`dg-badge ${srv.isPackage ? 'dg-badge-featured' : 'dg-badge-verified'}`}>
                      {srv.isPackage ? 'Bundle' : srv.category}
                    </span>
                  </div>
                  <h3>
                    <Link href={`/services/${srv.slug}`} className="text-dark">
                      {srv.title}
                    </Link>
                  </h3>
                  <p className="flex-grow-1 mb-3">{srv.shortDescription}</p>
                  <div className="small text-muted mb-2">
                    <strong>Delivery:</strong> {srv.deliveryDays} working day(s) &bull;{' '}
                    <strong>Audience:</strong> {srv.targetAudience.slice(0, 55)}...
                  </div>
                  <div className="d-flex align-items-baseline justify-content-between pt-2 mb-3 border-top">
                    <span className="dg-service-price">{formatNgn(srv.priceNgn)}</span>
                    {srv.priceUsd && <small className="text-muted">Intl: ${srv.priceUsd}</small>}
                  </div>
                  <div className="d-flex" style={{ gap: '8px' }}>
                    <Link href={`/services/${srv.slug}`} className="btn btn-outline-primary btn-sm py-2">
                      Details
                    </Link>
                    <Link href={`/services/${srv.slug}/order`} className="btn btn-primary btn-sm flex-grow-1 py-2">
                      Order Online
                    </Link>
                    <WhatsAppButton
                      whatsappNumber={config.whatsappNumber}
                      message={config.waTemplateService.replace('[SERVICE_TITLE]', srv.title)}
                      buttonLocation="services_catalog_card"
                      entityType="SERVICE"
                      entityId={srv.id}
                      className="btn btn-whatsapp btn-sm py-2 px-2"
                    >
                      WA
                    </WhatsAppButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
