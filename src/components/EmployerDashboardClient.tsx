'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatNgn } from '@/lib/settings-client';

interface EmployerData {
  employer: {
    id: string;
    companyName: string;
    industry: string | null;
    companySize: string | null;
    website: string | null;
    country: string;
    state: string;
    city: string | null;
    description: string | null;
    cacNumber: string | null;
    verificationDocId: string | null;
    verificationStatus: string;
  };
  jobs: Array<{
    id: string;
    slug: string;
    title: string;
    approvalStatus: string;
    applicationDeadline: string;
    sharedCount: number;
  }>;
  shortlists: Array<{
    id: string;
    jobTitle: string;
    candidateName: string;
    candidateEmail: string;
    candidateHeadline: string | null;
    candidateLocation: string;
    cvFileId: string | null;
    employerStage: string | null;
    internalRating: number | null;
  }>;
  recruitmentRequests: Array<{
    id: string;
    requestNumber: string;
    roleTitle: string;
    status: string;
    quotations: Array<{
      id: string;
      quoteNumber: string;
      totalNgn: number;
      terms: string;
      status: string;
    }>;
  }>;
  invoices: Array<{
    id: string;
    invoiceNumber: string;
    description: string;
    amountNgn: number;
    status: string;
    createdAt: string;
  }>;
}

export function EmployerDashboardClient({ initial }: { initial: EmployerData }) {
  const router = useRouter();
  const [tab, setTab] = useState<'overview' | 'company' | 'jobs' | 'shortlists' | 'recruitment' | 'billing'>('overview');
  const [companyName, setCompanyName] = useState(initial.employer.companyName);
  const [industry, setIndustry] = useState(initial.employer.industry || '');
  const [companySize, setCompanySize] = useState(initial.employer.companySize || '');
  const [website, setWebsite] = useState(initial.employer.website || '');
  const [state, setState] = useState(initial.employer.state || 'Lagos');
  const [city, setCity] = useState(initial.employer.city || '');
  const [cacNumber, setCacNumber] = useState(initial.employer.cacNumber || '');
  const [description, setDescription] = useState(initial.employer.description || '');
  const [verDocId, setVerDocId] = useState(initial.employer.verificationDocId);
  const [msg, setMsg] = useState<string | null>(null);

  const saveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/employer/company', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ companyName, industry, companySize, website, state, city, cacNumber, description, verificationDocId: verDocId }),
    });
    if (res.ok) {
      setMsg('Company profile & verification details saved.');
      router.refresh();
    }
  };

  const uploadVerificationDoc = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('entityType', 'EMPLOYER_CAC');
    const res = await fetch('/api/files/upload', { method: 'POST', body: fd });
    const data = await res.json();
    if (res.ok && data.file) {
      setVerDocId(data.file.id);
      setMsg(`Verification document uploaded securely: ${data.file.originalName}. Click Save Company Profile to submit.`);
    } else {
      setMsg(data.error || 'Upload failed.');
    }
  };

  const updateJobStatus = async (id: string, approvalStatus: string) => {
    const res = await fetch(`/api/employer/jobs/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ approvalStatus }),
    });
    if (res.ok) {
      setMsg(`Vacancy status changed to ${approvalStatus}.`);
      router.refresh();
    }
  };

  const updateShortlistStage = async (applicationId: string, employerStage: string) => {
    const res = await fetch('/api/employer/shortlists', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ applicationId, employerStage }),
    });
    if (res.ok) {
      setMsg(`Candidate stage updated to ${employerStage.replace(/_/g, ' ')}.`);
      router.refresh();
    }
  };

  const respondToQuote = async (quotationId: string, decision: 'APPROVED' | 'DECLINED') => {
    const res = await fetch('/api/recruitment-requests', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quotationId, decision }),
    });
    if (res.ok) {
      setMsg(
        decision === 'APPROVED'
          ? 'Quotation approved! An invoice has been generated in your Billing tab.'
          : 'Quotation declined.'
      );
      router.refresh();
    }
  };

  return (
    <div className="row">
      <div className="col-lg-3">
        <div className="dg-portal-nav">
          <button type="button" className={tab === 'overview' ? 'active' : ''} onClick={() => setTab('overview')}>
            Overview
          </button>
          <button type="button" className={tab === 'company' ? 'active' : ''} onClick={() => setTab('company')}>
            Company &amp; Verification
          </button>
          <button type="button" className={tab === 'jobs' ? 'active' : ''} onClick={() => setTab('jobs')}>
            My Vacancies <span>{initial.jobs.length}</span>
          </button>
          <button type="button" className={tab === 'shortlists' ? 'active' : ''} onClick={() => setTab('shortlists')}>
            Approved Shortlists <span>{initial.shortlists.length}</span>
          </button>
          <button type="button" className={tab === 'recruitment' ? 'active' : ''} onClick={() => setTab('recruitment')}>
            Managed Recruitment <span>{initial.recruitmentRequests.length}</span>
          </button>
          <button type="button" className={tab === 'billing' ? 'active' : ''} onClick={() => setTab('billing')}>
            Invoices &amp; Billing <span>{initial.invoices.length}</span>
          </button>
          <Link href="/employer/jobs/new" className="btn btn-primary btn-block text-white mt-2">
            + Post a Vacancy
          </Link>
        </div>
      </div>

      <div className="col-lg-9">
        {msg && <div className="alert alert-info">{msg}</div>}

        {initial.employer.verificationStatus !== 'VERIFIED' && (
          <div className="alert alert-warning">
            <strong>Verification Status: {initial.employer.verificationStatus}.</strong> Upload your CAC certificate or
            official organisation registration in <em>Company &amp; Verification</em> to earn your Verified Employer
            badge.
          </div>
        )}

        {tab === 'overview' && (
          <div className="row">
            <div className="col-md-4 mb-3">
              <div className="dg-kpi-card">
                <div className="dg-kpi-label">Verification Status</div>
                <div className="dg-kpi-value" style={{ fontSize: '22px' }}>
                  {initial.employer.verificationStatus}
                </div>
              </div>
            </div>
            <div className="col-md-4 mb-3">
              <div className="dg-kpi-card amber">
                <div className="dg-kpi-label">Submitted Vacancies</div>
                <div className="dg-kpi-value">{initial.jobs.length}</div>
              </div>
            </div>
            <div className="col-md-4 mb-3">
              <div className="dg-kpi-card green">
                <div className="dg-kpi-label">Derech Approved Shortlists</div>
                <div className="dg-kpi-value">{initial.shortlists.length}</div>
              </div>
            </div>
          </div>
        )}

        {tab === 'company' && (
          <form onSubmit={saveCompany} className="dg-panel-card">
            <h4 className="text-dark mb-3">Company Profile &amp; Verification</h4>
            <div className="row">
              <div className="col-md-6 form-group">
                <label className="small font-weight-bold text-dark">Company / Organisation Name</label>
                <input className="form-control dg-compact-control" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
              </div>
              <div className="col-md-6 form-group">
                <label className="small font-weight-bold text-dark">CAC / Registration Number</label>
                <input className="form-control dg-compact-control" placeholder="RC1234567" value={cacNumber} onChange={(e) => setCacNumber(e.target.value)} />
              </div>
              <div className="col-md-6 form-group">
                <label className="small font-weight-bold text-dark">Industry</label>
                <input className="form-control dg-compact-control" value={industry} onChange={(e) => setIndustry(e.target.value)} />
              </div>
              <div className="col-md-6 form-group">
                <label className="small font-weight-bold text-dark">Company Size</label>
                <input className="form-control dg-compact-control" placeholder="11-50 employees" value={companySize} onChange={(e) => setCompanySize(e.target.value)} />
              </div>
              <div className="col-md-4 form-group">
                <label className="small font-weight-bold text-dark">Website</label>
                <input className="form-control dg-compact-control" value={website} onChange={(e) => setWebsite(e.target.value)} />
              </div>
              <div className="col-md-4 form-group">
                <label className="small font-weight-bold text-dark">State</label>
                <input className="form-control dg-compact-control" value={state} onChange={(e) => setState(e.target.value)} />
              </div>
              <div className="col-md-4 form-group">
                <label className="small font-weight-bold text-dark">City</label>
                <input className="form-control dg-compact-control" value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
              <div className="col-md-12 form-group">
                <label className="small font-weight-bold text-dark">Company Description</label>
                <textarea rows={3} className="form-control" value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>
              <div className="col-md-12 form-group border p-3 rounded bg-light">
                <label className="small font-weight-bold text-dark d-block">
                  Upload CAC Certificate / Business Registration Document (PDF/PNG/JPG)
                </label>
                <input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={uploadVerificationDoc} />
                {verDocId && <small className="text-success d-block mt-1">Verification document attached.</small>}
              </div>
            </div>
            <button type="submit" className="btn btn-primary px-4 py-2">
              Save Company Profile
            </button>
          </form>
        )}

        {tab === 'jobs' && (
          <div className="dg-panel-card">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h4 className="text-dark mb-0">Your Vacancies</h4>
              <Link href="/employer/jobs/new" className="btn btn-primary btn-sm">
                Post New Vacancy
              </Link>
            </div>
            <div className="table-responsive">
              <table className="table dg-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Status</th>
                    <th>Deadline</th>
                    <th>Approved Shortlist</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {initial.jobs.map((j) => (
                    <tr key={j.id}>
                      <td className="font-weight-bold">{j.title}</td>
                      <td>
                        <span className="dg-badge dg-badge-verified">{j.approvalStatus}</span>
                      </td>
                      <td>{new Date(j.applicationDeadline).toLocaleDateString('en-NG')}</td>
                      <td>{j.sharedCount}</td>
                      <td>
                        <div className="d-flex" style={{ gap: '6px' }}>
                          {j.approvalStatus === 'APPROVED' && (
                            <button type="button" onClick={() => updateJobStatus(j.id, 'PAUSED')} className="btn btn-sm btn-outline-warning">
                              Pause
                            </button>
                          )}
                          {j.approvalStatus !== 'CLOSED' && (
                            <button type="button" onClick={() => updateJobStatus(j.id, 'CLOSED')} className="btn btn-sm btn-outline-danger">
                              Close
                            </button>
                          )}
                          {j.approvalStatus === 'DRAFT' && (
                            <button type="button" onClick={() => updateJobStatus(j.id, 'PENDING_APPROVAL')} className="btn btn-sm btn-primary">
                              Submit for Approval
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'shortlists' && (
          <div className="dg-panel-card">
            <h4 className="text-dark mb-2">Derech Global Pre-Screened Candidate Shortlists</h4>
            <p className="small text-muted mb-4">
              For quality and NDPA privacy compliance, applications are screened centrally by Derech Global first. Only
              consent-confirmed shortlisted candidates approved for your review appear here.
            </p>
            {initial.shortlists.length === 0 ? (
              <p className="text-muted">No shortlisted candidates shared yet.</p>
            ) : (
              initial.shortlists.map((s) => (
                <div key={s.id} className="border rounded p-3 mb-3">
                  <div className="d-flex flex-wrap justify-content-between align-items-start">
                    <div>
                      <strong className="text-dark">{s.candidateName}</strong> ({s.candidateEmail})
                      <div className="small text-muted">
                        Role: <strong>{s.jobTitle}</strong> &bull; {s.candidateLocation}
                        {s.internalRating ? ` • Derech Screening Score: ${s.internalRating}/5` : ''}
                      </div>
                      {s.candidateHeadline && <div className="small mt-1">{s.candidateHeadline}</div>}
                    </div>
                    <div className="d-flex align-items-center mt-2 mt-md-0" style={{ gap: '8px' }}>
                      {s.cvFileId && (
                        <a href={`/api/files/${s.cvFileId}`} className="btn btn-sm btn-outline-primary">
                          Download Authorised CV
                        </a>
                      )}
                      <select
                        className="form-control dg-compact-control"
                        value={s.employerStage || 'NEW_SHORTLIST'}
                        onChange={(e) => updateShortlistStage(s.id, e.target.value)}
                      >
                        <option value="NEW_SHORTLIST">Shortlisted</option>
                        <option value="INTERVIEW_SCHEDULED">Interview Stage</option>
                        <option value="ASSESSMENT_STAGE">Assessment Stage</option>
                        <option value="SELECTED">Selected / Hired</option>
                        <option value="NOT_SELECTED">Not Selected</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'recruitment' && (
          <div className="dg-panel-card">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h4 className="text-dark mb-0">Managed Recruitment &amp; Quotations</h4>
              <Link href="/recruitment-solutions/request" className="btn btn-primary btn-sm">
                New Recruitment Request
              </Link>
            </div>
            {initial.recruitmentRequests.map((r) => (
              <div key={r.id} className="border rounded p-3 mb-3">
                <div className="d-flex justify-content-between">
                  <strong>
                    {r.requestNumber} — {r.roleTitle}
                  </strong>
                  <span className="dg-badge dg-badge-verified">{r.status}</span>
                </div>
                {r.quotations.map((q) => (
                  <div key={q.id} className="bg-light p-3 rounded mt-3">
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <strong>Quotation {q.quoteNumber}</strong> —{' '}
                        <span className="text-primary font-weight-bold">{formatNgn(q.totalNgn)}</span> ({q.status})
                        <div className="small text-muted mt-1">{q.terms}</div>
                      </div>
                      {q.status === 'SENT' && (
                        <div className="d-flex" style={{ gap: '6px' }}>
                          <button type="button" onClick={() => respondToQuote(q.id, 'APPROVED')} className="btn btn-sm btn-success">
                            Approve &amp; Generate Invoice
                          </button>
                          <button type="button" onClick={() => respondToQuote(q.id, 'DECLINED')} className="btn btn-sm btn-outline-danger">
                            Decline
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {tab === 'billing' && (
          <div className="dg-panel-card">
            <h4 className="text-dark mb-3">Invoices &amp; Payment Records</h4>
            <div className="table-responsive">
              <table className="table dg-table">
                <thead>
                  <tr>
                    <th>Invoice #</th>
                    <th>Description</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {initial.invoices.map((inv) => (
                    <tr key={inv.id}>
                      <td className="font-weight-bold">{inv.invoiceNumber}</td>
                      <td>{inv.description}</td>
                      <td>{formatNgn(inv.amountNgn)}</td>
                      <td>
                        <span className={`dg-badge ${inv.status === 'PAID' ? 'dg-badge-success' : 'dg-badge-featured'}`}>
                          {inv.status}
                        </span>
                      </td>
                      <td>{new Date(inv.createdAt).toLocaleDateString('en-NG')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
