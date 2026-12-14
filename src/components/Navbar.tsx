'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { WhatsAppButton } from './WhatsAppButton';

interface NavbarProps {
  businessName: string;
  whatsappNumber: string;
  waGeneralMessage: string;
  user: {
    fullName: string;
    roleKey: string;
    isStaff: boolean;
  } | null;
}

export function Navbar({ businessName, whatsappNumber, waGeneralMessage, user }: NavbarProps) {
  const pathname = usePathname() || '/';
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const dashboardHref = user?.isStaff
    ? '/admin'
    : user?.roleKey === 'EMPLOYER'
    ? '/employer'
    : '/candidate';

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setMenuOpen(false);
    router.push('/');
    router.refresh();
  };

  const navItems = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About Us' },
    { href: '/services', label: 'Career Services' },
    { href: '/jobs', label: 'Find Jobs' },
    { href: '/employers', label: 'Employers' },
    { href: '/recruitment-solutions', label: 'Recruitment' },
    { href: '/resources', label: 'Resources' },
    { href: '/contact', label: 'Contact' },
  ];

  return (
    <nav className="navbar navbar-expand-lg navbar-dark ftco_navbar bg-dark ftco-navbar-light" id="ftco-navbar">
      <div className="container-fluid px-md-4">
        <Link className="navbar-brand dg-brand-wrap" href="/" onClick={() => setMenuOpen(false)}>
          <img
            src="/images/derech-mark-light.png"
            alt={`${businessName} Logo`}
            className="dg-brand-mark dg-logo-light"
          />
          <img
            src="/images/derech-mark.png"
            alt={`${businessName} Logo`}
            className="dg-brand-mark dg-logo-dark"
          />
          <span className="dg-brand-text">
            <span className="dg-brand-name">{businessName}</span>
            <span className="dg-brand-sub">Lagos • Global Careers</span>
          </span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-controls="ftco-nav"
          aria-expanded={menuOpen}
          aria-label="Toggle navigation"
        >
          <span className="oi oi-menu" /> Menu
        </button>

        <div className={`collapse navbar-collapse ${menuOpen ? 'show' : ''}`} id="ftco-nav">
          <ul className="navbar-nav ml-auto align-items-lg-center">
            {navItems.map((item) => (
              <li key={item.href} className={`nav-item ${isActive(item.href) ? 'active' : ''}`}>
                <Link href={item.href} className="nav-link" onClick={() => setMenuOpen(false)}>
                  {item.label}
                </Link>
              </li>
            ))}

            <li className="nav-item cta mr-md-1">
              <WhatsAppButton
                whatsappNumber={whatsappNumber}
                message={waGeneralMessage}
                buttonLocation="header"
                className="nav-link"
              >
                WhatsApp
              </WhatsAppButton>
            </li>

            {user ? (
              <>
                <li className="nav-item cta cta-colored mr-md-1">
                  <Link href={dashboardHref} className="nav-link" onClick={() => setMenuOpen(false)}>
                    {user.isStaff ? 'Admin Panel' : 'Dashboard'}
                  </Link>
                </li>
                <li className="nav-item">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="nav-link bg-transparent border-0"
                    style={{ cursor: 'pointer' }}
                  >
                    Logout
                  </button>
                </li>
              </>
            ) : (
              <li className="nav-item cta cta-colored">
                <Link href="/auth/login" className="nav-link" onClick={() => setMenuOpen(false)}>
                  Login / Register
                </Link>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}
