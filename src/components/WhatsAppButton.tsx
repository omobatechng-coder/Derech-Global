'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { buildWhatsAppUrl } from '@/lib/settings-client';

interface WhatsAppButtonProps {
  whatsappNumber: string;
  message: string;
  buttonLocation: string;
  entityType?: string;
  entityId?: string;
  className?: string;
  children: React.ReactNode;
  ariaLabel?: string;
}

function trackWhatsAppClick(payload: {
  buttonLocation: string;
  pagePath: string;
  entityType?: string;
  entityId?: string;
  prefilledContext: string;
}) {
  try {
    const params = new URLSearchParams(window.location.search);
    const body = JSON.stringify({
      ...payload,
      utmSource: params.get('utm_source') || undefined,
    });
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/whatsapp/track', new Blob([body], { type: 'application/json' }));
    } else {
      fetch('/api/whatsapp/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // Non-blocking analytics
  }
}

export function WhatsAppButton({
  whatsappNumber,
  message,
  buttonLocation,
  entityType = 'GENERAL',
  entityId,
  className = 'btn btn-whatsapp',
  children,
  ariaLabel,
}: WhatsAppButtonProps) {
  const pathname = usePathname() || '/';
  const href = buildWhatsAppUrl(whatsappNumber, message);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      aria-label={ariaLabel || 'Chat with Derech Global on WhatsApp'}
      onClick={() =>
        trackWhatsAppClick({
          buttonLocation,
          pagePath: pathname,
          entityType,
          entityId,
          prefilledContext: message.slice(0, 180),
        })
      }
    >
      {children}
    </a>
  );
}

export function FloatingWhatsApp({
  whatsappNumber,
  defaultMessage,
}: {
  whatsappNumber: string;
  defaultMessage: string;
}) {
  const pathname = usePathname() || '/';
  // Hide floating button inside admin panel so it doesn't cover admin action bars
  if (pathname.startsWith('/admin')) return null;

  return (
    <WhatsAppButton
      whatsappNumber={whatsappNumber}
      message={defaultMessage}
      buttonLocation="floating"
      entityType="GENERAL"
      className="dg-wa-float"
      ariaLabel="Chat with Derech Global on WhatsApp"
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12.031 2C6.508 2 2.023 6.485 2.023 12.008c0 1.766.462 3.49 1.341 5.01L2 22l5.125-1.344a9.975 9.975 0 0 0 4.906 1.287h.004c5.522 0 10.008-4.486 10.008-10.008C22.043 6.412 17.554 2 12.031 2zm5.812 14.23c-.246.692-1.43 1.324-1.98 1.404-.503.074-1.158.105-1.87-.122-.43-.136-.982-.319-1.688-.624-2.97-1.282-4.91-4.272-5.058-4.47-.148-.198-1.207-1.607-1.207-3.065 0-1.458.763-2.174 1.034-2.47.271-.296.591-.37.788-.37.197 0 .394.002.567.01.182.009.426-.069.666.509.246.592.838 2.049.912 2.197.074.148.123.32.025.518-.099.198-.148.32-.296.493-.148.173-.312.386-.444.518-.148.148-.302.309-.13.605.173.296.768 1.268 1.65 2.054 1.135 1.012 2.092 1.326 2.388 1.474.296.148.469.123.642-.074.173-.197.74-.863.937-1.159.197-.296.395-.246.666-.148.271.099 1.726.814 2.022.962.296.148.493.222.567.345.074.124.074.716-.172 1.408z" />
      </svg>
      <span className="dg-wa-label">WhatsApp Enquiry</span>
    </WhatsAppButton>
  );
}
