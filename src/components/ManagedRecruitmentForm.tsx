'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { WhatsAppButton } from './WhatsAppButton';

export function ManagedRecruitmentForm({
  whatsappNumber,
  defaultUser,
}: {
  whatsappNumber: string;
  defaultUser: { fullName: string; email: string; phone: string | null; companyName?: string } | null;
}) {
  const [contactName, setContactName] = useState(defaultUser?.fullName || '');
  const [companyName, setCompanyName] = useState(defaultUser?.companyName || '');
  const [contactEmail, setContactEmail] = useState(defaultUser?.email || '');
  const [contactPhone, setContactPhone] = useState(defaultUser?.phone || '');
  const [serviceType, setServiceType] = useState('FULL_RECRUITMENT');
  const [roleTitle, setRoleTitle] = useState('');
  const [vacanciesCount, setVacanciesCount] = useState(1);
  const [location, setLocation] = useState('Lagos State, Nigeria');
  const [salaryBudget, setSalaryBudget] = useState('');
  const [timeline, setTimeline] = useState('Within 2-4 weeks');
  const [requirements, setRequirements] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdReq, setCreatedReq] = useState<{ requestNumber: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch('/api/recruitment-requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contactName,
        companyName,
        contactEmail,
        contactPhone,
        serviceType,
        roleTitle,
        vacanciesCount,
        location,
        salaryBudget,
        timeline,
        requirements,
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) setCreatedReq(data.request);
    else setError(data.error || 'Could not submit request.');
  };

  if (createdReq) {
    return (
      <div className="bg-white p-5" style={{ borderRadius: '5px' }}>
        <span className="dg-badge dg-badge-success mb-3">Request Logged</span>
        <h3 className="text-dark mb-3">Managed Recruitment Request #{createdReq.requestNumber}</h3>
        <p className="mb-4">
          Derech Global’s Recruitment Manager has received your brief and will prepare a formal quotation in your
          Employer Portal.
        </p>
        <div className="d-flex flex-wrap" style={{ gap: '10px' }}>
          <WhatsAppButton
            whatsappNumber={whatsappNumber}
            message={`Hello Derech Global. I represent ${companyName} and just submitted Managed Recruitment Request ${createdReq.requestNumber} for ${roleTitle}.`}
            buttonLocation="recruitment_request_done"
            entityType="EMPLOYER"
            className="btn btn-whatsapp px-4 py-2"
          >
            Follow Up on WhatsApp
          </WhatsAppButton>
          <Link href="/employer" className="btn btn-primary px-4 py-2">
            Go to Employer Portal
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-4 p-md-5" style={{ borderRadius: '5px' }}>
      <h3 className="text-dark mb-3">Request Managed Recruitment Quotation</h3>
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="row">
        <div className="col-md-6 form-group">
          <label className="font-weight-bold text-dark">Your Full Name *</label>
          <input required className="form-control" value={contactName} onChange={(e) => setContactName(e.target.value)} />
        </div>
        <div className="col-md-6 form-group">
          <label className="font-weight-bold text-dark">Company / Organisation Name *</label>
          <input required className="form-control" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
        </div>
      </div>
      <div className="row">
        <div className="col-md-6 form-group">
          <label className="font-weight-bold text-dark">Work Email *</label>
          <input type="email" required className="form-control" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
        </div>
        <div className="col-md-6 form-group">
          <label className="font-weight-bold text-dark">Phone / WhatsApp *</label>
          <input required className="form-control" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
        </div>
      </div>
      <div className="row">
        <div className="col-md-6 form-group">
          <label className="font-weight-bold text-dark">Recruitment Service Needed *</label>
          <select className="form-control" value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
            <option value="FULL_RECRUITMENT">Full Recruitment Management</option>
            <option value="CANDIDATE_SOURCING">Candidate Sourcing</option>
            <option value="APPLICATION_SCREENING">Application Screening</option>
            <option value="PRELIMINARY_INTERVIEWS">Preliminary Interviews</option>
            <option value="SHORTLISTING">Candidate Shortlisting</option>
            <option value="BULK_RECRUITMENT">Bulk / School / Cohort Recruitment</option>
            <option value="EXECUTIVE_SEARCH">Executive Recruitment</option>
          </select>
        </div>
        <div className="col-md-6 form-group">
          <label className="font-weight-bold text-dark">Role Title(s) *</label>
          <input required className="form-control" placeholder="e.g. Operations Manager" value={roleTitle} onChange={(e) => setRoleTitle(e.target.value)} />
        </div>
      </div>
      <div className="row">
        <div className="col-md-4 form-group">
          <label className="font-weight-bold text-dark">Number of Hires *</label>
          <input type="number" min={1} required className="form-control" value={vacanciesCount} onChange={(e) => setVacanciesCount(Number(e.target.value))} />
        </div>
        <div className="col-md-4 form-group">
          <label className="font-weight-bold text-dark">Work Location *</label>
          <input required className="form-control" value={location} onChange={(e) => setLocation(e.target.value)} />
        </div>
        <div className="col-md-4 form-group">
          <label className="font-weight-bold text-dark">Target Timeline</label>
          <input className="form-control" value={timeline} onChange={(e) => setTimeline(e.target.value)} />
        </div>
      </div>
      <div className="form-group">
        <label className="font-weight-bold text-dark">Estimated Salary Budget (Optional)</label>
        <input className="form-control" placeholder="e.g. ₦300,000 - ₦450,000 / month" value={salaryBudget} onChange={(e) => setSalaryBudget(e.target.value)} />
      </div>
      <div className="form-group">
        <label className="font-weight-bold text-dark">Role Requirements &amp; Key Qualifications *</label>
        <textarea required rows={5} className="form-control" value={requirements} onChange={(e) => setRequirements(e.target.value)} />
      </div>
      <button type="submit" disabled={loading} className="btn btn-primary py-3 px-5">
        {loading ? 'Submitting...' : 'Submit Recruitment Request'}
      </button>
    </form>
  );
}
