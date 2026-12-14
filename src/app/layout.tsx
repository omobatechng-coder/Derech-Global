import React from 'react';
import type { Metadata } from 'next';
import { getSiteConfig } from '@/lib/settings';
import { getCurrentUser } from '@/lib/auth';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { FloatingWhatsApp } from '@/components/WhatsAppButton';
import { SkillhuntRuntime } from '@/components/SkillhuntRuntime';

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return {
    title: {
      default: config.seoTitle,
      template: `%s | ${config.businessName}`,
    },
    description: config.seoDescription,
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [config, user] = await Promise.all([getSiteConfig(), getCurrentUser()]);

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <link
          href="https://fonts.googleapis.com/css?family=Source+Sans+Pro:300,400,600,700&display=swap"
          rel="stylesheet"
        />
        <link rel="stylesheet" href="/css/open-iconic-bootstrap.min.css" />
        <link rel="stylesheet" href="/css/animate.css" />
        <link rel="stylesheet" href="/css/owl.carousel.min.css" />
        <link rel="stylesheet" href="/css/owl.theme.default.min.css" />
        <link rel="stylesheet" href="/css/magnific-popup.css" />
        <link rel="stylesheet" href="/css/aos.css" />
        <link rel="stylesheet" href="/css/ionicons.min.css" />
        <link rel="stylesheet" href="/css/flaticon.css" />
        <link rel="stylesheet" href="/css/icomoon.css" />
        <link rel="stylesheet" href="/css/style.css" />
        <link rel="stylesheet" href="/css/derech-extensions.css" />
      </head>
      <body>
        <Navbar
          businessName={config.businessName}
          whatsappNumber={config.whatsappNumber}
          waGeneralMessage={config.waTemplateGeneral}
          user={
            user
              ? { fullName: user.fullName, roleKey: user.roleKey, isStaff: user.isStaff }
              : null
          }
        />

        {children}

        <Footer config={config} />

        <FloatingWhatsApp
          whatsappNumber={config.whatsappNumber}
          defaultMessage={config.waTemplateGeneral}
        />

        {/* Exact Skillhunt Master circular SVG preloader */}
        <div id="ftco-loader" className="show fullscreen">
          <svg className="circular" width="48px" height="48px">
            <circle
              className="path-bg"
              cx="24"
              cy="24"
              r="22"
              fill="none"
              strokeWidth="4"
              stroke="#eeeeee"
            />
            <circle
              className="path"
              cx="24"
              cy="24"
              r="22"
              fill="none"
              strokeWidth="4"
              strokeMiterlimit="10"
              stroke="#F96D00"
            />
          </svg>
        </div>

        <SkillhuntRuntime />
      </body>
    </html>
  );
}
