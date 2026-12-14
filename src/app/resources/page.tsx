import React from 'react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function ResourcesPage() {
  const posts = await prisma.blogPost.findMany({
    where: { isPublished: true, deletedAt: null },
    orderBy: { publishedAt: 'desc' },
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
                <span>Career Resources</span>
              </p>
              <h1 className="mb-3 bread">Career Resources &amp; Insights</h1>
            </div>
          </div>
        </div>
      </div>

      <section className="ftco-section">
        <div className="container">
          <div className="row d-flex">
            {posts.map((post) => (
              <div key={post.id} className="col-md-3 d-flex ftco-animate">
                <div className="blog-entry align-self-stretch w-100">
                  <Link
                    href={`/resources/${post.slug}`}
                    className="block-20"
                    style={{ backgroundImage: `url('${post.coverImage || '/images/image_1.jpg'}')` }}
                  />
                  <div className="text mt-3">
                    <div className="meta mb-2">
                      <div>
                        <span>{new Date(post.publishedAt).toLocaleDateString('en-NG')}</span>
                      </div>
                      <div>
                        <span>{post.category}</span>
                      </div>
                    </div>
                    <h3 className="heading">
                      <Link href={`/resources/${post.slug}`}>{post.title}</Link>
                    </h3>
                    <p className="small">{post.excerpt}</p>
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
