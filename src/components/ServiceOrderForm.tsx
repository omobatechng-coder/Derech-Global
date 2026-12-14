'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { formatNgn } from '@/lib/settings-client';
import { WhatsAppButton } from './WhatsAppButton';

interface Props {
  service: {
    id: string;
    slug: string;
    title: string;
    priceNgn: number;
    deliveryDays: number;
  };
  whatsappNumber: string;
  bankDetails: string;
  defaultUser: { fullName: string; email: string; phone: string | null } | null;
}

export function ServiceOrderForm({ service, whatsappNumber, bankDetails, defaultUser }: Props) {
  const [customerName, setCustomerName] = useState(defaultUser?.fullName || '');
  const [customerEmail, setCustomerEmail] = useState(defaultUser?.email || '');
  const [customerPhone, setCustomerPhone] = useState(defaultUser?.phone || '');
  const [targetRole, setTargetRole] = useState('');
  const [targetCountry, setTargetCountry] = useState('Nigeria / International');
  const [experienceLevel, setExperienceLevel] = useState('Mid-Level (3-7 years)');
  const [notes, setNotes] = useState('');
  const [discountCode, setDiscountCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'PAYSTACK' | 'FLUTTERWAVE' | 'BANK_TRANSFER'>('PAYSTACK');
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [uploadedFile, setUploadedFile] = useState<{ id: string; originalName: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    orderNumber: string;
    invoiceNumber: string;
    totalAmountNgn: number;
    paymentMode: string;
    authorizationUrl: string | null;
  } | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('entityType', 'SERVICE_INPUT');
    const res = await fetch('/api/files/upload', { method: 'POST', body: fd });
    const data = await res.json();
    setUploading(false);
    if (res.ok && data.file) {
      setUploadedFile(data.file);
    } else {
      setError(data.error || 'Document upload failed.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        serviceId: service.id,
        customerName,
        customerEmail,
        customerPhone,
        targetRole,
        targetCountry,
        experienceLevel,
        notes,
        uploadedFileId: uploadedFile?.id ?? null,
        discountCode,
        paymentMethod,
        consentAccepted,
      }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) {
      setError(data.error || 'Could not place order.');
      return;
    }
    if (data.order?.authorizationUrl) {
      window.location.href = data.order.authorizationUrl;
      return;
    }
    setConfirmation(data.order);
  };

  if (confirmation) {
    return (
      <div className="bg-white p-5" style={{ borderRadius: '5px' }}>
        <span className="dg-badge dg-badge-success mb-3">Order Confirmed</span>
        <h3 className="text-dark mb-3">Thank You! Order #{confirmation.orderNumber}</h3>
        <p>
          <strong>Service:</strong> {service.title}
          <br />
          <strong>Invoice Reference:</strong> {confirmation.invoiceNumber}
          <br />
          <strong>Total Payable:</strong> {formatNgn(confirmation.totalAmountNgn)}
        </p>
        <div className="alert alert-info">
          <strong>Payment Settlement Instructions:</strong>
          <div className="mt-1">{bankDetails}</div>
          <div className="small mt-2">
            Quote invoice <strong>{confirmation.invoiceNumber}</strong> on your transfer or confirm payment status via
            our official WhatsApp desk.
          </div>
        </div>
        <div className="d-flex flex-wrap" style={{ gap: '10px' }}>
          <WhatsAppButton
            whatsappNumber={whatsappNumber}
            message={`Hello Derech Global. I just placed order ${confirmation.orderNumber} (${service.title}, Invoice ${confirmation.invoiceNumber}) and would like to confirm payment and next steps.`}
            buttonLocation="service_order_confirmation"
            entityType="SERVICE"
            entityId={service.id}
            className="btn btn-whatsapp px-4 py-2"
          >
            Confirm Order on WhatsApp
          </WhatsAppButton>
          <Link href="/candidate" className="btn btn-primary px-4 py-2">
            Track Order in Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-4 p-md-5" style={{ borderRadius: '5px' }}>
      <h3 className="text-dark mb-1">Order: {service.title}</h3>
      <p className="text-muted mb-4">
        Price: <strong className="text-primary">{formatNgn(service.priceNgn)}</strong> &bull; Delivery:{' '}
        {service.deliveryDays} working day(s)
      </p>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row">
        <div className="col-md-6 form-group">
          <label className="font-weight-bold text-dark">Full Name *</label>
          <input required className="form-control" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
        </div>
        <div className="col-md-6 form-group">
          <label className="font-weight-bold text-dark">Email Address *</label>
          <input
            type="email"
            required
            className="form-control"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
          />
        </div>
      </div>

      <div className="row">
        <div className="col-md-6 form-group">
          <label className="font-weight-bold text-dark">Phone / WhatsApp Number *</label>
          <input required className="form-control" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} />
        </div>
        <div className="col-md-6 form-group">
          <label className="font-weight-bold text-dark">Experience Level</label>
          <select className="form-control" value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value)}>
            <option>Graduate / NYSC (0-2 years)</option>
            <option>Mid-Level (3-7 years)</option>
            <option>Senior Professional (8-14 years)</option>
            <option>Executive / C-Suite (15+ years)</option>
            <option>Academic / Postgraduate Applicant</option>
          </select>
        </div>
      </div>

      <div className="row">
        <div className="col-md-6 form-group">
          <label className="font-weight-bold text-dark">Target Job Role / Programme</label>
          <input
            className="form-control"
            placeholder="e.g. Senior Financial Analyst or MSc Data Science"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
          />
        </div>
        <div className="col-md-6 form-group">
          <label className="font-weight-bold text-dark">Target Country / Market</label>
          <input
            className="form-control"
            placeholder="e.g. Nigeria, UK, Canada, Remote"
            value={targetCountry}
            onChange={(e) => setTargetCountry(e.target.value)}
          />
        </div>
      </div>

      <div className="form-group">
        <label className="font-weight-bold text-dark">Upload Existing CV / Supporting Document (PDF/DOC/DOCX, max 5MB)</label>
        <input
          type="file"
          accept=".pdf,.doc,.docx"
          className="form-control-file border p-3 w-100"
          onChange={handleFileChange}
        />
        {uploading && <small className="text-primary">Encrypting &amp; uploading privately...</small>}
        {uploadedFile && (
          <small className="text-success font-weight-bold d-block mt-1">
            Uploaded securely: {uploadedFile.originalName}
          </small>
        )}
      </div>

      <div className="form-group">
        <label className="font-weight-bold text-dark">Additional Brief / Goals / Job Links</label>
        <textarea
          rows={4}
          className="form-control"
          placeholder="Share target job links, achievements you want highlighted, or university essay prompts..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      <div className="row">
        <div className="col-md-6 form-group">
          <label className="font-weight-bold text-dark">Discount Code (Optional)</label>
          <input
            className="form-control"
            placeholder="Enter promo code"
            value={discountCode}
            onChange={(e) => setDiscountCode(e.target.value)}
          />
        </div>
        <div className="col-md-6 form-group">
          <label className="font-weight-bold text-dark">Payment Method</label>
          <select
            className="form-control"
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value as 'PAYSTACK' | 'FLUTTERWAVE' | 'BANK_TRANSFER')}
          >
            <option value="PAYSTACK">Paystack (Card / Bank / USSD / Transfer)</option>
            <option value="FLUTTERWAVE">Flutterwave (Local &amp; International Cards)</option>
            <option value="BANK_TRANSFER">Direct Bank Transfer / Invoice</option>
          </select>
        </div>
      </div>

      <div className="form-group form-check mb-4">
        <input
          id="consent"
          type="checkbox"
          className="form-check-input"
          checked={consentAccepted}
          onChange={(e) => setConsentAccepted(e.target.checked)}
        />
        <label htmlFor="consent" className="form-check-label small text-dark">
          I consent to Derech Global securely processing my uploaded documents for this order in accordance with the{' '}
          <Link href="/legal/privacy-policy" target="_blank">
            Privacy Policy (NDPA 2023)
          </Link>
          .
        </label>
      </div>

      <button type="submit" disabled={submitting || uploading} className="btn btn-primary py-3 px-5">
        {submitting ? 'Processing Order...' : `Submit Order (${formatNgn(service.priceNgn)})`}
      </button>
    </form>
  );
}
