import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getSiteConfig } from '@/lib/settings';
import { getCurrentUser } from '@/lib/auth';
import { ServiceOrderForm } from '@/components/ServiceOrderForm';
import { WhatsAppButton } from '@/components/WhatsAppButton';

export const dynamic = 'force-dynamic';

export default async function ServiceOrderPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [config, user, service] = await Promise.all([
    getSiteConfig(),
    getCurrentUser(),
    prisma.careerService.findFirst({ where: { slug, isActive: true, deletedAt: null } }),
  ]);

  if (!service) notFound();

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
                    Services <i className="ion-ios-arrow-forward" />
                  </Link>
                </span>
                <span>Order</span>
              </p>
              <h1 className="mb-3 bread">Order {service.title}</h1>
            </div>
          </div>
        </div>
      </div>

      <section className="ftco-section bg-light">
        <div className="container">
          <div className="row">
            <div className="col-lg-8 mb-4">
              <ServiceOrderForm
                service={{
                  id: service.id,
                  slug: service.slug,
                  title: service.title,
                  priceNgn: service.priceNgn,
                  deliveryDays: service.deliveryDays,
                }}
                whatsappNumber={config.whatsappNumber}
                bankDetails={config.bankAccountDetails}
                defaultUser={
                  user ? { fullName: user.fullName, email: user.email, phone: user.phone } : null
                }
              />
            </div>
            <div className="col-lg-4">
              <div className="bg-white p-4 mb-4" style={{ borderRadius: '5px' }}>
                <h3 className="h5 text-dark font-weight-bold mb-3">Questions Before Ordering?</h3>
                <p>
                  Speak with a Derech Global career advisor on WhatsApp for guidance on which package suits your
                  career stage.
                </p>
                <WhatsAppButton
                  whatsappNumber={config.whatsappNumber}
                  message={config.waTemplateService.replace('[SERVICE_TITLE]', service.title)}
                  buttonLocation="service_order_sidebar"
                  entityType="SERVICE"
                  entityId={service.id}
                  className="btn btn-whatsapp btn-block py-2"
                >
                  Enquire on WhatsApp
                </WhatsAppButton>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
