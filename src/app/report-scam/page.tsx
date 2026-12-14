import React from 'react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { ReportScamForm } from '@/components/ReportScamForm';

export const dynamic = 'force-dynamic';

export default async function ReportScamPage({
  searchParams,
}: {
  searchParams: Promise<{ jobId?: string }>;
}) {
  const sp = await searchParams;
  const liveJobs = await prisma.job.findMany({
    where: { deletedAt: null },
    select: { id: true, title: true, employerDisplayName: true },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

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
                <span>Trust &amp; Safety</span>
              </p>
              <h1 className="mb-3 bread">Report a Suspicious Job</h1>
            </div>
          </div>
        </div>
      </div>

      <section className="ftco-section bg-light">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <ReportScamForm jobs={liveJobs} defaultJobId={sp.jobId || ''} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
