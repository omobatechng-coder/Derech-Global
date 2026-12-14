import React from 'react';
import Link from 'next/link';
import { getSiteConfig } from '@/lib/settings';
import { WhatsAppButton } from '@/components/WhatsAppButton';

export const dynamic = 'force-dynamic';

export default async function ContactPage() {
  const config = await getSiteConfig();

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
                <span>Contact</span>
              </p>
              <h1 className="mb-3 bread">Contact Derech Global</h1>
            </div>
          </div>
        </div>
      </div>

      <section className="ftco-section contact-section bg-light">
        <div className="container">
          <div className="row d-flex mb-5 contact-info">
            <div className="col-md-12 mb-4">
              <h2 className="h3">Official Contact Information</h2>
            </div>
            <div className="col-md-3">
              <p>
                <span>Location:</span> {config.location}
              </p>
            </div>
            <div className="col-md-3">
              <p>
                <span>Official WhatsApp:</span>{' '}
                <WhatsAppButton
                  whatsappNumber={config.whatsappNumber}
                  message={config.waTemplateGeneral}
                  buttonLocation="contact_info"
                  className="text-primary font-weight-bold"
                >
                  {config.whatsappNumber}
                </WhatsAppButton>
              </p>
            </div>
            <div className="col-md-3">
              <p>
                <span>Email:</span> <a href={`mailto:${config.businessEmail}`}>{config.businessEmail}</a>
              </p>
            </div>
            <div className="col-md-3">
              <p>
                <span>Service Coverage:</span> Nigeria Nationwide &amp; International
              </p>
            </div>
          </div>

          <div className="row block-9">
            <div className="col-md-6 mb-4">
              <div className="bg-white p-5 h-100" style={{ borderRadius: '5px' }}>
                <span className="dg-badge dg-badge-success mb-3">Central Enquiry Channel</span>
                <h3 className="text-dark mb-3">WhatsApp-First Advisory Desk</h3>
                <p className="mb-4">
                  All general enquiries for Derech Global route directly through our official WhatsApp line (
                  <strong>{config.whatsappNumber}</strong>). Select the enquiry topic that best matches your need:
                </p>

                <div className="d-flex flex-column" style={{ gap: '12px' }}>
                  <WhatsAppButton
                    whatsappNumber={config.whatsappNumber}
                    message={config.waTemplateGeneral}
                    buttonLocation="contact_general"
                    className="btn btn-whatsapp py-3 text-left px-4"
                  >
                    General Enquiry — Chat on WhatsApp
                  </WhatsAppButton>
                  <WhatsAppButton
                    whatsappNumber={config.whatsappNumber}
                    message="Hello Derech Global. I am interested in your CV writing and career development services. Please provide more information."
                    buttonLocation="contact_career"
                    entityType="SERVICE"
                    className="btn btn-primary py-3 text-left px-4"
                  >
                    Career Development &amp; CV Writing Enquiry
                  </WhatsAppButton>
                  <WhatsAppButton
                    whatsappNumber={config.whatsappNumber}
                    message={config.waTemplateRecruitment}
                    buttonLocation="contact_employer"
                    entityType="EMPLOYER"
                    className="btn btn-secondary py-3 text-left px-4"
                  >
                    Employer &amp; Managed Recruitment Enquiry
                  </WhatsAppButton>
                </div>

                <div className="alert alert-info mt-4 mb-0" style={{ fontSize: '14px' }}>
                  <strong>Privacy Notice:</strong> Please submit CVs, certificates, and job applications exclusively
                  through our secure website forms — do not send sensitive personal documents or passwords over
                  WhatsApp.
                </div>
              </div>
            </div>

            <div className="col-md-6 mb-4">
              <div className="bg-white p-5 h-100" style={{ borderRadius: '5px' }}>
                <h3 className="text-dark mb-3">Self-Service Portals</h3>
                <p className="mb-4">
                  Prefer to submit a formal request, order a service, or report a suspicious vacancy? Use our secure
                  website workflows below:
                </p>
                <div className="list-group">
                  <Link href="/services" className="list-group-item list-group-item-action py-3">
                    <strong>Order a Career Service</strong>
                    <div className="small text-muted">Upload your CV securely &amp; track your order online.</div>
                  </Link>
                  <Link href="/jobs" className="list-group-item list-group-item-action py-3">
                    <strong>Apply for Verified Jobs</strong>
                    <div className="small text-muted">100% free for job seekers across Nigeria &amp; international roles.</div>
                  </Link>
                  <Link href="/recruitment-solutions/request" className="list-group-item list-group-item-action py-3">
                    <strong>Request Managed Recruitment</strong>
                    <div className="small text-muted">Submit hiring specs to receive a formal quotation.</div>
                  </Link>
                  <Link href="/report-scam" className="list-group-item list-group-item-action py-3 text-danger">
                    <strong>Report a Suspicious Job Listing</strong>
                    <div className="small text-muted">Flag fraudulent listings directly to our Trust &amp; Safety team.</div>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
