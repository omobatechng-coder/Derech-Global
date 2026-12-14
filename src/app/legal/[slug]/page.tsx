import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function LegalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await prisma.cmsPage.findFirst({
    where: { slug, isPublished: true, deletedAt: null },
  });
  if (!page) notFound();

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
                <span>{page.heroBreadcrumb || page.title}</span>
              </p>
              <h1 className="mb-3 bread">{page.title}</h1>
            </div>
          </div>
        </div>
      </div>

      <section className="ftco-section bg-light">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-9 bg-white p-4 p-md-5" style={{ borderRadius: '5px' }}>
              {page.subtitle && <p className="lead text-dark mb-4">{page.subtitle}</p>}
              <div dangerouslySetInnerHTML={{ __html: page.contentHtml }} />
              <hr className="my-4" />
              <p className="small text-muted mb-0">
                Last updated: {new Date(page.updatedAt).toLocaleDateString('en-NG')}. Editable directly from the Derech
                Global Owner CMS.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
