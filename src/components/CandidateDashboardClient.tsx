'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { formatNgn } from '@/lib/settings-client';

interface CandidateData {
  user: { fullName: string; email: string; phone: string | null };
  profile: {
    id: string;
    headline: string | null;
    bio: string | null;
    country: string;
    state: string;
    city: string | null;
    highestQualification: string | null;
    yearsExperience: number;
    skills: string[];
    preferredLocations: string[];
    preferredTypes: string[];
    professionalLinks: { linkedin?: string; portfolio?: string };
    cvFileId: string | null;
    profileCompletionPct: number;
    shareConsentGiven: boolean;
  };
  applications: Array<{
    id: string;
    statusKey: string;
    createdAt: string;
    job: { slug: string; title: string; employerDisplayName: string; locationDisplay: string };
  }>;
  savedJobs: Array<{
    job: { id: string; slug: string; title: string; employerDisplayName: string; locationDisplay: string };
  }>;
  orders: Array<{
    id: string;
    orderNumber: string;
    serviceTitle: string;
    totalAmountNgn: number;
    paymentStatus: string;
    orderStatus: string;
    deliverableFileId: string | null;
    createdAt: string;
  }>;
  alerts: Array<{ id: string; keywords: string | null; location: string | null; frequency: string }>;
  notifications: Array<{ id: string; title: string; message: string; createdAt: string }>;
}

export function CandidateDashboardClient({ initial }: { initial: CandidateData }) {
  const [tab, setTab] = useState<'overview' | 'profile' | 'applications' | 'saved' | 'orders' | 'alerts' | 'privacy'>('overview');
  const [fullName, setFullName] = useState(initial.user.fullName);
  const [phone, setPhone] = useState(initial.user.phone || '');
  const [headline, setHeadline] = useState(initial.profile.headline || '');
  const [bio, setBio] = useState(initial.profile.bio || '');
  const [country, setCountry] = useState(initial.profile.country || 'Nigeria');
  const [state, setState] = useState(initial.profile.state || 'Lagos');
  const [city, setCity] = useState(initial.profile.city || '');
  const [highestQualification, setHighestQualification] = useState(initial.profile.highestQualification || '');
  const [yearsExperience, setYearsExperience] = useState(initial.profile.yearsExperience || 0);
  const [skillsCsv, setSkillsCsv] = useState((initial.profile.skills || []).join(', '));
  const [prefLocCsv, setPrefLocCsv] = useState((initial.profile.preferredLocations || []).join(', '));
  const [linkedinUrl, setLinkedinUrl] = useState(initial.profile.professionalLinks?.linkedin || '');
  const [cvFileId, setCvFileId] = useState(initial.profile.cvFileId);
  const [completionPct, setCompletionPct] = useState(initial.profile.profileCompletionPct);
  const [shareConsent, setShareConsent] = useState(initial.profile.shareConsentGiven);

  const [alertKeywords, setAlertKeywords] = useState('');
  const [alertLocation, setAlertLocation] = useState('Lagos');
  const [deletionReason, setDeletionReason] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    const res = await fetch('/api/candidate/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName,
        phone,
        headline,
        bio,
        country,
        state,
        city,
        highestQualification,
        yearsExperience,
        skills: skillsCsv.split(',').map((s) => s.trim()).filter(Boolean),
        preferredLocations: prefLocCsv.split(',').map((s) => s.trim()).filter(Boolean),
        professionalLinks: { linkedin: linkedinUrl },
        cvFileId,
        shareConsentGiven: shareConsent,
      }),
    });
    const data = await res.json();
    setSaving(false);
    if (res.ok) {
      setCompletionPct(data.profile.profileCompletionPct);
      setMsg('Profile updated successfully.');
    } else {
      setMsg(data.error || 'Could not update profile.');
    }
  };

  const uploadCv = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMsg('Uploading CV privately...');
    const fd = new FormData();
    fd.append('file', file);
    fd.append('entityType', 'CANDIDATE_CV');
    const res = await fetch('/api/files/upload', { method: 'POST', body: fd });
    const data = await res.json();
    if (res.ok && data.file) {
      setCvFileId(data.file.id);
      await fetch('/api/candidate/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cvFileId: data.file.id }),
      });
      setMsg(`CV uploaded securely: ${data.file.originalName}`);
    } else {
      setMsg(data.error || 'Upload failed.');
    }
  };

  const createAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/candidate/privacy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'create_alert', keywords: alertKeywords, location: alertLocation }),
    });
    if (res.ok) {
      setAlertKeywords('');
      setMsg('Job alert saved!');
    }
  };

  const requestDeletion = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/candidate/privacy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'request_deletion', reason: deletionReason }),
    });
    if (res.ok) {
      setDeletionReason('');
      setMsg('NDPA Profile Deletion Request submitted to Derech Global’s Data Protection Desk.');
    }
  };

  return (
    <div className="row">
      <div className="col-lg-3">
        <div className="dg-portal-nav">
          <button type="button" className={tab === 'overview' ? 'active' : ''} onClick={() => setTab('overview')}>
            Overview <span>&rarr;</span>
          </button>
          <button type="button" className={tab === 'profile' ? 'active' : ''} onClick={() => setTab('profile')}>
            Profile &amp; CV Vault <span>{completionPct}%</span>
          </button>
          <button type="button" className={tab === 'applications' ? 'active' : ''} onClick={() => setTab('applications')}>
            My Applications <span>{initial.applications.length}</span>
          </button>
          <button type="button" className={tab === 'saved' ? 'active' : ''} onClick={() => setTab('saved')}>
            Saved Jobs <span>{initial.savedJobs.length}</span>
          </button>
          <button type="button" className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}>
            Career Service Orders <span>{initial.orders.length}</span>
          </button>
          <button type="button" className={tab === 'alerts' ? 'active' : ''} onClick={() => setTab('alerts')}>
            Job Alerts <span>{initial.alerts.length}</span>
          </button>
          <button type="button" className={tab === 'privacy' ? 'active' : ''} onClick={() => setTab('privacy')}>
            NDPA Privacy &amp; Delete
          </button>
        </div>
      </div>

      <div className="col-lg-9">
        {msg && <div className="alert alert-info">{msg}</div>}

        {tab === 'overview' && (
          <>
            <div className="row mb-4">
              <div className="col-md-4 mb-3">
                <div className="dg-kpi-card">
                  <div className="dg-kpi-label">Profile Completion</div>
                  <div className="dg-kpi-value">{completionPct}%</div>
                  <div className="dg-progress-track mt-2">
                    <div className="dg-progress-fill" style={{ width: `${completionPct}%` }} />
                  </div>
                </div>
              </div>
              <div className="col-md-4 mb-3">
                <div className="dg-kpi-card amber">
                  <div className="dg-kpi-label">Active Applications</div>
                  <div className="dg-kpi-value">{initial.applications.length}</div>
                </div>
              </div>
              <div className="col-md-4 mb-3">
                <div className="dg-kpi-card green">
                  <div className="dg-kpi-label">Career Service Orders</div>
                  <div className="dg-kpi-value">{initial.orders.length}</div>
                </div>
              </div>
            </div>

            <div className="dg-panel-card">
              <h4 className="text-dark mb-3">Recent Notifications</h4>
              {initial.notifications.length === 0 ? (
                <p className="text-muted mb-0">No notifications yet. Start applying for verified jobs!</p>
              ) : (
                initial.notifications.map((n) => (
                  <div key={n.id} className="pb-2 mb-2 border-bottom">
                    <strong className="text-dark">{n.title}</strong>
                    <div className="small text-muted">{n.message}</div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {tab === 'profile' && (
          <form onSubmit={saveProfile} className="dg-panel-card">
            <h4 className="text-dark mb-3">Candidate Profile &amp; Private CV Vault</h4>
            <div className="row">
              <div className="col-md-6 form-group">
                <label className="small font-weight-bold text-dark">Full Name</label>
                <input className="form-control dg-compact-control" value={fullName} onChange={(e) => setFullName(e.target.value)} />
              </div>
              <div className="col-md-6 form-group">
                <label className="small font-weight-bold text-dark">Phone</label>
                <input className="form-control dg-compact-control" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div className="col-md-12 form-group">
                <label className="small font-weight-bold text-dark">Professional Headline</label>
                <input className="form-control dg-compact-control" placeholder="e.g. Chartered Accountant | IFRS & Tax Specialist" value={headline} onChange={(e) => setHeadline(e.target.value)} />
              </div>
              <div className="col-md-4 form-group">
                <label className="small font-weight-bold text-dark">Country</label>
                <input className="form-control dg-compact-control" value={country} onChange={(e) => setCountry(e.target.value)} />
              </div>
              <div className="col-md-4 form-group">
                <label className="small font-weight-bold text-dark">State</label>
                <input className="form-control dg-compact-control" value={state} onChange={(e) => setState(e.target.value)} />
              </div>
              <div className="col-md-4 form-group">
                <label className="small font-weight-bold text-dark">City</label>
                <input className="form-control dg-compact-control" value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
              <div className="col-md-6 form-group">
                <label className="small font-weight-bold text-dark">Highest Qualification</label>
                <input className="form-control dg-compact-control" placeholder="BSc / HND / MSc / MBA" value={highestQualification} onChange={(e) => setHighestQualification(e.target.value)} />
              </div>
              <div className="col-md-6 form-group">
                <label className="small font-weight-bold text-dark">Years of Experience</label>
                <input type="number" min={0} className="form-control dg-compact-control" value={yearsExperience} onChange={(e) => setYearsExperience(Number(e.target.value))} />
              </div>
              <div className="col-md-6 form-group">
                <label className="small font-weight-bold text-dark">Key Skills (comma-separated)</label>
                <input className="form-control dg-compact-control" placeholder="Excel, Financial Modeling, Python" value={skillsCsv} onChange={(e) => setSkillsCsv(e.target.value)} />
              </div>
              <div className="col-md-6 form-group">
                <label className="small font-weight-bold text-dark">Preferred Locations (comma-separated)</label>
                <input className="form-control dg-compact-control" placeholder="Lagos, Abuja, Remote" value={prefLocCsv} onChange={(e) => setPrefLocCsv(e.target.value)} />
              </div>
              <div className="col-md-12 form-group">
                <label className="small font-weight-bold text-dark">LinkedIn Profile URL</label>
                <input className="form-control dg-compact-control" placeholder="https://linkedin.com/in/..." value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} />
              </div>
              <div className="col-md-12 form-group">
                <label className="small font-weight-bold text-dark">Professional Summary / Bio</label>
                <textarea rows={3} className="form-control" value={bio} onChange={(e) => setBio(e.target.value)} />
              </div>
              <div className="col-md-12 form-group border p-3 rounded bg-light">
                <label className="small font-weight-bold text-dark d-block">Private CV Document (PDF/DOC/DOCX, max 5MB)</label>
                <input type="file" accept=".pdf,.doc,.docx" onChange={uploadCv} />
                {cvFileId && (
                  <div className="mt-2">
                    <a href={`/api/files/${cvFileId}`} className="btn btn-sm btn-outline-primary">
                      Download My Stored CV
                    </a>
                  </div>
                )}
              </div>
            </div>
            <button type="submit" disabled={saving} className="btn btn-primary px-4 py-2">
              {saving ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </form>
        )}

        {tab === 'applications' && (
          <div className="dg-panel-card">
            <h4 className="text-dark mb-3">Submitted Applications &amp; Status Tracker</h4>
            {initial.applications.length === 0 ? (
              <p>
                No applications submitted yet. <Link href="/jobs">Browse verified jobs &rarr;</Link>
              </p>
            ) : (
              <div className="table-responsive">
                <table className="table dg-table">
                  <thead>
                    <tr>
                      <th>Vacancy</th>
                      <th>Employer</th>
                      <th>Status</th>
                      <th>Date Applied</th>
                    </tr>
                  </thead>
                  <tbody>
                    {initial.applications.map((a) => (
                      <tr key={a.id}>
                        <td>
                          <Link href={`/jobs/${a.job.slug}`} className="font-weight-bold">
                            {a.job.title}
                          </Link>
                        </td>
                        <td>{a.job.employerDisplayName}</td>
                        <td>
                          <span className="dg-badge dg-badge-verified">{a.statusKey.replace(/_/g, ' ')}</span>
                        </td>
                        <td>{new Date(a.createdAt).toLocaleDateString('en-NG')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'saved' && (
          <div className="dg-panel-card">
            <h4 className="text-dark mb-3">Saved Vacancies</h4>
            {initial.savedJobs.length === 0 ? (
              <p className="text-muted">No saved vacancies yet.</p>
            ) : (
              initial.savedJobs.map(({ job }) => (
                <div key={job.id} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                  <div>
                    <Link href={`/jobs/${job.slug}`} className="font-weight-bold text-dark">
                      {job.title}
                    </Link>
                    <div className="small text-muted">
                      {job.employerDisplayName} &bull; {job.locationDisplay}
                    </div>
                  </div>
                  <Link href={`/jobs/${job.slug}`} className="btn btn-sm btn-primary">
                    View &amp; Apply
                  </Link>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'orders' && (
          <div className="dg-panel-card">
            <h4 className="text-dark mb-3">Career Service Orders &amp; Deliverables</h4>
            {initial.orders.length === 0 ? (
              <p>
                No career service orders yet. <Link href="/services">Explore CV &amp; LinkedIn services &rarr;</Link>
              </p>
            ) : (
              <div className="table-responsive">
                <table className="table dg-table">
                  <thead>
                    <tr>
                      <th>Order #</th>
                      <th>Service</th>
                      <th>Amount</th>
                      <th>Payment</th>
                      <th>Progress</th>
                      <th>Deliverable</th>
                    </tr>
                  </thead>
                  <tbody>
                    {initial.orders.map((o) => (
                      <tr key={o.id}>
                        <td className="font-weight-bold">{o.orderNumber}</td>
                        <td>{o.serviceTitle}</td>
                        <td>{formatNgn(o.totalAmountNgn)}</td>
                        <td>
                          <span className={`dg-badge ${o.paymentStatus === 'PAID' ? 'dg-badge-success' : 'dg-badge-featured'}`}>
                            {o.paymentStatus}
                          </span>
                        </td>
                        <td>{o.orderStatus.replace(/_/g, ' ')}</td>
                        <td>
                          {o.deliverableFileId ? (
                            <a href={`/api/files/${o.deliverableFileId}`} className="btn btn-sm btn-success">
                              Download Final File
                            </a>
                          ) : (
                            <span className="small text-muted">In preparation</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'alerts' && (
          <div className="dg-panel-card">
            <h4 className="text-dark mb-3">Job Alerts</h4>
            <form onSubmit={createAlert} className="row mb-4">
              <div className="col-md-5 form-group">
                <input className="form-control dg-compact-control" placeholder="Keywords (e.g. Finance, Remote)" value={alertKeywords} onChange={(e) => setAlertKeywords(e.target.value)} />
              </div>
              <div className="col-md-4 form-group">
                <input className="form-control dg-compact-control" placeholder="Location" value={alertLocation} onChange={(e) => setAlertLocation(e.target.value)} />
              </div>
              <div className="col-md-3 form-group">
                <button type="submit" className="btn btn-primary btn-block py-2">
                  Save Alert
                </button>
              </div>
            </form>
            {initial.alerts.map((a) => (
              <div key={a.id} className="small py-2 border-bottom">
                <strong>{a.keywords || 'All Roles'}</strong> — {a.location || 'Any Location'} ({a.frequency})
              </div>
            ))}
          </div>
        )}

        {tab === 'privacy' && (
          <div className="dg-panel-card">
            <h4 className="text-dark mb-3">NDPA 2023 Data Privacy &amp; Account Controls</h4>
            <div className="form-check mb-4">
              <input
                id="share-consent"
                type="checkbox"
                className="form-check-input"
                checked={shareConsent}
                onChange={(e) => setShareConsent(e.target.checked)}
              />
              <label htmlFor="share-consent" className="form-check-label text-dark">
                Allow Derech Global to share my shortlisted profile with verified employers when I apply for their
                vacancies.
              </label>
            </div>
            <div className="mb-4">
              <a href="/api/candidate/privacy" className="btn btn-outline-primary btn-sm">
                Download My Personal Data (JSON Export)
              </a>
            </div>
            <hr />
            <h5 className="text-danger">Request Profile Deletion</h5>
            <form onSubmit={requestDeletion}>
              <div className="form-group">
                <textarea
                  rows={3}
                  className="form-control"
                  placeholder="Optional reason for account & data erasure request..."
                  value={deletionReason}
                  onChange={(e) => setDeletionReason(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-danger btn-sm px-4 py-2">
                Submit NDPA Deletion Request
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
