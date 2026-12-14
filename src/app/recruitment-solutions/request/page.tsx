import React from 'react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getSiteConfig } from '@/lib/settings';
import { getCurrentUser } from '@/lib/auth';
import { ManagedRecruitmentForm } from '@/components/ManagedRecruitmentForm';

export const dynamic = 'force-dynamic';

export default async function ManagedRecruitmentRequestPage() {
  const [config, user] = await Promise.all([getSiteConfig(), getCurrentUser()]);
  const employer = user?.employerProfileId
    ? await prisma.employerProfile.findUnique({ where: { id: user.employerProfileId } })
    : null;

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
                  <Link href="/recruitment-solutions">
                    Recruitment <i className="ion-ios-arrow-forward" />
                  </Link>
                </span>
                <span>Request</span>
              </p>
              <h1 className="mb-3 bread">Submit a Recruitment Brief</h1>
            </div>
          </div>
        </div>
      </div>

      <section className="ftco-section bg-light">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-9">
              <ManagedRecruitmentForm
                whatsappNumber={config.whatsappNumber}
                defaultUser={
                  user
                    ? {
                        fullName: user.fullName,
                        email: user.email,
                        phone: user.phone,
                        companyName: employer?.companyName,
                      }
                    : null
                }
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
