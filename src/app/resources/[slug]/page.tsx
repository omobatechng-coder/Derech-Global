import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getSiteConfig } from '@/lib/settings';
import { WhatsAppButton } from '@/components/WhatsAppButton';

export const dynamic = 'force-dynamic';

export default async function SingleResourcePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [config, post, recent] = await Promise.all([
    getSiteConfig(),
    prisma.blogPost.findFirst({ where: { slug, isPublished: true, deletedAt: null } }),
    prisma.blogPost.findMany({
      where: { isPublished: true, deletedAt: null, slug: { not: slug } },
      orderBy: { publishedAt: 'desc' },
      take: 3,
    }),
  ]);
  if (!post) notFound();
  const tags = Array.isArray(post.tags) ? (post.tags as string[]) : [];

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
                  <Link href="/resources">
                    Resources <i className="ion-ios-arrow-forward" />
                  </Link>
                </span>
                <span>{post.category}</span>
              </p>
              <h1 className="mb-3 bread" style={{ fontSize: '36px' }}>
                {post.title}
              </h1>
            </div>
          </div>
        </div>
      </div>

      <section className="ftco-section ftco-degree-bg">
        <div className="container">
          <div className="row">
            <div className="col-md-8 ftco-animate">
              {post.coverImage && (
                <p>
                  <img src={post.coverImage} alt={post.title} className="img-fluid rounded" />
                </p>
              )}
              <p className="text-muted small">
                Published {new Date(post.publishedAt).toLocaleDateString('en-NG')} by <strong>{post.authorName}</strong>
              </p>
              <div dangerouslySetInnerHTML={{ __html: post.contentHtml }} />

              {tags.length > 0 && (
                <div className="tag-widget post-tag-container mb-5 mt-5">
                  <div className="tagcloud">
                    {tags.map((t) => (
                      <span key={t} className="tag-cloud-link mr-2 border px-2 py-1 rounded small">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="col-md-4 pl-md-5 sidebar ftco-animate">
              <div className="sidebar-box bg-light p-4 rounded mb-4">
                <h3 className="h5 text-dark font-weight-bold mb-2">Need Expert Career Support?</h3>
                <p className="small">
                  Upgrade your CV, LinkedIn profile, or Statement of Purpose with Derech Global’s specialists.
                </p>
                <Link href="/services" className="btn btn-primary btn-block py-2 mb-2">
                  Explore Career Services
                </Link>
                <WhatsAppButton
                  whatsappNumber={config.whatsappNumber}
                  message={`Hello Derech Global. I just read "${post.title}" and would like career support.`}
                  buttonLocation="resource_sidebar"
                  className="btn btn-whatsapp btn-block py-2"
                >
                  Chat on WhatsApp
                </WhatsAppButton>
              </div>

              <div className="sidebar-box">
                <h3 className="heading-3">More Career Guides</h3>
                {recent.map((r) => (
                  <div key={r.id} className="block-21 mb-4 d-flex">
                    <Link
                      href={`/resources/${r.slug}`}
                      className="blog-img mr-4"
                      style={{ backgroundImage: `url(${r.coverImage || '/images/image_1.jpg'})` }}
                    />
                    <div className="text">
                      <h3 className="heading">
                        <Link href={`/resources/${r.slug}`}>{r.title}</Link>
                      </h3>
                      <div className="meta">
                        <div>
                          <span>{new Date(r.publishedAt).toLocaleDateString('en-NG')}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
