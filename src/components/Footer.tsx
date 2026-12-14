import React from 'react';
import Link from 'next/link';
import { SiteConfig } from '@/lib/settings';
import { WhatsAppButton } from './WhatsAppButton';

export function Footer({ config }: { config: SiteConfig }) {
  return (
    <footer className="ftco-footer ftco-bg-dark ftco-section">
      <div className="container">
        <div className="row mb-5">
          <div className="col-md-3">
            <div className="ftco-footer-widget mb-4">
              <Link href="/" className="d-inline-block mb-3">
                <img
                  src="/images/derech-logo.png"
                  alt={config.businessName}
                  style={{ maxWidth: '175px', height: 'auto' }}
                />
              </Link>
              <p>{config.tagline} Connecting verified employers and job-ready talent across Nigeria and international markets.</p>
              <ul className="ftco-footer-social list-unstyled float-md-left float-lft mt-3">
                <li className="ftco-animate">
                  <a href={config.socialTwitter} target="_blank" rel="noopener noreferrer" aria-label="X / Twitter">
                    <span className="icon-twitter" />
                  </a>
                </li>
                <li className="ftco-animate">
                  <a href={config.socialFacebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                    <span className="icon-facebook" />
                  </a>
                </li>
                <li className="ftco-animate">
                  <a href={config.socialInstagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                    <span className="icon-instagram" />
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="col-md-2">
            <div className="ftco-footer-widget mb-4">
              <h2 className="ftco-heading-2">Career Services</h2>
              <ul className="list-unstyled">
                <li><Link href="/services" className="pb-1 d-block">All Career Services</Link></li>
                <li><Link href="/services/international-cv-writing" className="pb-1 d-block">International CV</Link></li>
                <li><Link href="/services/nigerian-cv-writing" className="pb-1 d-block">Nigerian CV Writing</Link></li>
                <li><Link href="/services/linkedin-profile-optimisation" className="pb-1 d-block">LinkedIn Optimisation</Link></li>
                <li><Link href="/services/statement-of-purpose" className="pb-1 d-block">Statement of Purpose</Link></li>
                <li><Link href="/resources" className="pb-1 d-block">Career Resources</Link></li>
              </ul>
            </div>
          </div>

          <div className="col-md-2">
            <div className="ftco-footer-widget mb-4">
              <h2 className="ftco-heading-2">Jobs &amp; Employers</h2>
              <ul className="list-unstyled">
                <li><Link href="/jobs" className="pb-1 d-block">Browse Verified Jobs</Link></li>
                <li><Link href="/employers" className="pb-1 d-block">Employer Services</Link></li>
                <li><Link href="/employer/jobs/new" className="pb-1 d-block">Submit a Vacancy</Link></li>
                <li><Link href="/recruitment-solutions" className="pb-1 d-block">Managed Recruitment</Link></li>
                <li><Link href="/candidate" className="pb-1 d-block">Candidate Portal</Link></li>
                <li><Link href="/employer" className="pb-1 d-block">Employer Portal</Link></li>
              </ul>
            </div>
          </div>

          <div className="col-md-2">
            <div className="ftco-footer-widget mb-4">
              <h2 className="ftco-heading-2">Trust &amp; Policies</h2>
              <ul className="list-unstyled">
                <li><Link href="/about" className="pb-1 d-block">About Derech Global</Link></li>
                <li><Link href="/legal/privacy-policy" className="pb-1 d-block">Privacy Policy</Link></li>
                <li><Link href="/legal/terms-and-conditions" className="pb-1 d-block">Terms &amp; Conditions</Link></li>
                <li><Link href="/legal/cookie-policy" className="pb-1 d-block">Cookie Policy</Link></li>
                <li><Link href="/legal/refund-policy" className="pb-1 d-block">Refund Policy</Link></li>
                <li><Link href="/report-scam" className="pb-1 d-block text-danger">Report Job Scam</Link></li>
              </ul>
            </div>
          </div>

          <div className="col-md-3">
            <div className="ftco-footer-widget mb-4">
              <h2 className="ftco-heading-2">Official Enquiries</h2>
              <div className="block-23 mb-3">
                <ul>
                  <li>
                    <span className="icon icon-map-marker" />
                    <span className="text">{config.location}</span>
                  </li>
                  <li>
                    <WhatsAppButton
                      whatsappNumber={config.whatsappNumber}
                      message={config.waTemplateGeneral}
                      buttonLocation="footer"
                      className="d-flex align-items-start"
                    >
                      <span className="icon icon-phone" />
                      <span className="text">WhatsApp: {config.whatsappNumber}</span>
                    </WhatsAppButton>
                  </li>
                  <li>
                    <a href={`mailto:${config.businessEmail}`}>
                      <span className="icon icon-envelope" />
                      <span className="text">{config.businessEmail}</span>
                    </a>
                  </li>
                </ul>
              </div>
              <WhatsAppButton
                whatsappNumber={config.whatsappNumber}
                message={config.waTemplateGeneral}
                buttonLocation="footer_cta"
                className="btn btn-whatsapp btn-sm px-3 py-2"
              >
                Chat on WhatsApp
              </WhatsAppButton>
            </div>
          </div>
        </div>

        <div className="row border-top pt-4">
          <div className="col-md-12 text-center">
            <p className="mb-0">
              Copyright &copy; {new Date().getFullYear()} {config.businessName}. All rights reserved. Operating from {config.location}.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
