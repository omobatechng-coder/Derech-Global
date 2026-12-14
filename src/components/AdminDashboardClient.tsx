'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatNgn } from '@/lib/settings-client';

/* eslint-disable @typescript-eslint/no-explicit-any */
export function AdminDashboardClient({ data }: { data: any }) {
  const router = useRouter();
  const [tab, setTab] = useState<string>('overview');
  const [banner, setBanner] = useState<{ type: 'info' | 'danger' | 'success'; text: string } | null>(null);

  // Settings state
  const [settingsMap, setSettingsMap] = useState<Record<string, string>>(() => {
    const m: Record<string, string> = {};
    for (const s of data.settings) m[s.key] = s.value;
    return m;
  });

  // New/Edit Service state
  const [srvForm, setSrvForm] = useState({
    id: '',
    title: '',
    category: 'CV Writing',
    priceNgn: 25000,
    priceUsd: 25,
    deliveryDays: 3,
    shortDescription: '',
    description: '',
    targetAudience: 'Job seekers and professionals',
    isFeatured: false,
    isActive: true,
  });

  // New/Edit CMS Page state
  const [pageForm, setPageForm] = useState({
    id: '',
    slug: '',
    title: '',
    subtitle: '',
    contentHtml: '',
    isPublished: true,
    showInFooter: false,
  });

  // New Blog Post state
  const [postForm, setPostForm] = useState({
    title: '',
    category: 'Career Advice',
    excerpt: '',
    contentHtml: '',
  });

  // New Verified Testimonial state
  const [testForm, setTestForm] = useState({
    clientName: '',
    clientRole: '',
    company: '',
    content: '',
  });

  // New Staff account state
  const [staffForm, setStaffForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    roleKey: 'RECRUITMENT_OFFICER',
  });

  // Discount code state
  const [discForm, setDiscForm] = useState({ code: '', discountType: 'PERCENT', value: 10 });

  // Quotation state
  const [quoteAmounts, setQuoteAmounts] = useState<Record<string, string>>({});
  const [quoteTerms, setQuoteTerms] = useState<Record<string, string>>({});

  // ATS screening notes/ratings state
  const [atsRatings, setAtsRatings] = useState<Record<string, number>>({});
  const [atsNotes, setAtsNotes] = useState<Record<string, string>>({});

  // 2FA setup state
  const [twoFaQr, setTwoFaQr] = useState<{ secret: string; qrDataUrl: string } | null>(null);
  const [twoFaCode, setTwoFaCode] = useState('');

  const callAdmin = async (action: string, payload: Record<string, unknown>, successMsg: string) => {
    setBanner(null);
    const res = await fetch('/api/admin/manage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, payload }),
    });
    const out = await res.json();
    if (!res.ok) {
      setBanner({ type: 'danger', text: out.error || 'Action failed.' });
      return false;
    }
    setBanner({ type: 'success', text: successMsg });
    router.refresh();
    return true;
  };

  const uploadDeliverable = async (orderId: string, file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('entityType', 'SERVICE_DELIVERABLE');
    fd.append('entityId', orderId);
    const res = await fetch('/api/files/upload', { method: 'POST', body: fd });
    const out = await res.json();
    if (!res.ok) {
      setBanner({ type: 'danger', text: out.error || 'Deliverable upload failed.' });
      return;
    }
    await callAdmin(
      'update_order',
      { id: orderId, deliverableFileId: out.file.id, orderStatus: 'COMPLETED' },
      `Uploaded final deliverable (${out.file.originalName}) and marked order COMPLETED.`
    );
  };

  const syncFeed = async (feedId: string) => {
    setBanner({ type: 'info', text: 'Syncing authorised job API into moderation queue...' });
    const res = await fetch('/api/admin/feeds/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ feedId }),
    });
    const out = await res.json();
    if (res.ok) {
      setBanner({ type: 'success', text: `Imported ${out.imported} listing(s) into Pending Moderation Queue.` });
      router.refresh();
    } else {
      setBanner({ type: 'danger', text: out.error || 'Feed sync failed.' });
    }
  };

  const start2faSetup = async () => {
    const res = await fetch('/api/auth/2fa');
    const out = await res.json();
    if (res.ok) setTwoFaQr({ secret: out.secret, qrDataUrl: out.qrDataUrl });
  };

  const confirm2fa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!twoFaQr) return;
    const res = await fetch('/api/auth/2fa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret: twoFaQr.secret, code: twoFaCode }),
    });
    const out = await res.json();
    if (res.ok) {
      setTwoFaQr(null);
      setTwoFaCode('');
      setBanner({ type: 'success', text: 'Two-Factor Authentication enabled!' });
      router.refresh();
    } else {
      setBanner({ type: 'danger', text: out.error || 'Invalid 2FA code.' });
    }
  };

  const navTabs = [
    { key: 'overview', label: 'Analytics & BI' },
    { key: 'ats', label: `Central ATS (${data.applications.length})` },
    { key: 'jobs', label: `Jobs & Feeds (${data.jobs.length})` },
    { key: 'employers', label: `Employers (${data.employers.length})` },
    { key: 'services', label: `Career Services (${data.services.length})` },
    { key: 'orders', label: `Service Orders (${data.orders.length})` },
    { key: 'recruitment', label: `Managed Recruitment (${data.recruitmentRequests.length})` },
    { key: 'finance', label: `Finance & Pricing (${data.invoices.length})` },
    { key: 'cms', label: `CMS, Blog & Reviews` },
    { key: 'settings', label: `Settings & WhatsApp` },
    { key: 'governance', label: `Staff, RBAC, 2FA & Logs` },
    { key: 'trash', label: `Trash & NDPA (${data.trashCount})` },
  ];

  return (
    <div className="row">
      <div className="col-lg-3">
        <div className="dg-portal-nav">
          <div className="px-2 pb-2 mb-2 border-bottom">
            <div className="small text-muted">Signed in as</div>
            <strong className="text-dark d-block">{data.actor.fullName}</strong>
            <span className="dg-badge dg-badge-verified mt-1">{data.actor.roleName}</span>
          </div>
          {navTabs.map((t) => (
            <button key={t.key} type="button" className={tab === t.key ? 'active' : ''} onClick={() => setTab(t.key)}>
              <span>{t.label}</span>
            </button>
          ))}
          <Link href="/employer/jobs/new" className="btn btn-primary btn-block text-white mt-2">
            + Add Verified Vacancy
          </Link>
        </div>
      </div>

      <div className="col-lg-9">
        {banner && <div className={`alert alert-${banner.type}`}>{banner.text}</div>}

        {/* 1. ANALYTICS & BUSINESS INTELLIGENCE */}
        {tab === 'overview' && (
          <>
            <div className="row mb-4">
              <div className="col-md-3 mb-3">
                <div className="dg-kpi-card green">
                  <div className="dg-kpi-label">Paid Revenue</div>
                  <div className="dg-kpi-value">{formatNgn(data.kpis.paidRevenueNgn)}</div>
                </div>
              </div>
              <div className="col-md-3 mb-3">
                <div className="dg-kpi-card amber">
                  <div className="dg-kpi-label">Unpaid Invoices</div>
                  <div className="dg-kpi-value">{formatNgn(data.kpis.unpaidRevenueNgn)}</div>
                </div>
              </div>
              <div className="col-md-3 mb-3">
                <div className="dg-kpi-card">
                  <div className="dg-kpi-label">Live Verified Jobs</div>
                  <div className="dg-kpi-value">{data.kpis.liveJobs}</div>
                </div>
              </div>
              <div className="col-md-3 mb-3">
                <div className="dg-kpi-card">
                  <div className="dg-kpi-label">WhatsApp Clicks</div>
                  <div className="dg-kpi-value">{data.kpis.whatsappClicks}</div>
                </div>
              </div>
            </div>

            <div className="row mb-4">
              <div className="col-md-6 mb-3">
                <div className="dg-panel-card h-100">
                  <h5 className="text-dark mb-3">Platform Funnel Metrics</h5>
                  <ul className="list-unstyled mb-0">
                    <li className="d-flex justify-content-between py-2 border-bottom">
                      <span>Pending Job Approvals</span>
                      <strong>{data.kpis.pendingJobs}</strong>
                    </li>
                    <li className="d-flex justify-content-between py-2 border-bottom">
                      <span>Registered Candidates</span>
                      <strong>{data.kpis.candidates}</strong>
                    </li>
                    <li className="d-flex justify-content-between py-2 border-bottom">
                      <span>Registered Employers ({data.kpis.verifiedEmployers} Verified)</span>
                      <strong>{data.employers.length}</strong>
                    </li>
                    <li className="d-flex justify-content-between py-2 border-bottom">
                      <span>Applications in Central Screening</span>
                      <strong>{data.applications.length}</strong>
                    </li>
                    <li className="d-flex justify-content-between py-2">
                      <span>Open Scam Reports</span>
                      <strong className="text-danger">{data.scamReports.filter((r: any) => r.status === 'OPEN').length}</strong>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="col-md-6 mb-3">
                <div className="dg-panel-card h-100">
                  <h5 className="text-dark mb-3">WhatsApp Enquiry Attribution</h5>
                  {data.whatsappByLocation.length === 0 ? (
                    <p className="small text-muted">No WhatsApp button clicks recorded yet.</p>
                  ) : (
                    data.whatsappByLocation.map((w: any) => (
                      <div key={w.buttonLocation} className="d-flex justify-content-between py-1 border-bottom small">
                        <span>{w.buttonLocation}</span>
                        <strong>{w._count} click(s)</strong>
                      </div>
                    ))
                  )}
                  <hr />
                  <h6 className="text-dark">Export BI Reports (CSV)</h6>
                  <div className="d-flex flex-wrap" style={{ gap: '8px' }}>
                    <a href="/api/admin/export?type=revenue" className="btn btn-sm btn-outline-primary">Revenue CSV</a>
                    <a href="/api/admin/export?type=orders" className="btn btn-sm btn-outline-primary">Orders CSV</a>
                    <a href="/api/admin/export?type=applications" className="btn btn-sm btn-outline-primary">ATS CSV</a>
                    <a href="/api/admin/export?type=whatsapp" className="btn btn-sm btn-outline-success">WhatsApp CSV</a>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* 2. CENTRAL ATS SCREENING & SHORTLIST SHARING */}
        {tab === 'ats' && (
          <div className="dg-panel-card">
            <h4 className="text-dark mb-2">Central Recruitment Screening Desk (ATS)</h4>
            <p className="small text-muted mb-4">
              Every candidate application enters here first. Rate candidates, record private notes, update stages, and
              share verified shortlists with authorised employers only when ready.
            </p>
            {data.applications.length === 0 ? (
              <p className="text-muted">No applications received yet.</p>
            ) : (
              data.applications.map((a: any) => (
                <div key={a.id} className="border rounded p-3 mb-3">
                  <div className="d-flex flex-wrap justify-content-between mb-2">
                    <div>
                      <strong className="text-dark">{a.candidateName}</strong> ({a.candidateEmail}) &rarr;{' '}
                      <strong>{a.jobTitle}</strong> ({a.employerName})
                      <div className="small text-muted">
                        Status: <span className="dg-badge dg-badge-verified">{a.statusKey.replace(/_/g, ' ')}</span>{' '}
                        &bull; Employer Access:{' '}
                        <strong className={a.sharedWithEmployer ? 'text-success' : 'text-warning'}>
                          {a.sharedWithEmployer ? 'SHARED WITH EMPLOYER' : 'INTERNAL ONLY'}
                        </strong>
                      </div>
                    </div>
                    <div>
                      {a.cvFileId && (
                        <a href={`/api/files/${a.cvFileId}`} className="btn btn-sm btn-outline-primary">
                          Download CV
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="row align-items-end mt-2">
                    <div className="col-md-3 form-group mb-2">
                      <label className="small mb-1">Stage</label>
                      <select
                        defaultValue={a.statusKey}
                        className="form-control dg-compact-control"
                        onChange={(e) =>
                          callAdmin('screen_application', { id: a.id, statusKey: e.target.value }, 'Application stage updated.')
                        }
                      >
                        {data.statuses.map((st: any) => (
                          <option key={st.key} value={st.key}>{st.label}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-2 form-group mb-2">
                      <label className="small mb-1">Rating (1-5)</label>
                      <input
                        type="number"
                        min={1}
                        max={5}
                        defaultValue={a.internalRating || ''}
                        className="form-control dg-compact-control"
                        onChange={(e) => setAtsRatings({ ...atsRatings, [a.id]: Number(e.target.value) })}
                      />
                    </div>
                    <div className="col-md-4 form-group mb-2">
                      <label className="small mb-1">Internal Note</label>
                      <input
                        className="form-control dg-compact-control"
                        placeholder="Add private screening note..."
                        value={atsNotes[a.id] || ''}
                        onChange={(e) => setAtsNotes({ ...atsNotes, [a.id]: e.target.value })}
                      />
                    </div>
                    <div className="col-md-3 form-group mb-2 d-flex" style={{ gap: '6px' }}>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary flex-grow-1"
                        onClick={() =>
                          callAdmin(
                            'screen_application',
                            { id: a.id, internalRating: atsRatings[a.id] || a.internalRating, note: atsNotes[a.id] },
                            'Screening rating & note saved.'
                          )
                        }
                      >
                        Save
                      </button>
                      {!a.sharedWithEmployer && (
                        <button
                          type="button"
                          className="btn btn-sm btn-success"
                          onClick={() =>
                            callAdmin(
                              'screen_application',
                              {
                                id: a.id,
                                statusKey: 'SHORTLISTED',
                                sharedWithEmployer: true,
                                internalRating: atsRatings[a.id] || a.internalRating || 4,
                                note: atsNotes[a.id] || 'Shortlisted and approved for employer review.',
                              },
                              'Candidate shortlisted and shared with authorised employer!'
                            )
                          }
                        >
                          Share
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* 3. JOBS MODERATION & APPROVED API FEEDS */}
        {tab === 'jobs' && (
          <>
            <div className="dg-panel-card">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="text-dark mb-0">Job Listings Moderation Queue</h4>
                <Link href="/employer/jobs/new" className="btn btn-primary btn-sm">
                  + Add Curated Job
                </Link>
              </div>
              <div className="table-responsive">
                <table className="table dg-table">
                  <thead>
                    <tr>
                      <th>Job Title</th>
                      <th>Employer / Source</th>
                      <th>Status</th>
                      <th>Deadline</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.jobs.map((j: any) => (
                      <tr key={j.id}>
                        <td>
                          <strong>{j.title}</strong>
                          <div className="small text-muted">{j.locationDisplay}</div>
                        </td>
                        <td>
                          {j.employerDisplayName}
                          <div className="small text-muted">{j.sourceType}</div>
                        </td>
                        <td>
                          <span className="dg-badge dg-badge-verified">{j.approvalStatus}</span>
                          {j.isFeatured && <span className="dg-badge dg-badge-featured ml-1">Featured</span>}
                        </td>
                        <td>{new Date(j.applicationDeadline).toLocaleDateString('en-NG')}</td>
                        <td>
                          <div className="d-flex flex-wrap" style={{ gap: '4px' }}>
                            {j.approvalStatus !== 'APPROVED' && (
                              <button
                                type="button"
                                className="btn btn-sm btn-success"
                                onClick={() => callAdmin('moderate_job', { id: j.id, approvalStatus: 'APPROVED' }, 'Job approved & published!')}
                              >
                                Approve
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-warning"
                              onClick={() => callAdmin('moderate_job', { id: j.id, isFeatured: !j.isFeatured }, 'Updated featured flag.')}
                            >
                              {j.isFeatured ? 'Unfeature' : 'Feature'}
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => {
                                if (confirm(`Soft-delete "${j.title}"? (Recoverable in Trash)`)) {
                                  callAdmin('delete_job', { id: j.id }, 'Job moved to Trash.');
                                }
                              }}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="dg-panel-card">
              <h5 className="text-dark mb-2">Authorised Public Job API Feeds (Moderation Queue Enforced)</h5>
              <p className="small text-muted">
                Pulls verified remote/international roles from approved public APIs into Pending Approval for human
                review before publishing.
              </p>
              {data.feeds.map((f: any) => (
                <div key={f.id} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                  <div>
                    <strong>{f.name}</strong>
                    <div className="small text-muted">
                      Last Sync: {f.lastSyncAt ? new Date(f.lastSyncAt).toLocaleString() : 'Never'} ({f.lastCount} imported)
                    </div>
                  </div>
                  <button type="button" className="btn btn-sm btn-primary" onClick={() => syncFeed(f.id)}>
                    Sync to Moderation Queue
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {/* 4. EMPLOYERS & VERIFICATION */}
        {tab === 'employers' && (
          <div className="dg-panel-card">
            <h4 className="text-dark mb-3">Employers &amp; Business Verification Desk</h4>
            <div className="table-responsive">
              <table className="table dg-table">
                <thead>
                  <tr>
                    <th>Organisation</th>
                    <th>CAC / Location</th>
                    <th>Doc</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.employers.map((e: any) => (
                    <tr key={e.id}>
                      <td>
                        <strong>{e.companyName}</strong>
                        <div className="small text-muted">{e.ownerEmail}</div>
                      </td>
                      <td>
                        {e.cacNumber || 'Not provided'}
                        <div className="small text-muted">{e.state}, {e.country}</div>
                      </td>
                      <td>
                        {e.verificationDocId ? (
                          <a href={`/api/files/${e.verificationDocId}`} className="btn btn-sm btn-outline-primary">View Doc</a>
                        ) : (
                          <span className="small text-muted">None</span>
                        )}
                      </td>
                      <td>
                        <span className={`dg-badge ${e.verificationStatus === 'VERIFIED' ? 'dg-badge-success' : 'dg-badge-featured'}`}>
                          {e.verificationStatus}
                        </span>
                      </td>
                      <td>
                        <div className="d-flex" style={{ gap: '6px' }}>
                          {e.verificationStatus !== 'VERIFIED' && (
                            <button
                              type="button"
                              className="btn btn-sm btn-success"
                              onClick={() => callAdmin('verify_employer', { id: e.id, verificationStatus: 'VERIFIED' }, `${e.companyName} verified!`)}
                            >
                              Verify
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => callAdmin('verify_employer', { id: e.id, isSuspended: !e.isSuspended }, 'Employer suspension status updated.')}
                          >
                            {e.isSuspended ? 'Unsuspend' : 'Suspend'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 5. CAREER SERVICES CATALOG MANAGER */}
        {tab === 'services' && (
          <>
            <div className="dg-panel-card">
              <h4 className="text-dark mb-3">Manage Career Services &amp; Live Prices</h4>
              <div className="table-responsive">
                <table className="table dg-table">
                  <thead>
                    <tr>
                      <th>Service</th>
                      <th>Price (NGN)</th>
                      <th>Days</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.services.map((s: any) => (
                      <tr key={s.id}>
                        <td>
                          <strong>{s.title}</strong>
                          <div className="small text-muted">{s.category}</div>
                        </td>
                        <td className="font-weight-bold text-primary">{formatNgn(s.priceNgn)}</td>
                        <td>{s.deliveryDays}d</td>
                        <td>{s.isActive ? 'Active' : 'Hidden'}</td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary mr-1"
                            onClick={() =>
                              setSrvForm({
                                id: s.id,
                                title: s.title,
                                category: s.category,
                                priceNgn: s.priceNgn,
                                priceUsd: s.priceUsd || 25,
                                deliveryDays: s.deliveryDays,
                                shortDescription: s.shortDescription,
                                description: s.description,
                                targetAudience: s.targetAudience,
                                isFeatured: s.isFeatured,
                                isActive: s.isActive,
                              })
                            }
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => {
                              if (confirm(`Move "${s.title}" to Trash?`)) {
                                callAdmin('delete_service', { id: s.id }, 'Service moved to Trash.');
                              }
                            }}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <form
              className="dg-panel-card"
              onSubmit={async (e) => {
                e.preventDefault();
                const ok = await callAdmin('save_service', srvForm, `Saved service "${srvForm.title}" (₦${srvForm.priceNgn}).`);
                if (ok) {
                  setSrvForm({
                    id: '',
                    title: '',
                    category: 'CV Writing',
                    priceNgn: 25000,
                    priceUsd: 25,
                    deliveryDays: 3,
                    shortDescription: '',
                    description: '',
                    targetAudience: 'Job seekers and professionals',
                    isFeatured: false,
                    isActive: true,
                  });
                }
              }}
            >
              <h5 className="text-dark mb-3">{srvForm.id ? 'Edit Career Service' : 'Add New Career Service / Package'}</h5>
              <div className="row">
                <div className="col-md-6 form-group">
                  <label className="small font-weight-bold">Service Title *</label>
                  <input required className="form-control dg-compact-control" value={srvForm.title} onChange={(e) => setSrvForm({ ...srvForm, title: e.target.value })} />
                </div>
                <div className="col-md-3 form-group">
                  <label className="small font-weight-bold">Price (NGN) *</label>
                  <input type="number" required className="form-control dg-compact-control" value={srvForm.priceNgn} onChange={(e) => setSrvForm({ ...srvForm, priceNgn: Number(e.target.value) })} />
                </div>
                <div className="col-md-3 form-group">
                  <label className="small font-weight-bold">Delivery Days</label>
                  <input type="number" className="form-control dg-compact-control" value={srvForm.deliveryDays} onChange={(e) => setSrvForm({ ...srvForm, deliveryDays: Number(e.target.value) })} />
                </div>
                <div className="col-md-12 form-group">
                  <label className="small font-weight-bold">Short Description *</label>
                  <input required className="form-control dg-compact-control" value={srvForm.shortDescription} onChange={(e) => setSrvForm({ ...srvForm, shortDescription: e.target.value })} />
                </div>
                <div className="col-md-12 form-group">
                  <label className="small font-weight-bold">Full Description *</label>
                  <textarea required rows={3} className="form-control" value={srvForm.description} onChange={(e) => setSrvForm({ ...srvForm, description: e.target.value })} />
                </div>
              </div>
              <button type="submit" className="btn btn-primary px-4 py-2">
                {srvForm.id ? 'Update Service' : 'Create Service'}
              </button>
              {srvForm.id && (
                <button type="button" className="btn btn-link" onClick={() => setSrvForm({ ...srvForm, id: '', title: '' })}>
                  Cancel Edit
                </button>
              )}
            </form>
          </>
        )}

        {/* 6. SERVICE ORDERS & SECURE DELIVERABLE UPLOAD */}
        {tab === 'orders' && (
          <div className="dg-panel-card">
            <h4 className="text-dark mb-3">Career Service Orders &amp; Document Delivery</h4>
            {data.orders.length === 0 ? (
              <p className="text-muted">No career service orders yet.</p>
            ) : (
              data.orders.map((o: any) => (
                <div key={o.id} className="border rounded p-3 mb-3">
                  <div className="d-flex flex-wrap justify-content-between mb-2">
                    <div>
                      <strong>{o.orderNumber}</strong> — {o.serviceTitle} ({formatNgn(o.totalAmountNgn)})
                      <div className="small text-muted">
                        Customer: {o.customerName} ({o.customerEmail}, {o.customerPhone})
                      </div>
                    </div>
                    <div className="d-flex align-items-center" style={{ gap: '8px' }}>
                      {o.uploadedFileId && (
                        <a href={`/api/files/${o.uploadedFileId}`} className="btn btn-sm btn-outline-primary">
                          Download Client CV
                        </a>
                      )}
                      <select
                        defaultValue={o.orderStatus}
                        className="form-control dg-compact-control"
                        onChange={(e) => callAdmin('update_order', { id: o.id, orderStatus: e.target.value }, 'Order status updated.')}
                      >
                        <option value="ORDER_RECEIVED">Order Received</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="DRAFT_READY">Draft Ready</option>
                        <option value="REVISION_REQUESTED">Revision Requested</option>
                        <option value="COMPLETED">Completed</option>
                      </select>
                    </div>
                  </div>
                  <div className="small mt-2">
                    <strong>Upload Completed Final Document (PDF/DOCX):</strong>{' '}
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) uploadDeliverable(o.id, f);
                      }}
                    />
                    {o.deliverableFileId && <span className="text-success ml-2 font-weight-bold">Deliverable Uploaded</span>}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* 7. MANAGED RECRUITMENT & QUOTATION BUILDER */}
        {tab === 'recruitment' && (
          <div className="dg-panel-card">
            <h4 className="text-dark mb-3">Managed Recruitment Assignments &amp; Quotations</h4>
            {data.recruitmentRequests.length === 0 ? (
              <p className="text-muted">No managed recruitment requests submitted yet.</p>
            ) : (
              data.recruitmentRequests.map((r: any) => (
                <div key={r.id} className="border rounded p-3 mb-3">
                  <div className="d-flex justify-content-between">
                    <div>
                      <strong>{r.requestNumber}</strong> — {r.companyName} ({r.roleTitle} x{r.vacanciesCount})
                      <div className="small text-muted">
                        {r.contactName} ({r.contactEmail}) &bull; {r.location} &bull; {r.serviceType}
                      </div>
                    </div>
                    <span className="dg-badge dg-badge-verified">{r.status}</span>
                  </div>
                  <p className="small mt-2 mb-2">{r.requirements}</p>
                  <div className="row align-items-end bg-light p-2 rounded">
                    <div className="col-md-4 form-group mb-1">
                      <label className="small mb-0">Quote Fee (NGN)</label>
                      <input
                        type="number"
                        className="form-control dg-compact-control"
                        placeholder="e.g. 150000"
                        value={quoteAmounts[r.id] || ''}
                        onChange={(e) => setQuoteAmounts({ ...quoteAmounts, [r.id]: e.target.value })}
                      />
                    </div>
                    <div className="col-md-5 form-group mb-1">
                      <label className="small mb-0">Terms</label>
                      <input
                        className="form-control dg-compact-control"
                        placeholder="30% upfront / 70% on hire, 60-day guarantee"
                        value={quoteTerms[r.id] || ''}
                        onChange={(e) => setQuoteTerms({ ...quoteTerms, [r.id]: e.target.value })}
                      />
                    </div>
                    <div className="col-md-3 mb-1">
                      <button
                        type="button"
                        className="btn btn-sm btn-primary btn-block py-2"
                        onClick={() =>
                          callAdmin(
                            'create_quotation',
                            {
                              requestId: r.id,
                              subtotalNgn: Number(quoteAmounts[r.id] || 150000),
                              terms: quoteTerms[r.id] || '30% upfront upon approval; 70% on offer acceptance.',
                            },
                            `Quotation sent to ${r.companyName}!`
                          )
                        }
                      >
                        Issue Quotation
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* 8. FINANCE, INVOICES, PRICING TIERS & DISCOUNTS */}
        {tab === 'finance' && (
          <>
            <div className="dg-panel-card">
              <h4 className="text-dark mb-3">Invoices &amp; Payment Ledger</h4>
              <div className="table-responsive">
                <table className="table dg-table">
                  <thead>
                    <tr>
                      <th>Invoice #</th>
                      <th>Customer</th>
                      <th>Description</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.invoices.map((inv: any) => (
                      <tr key={inv.id}>
                        <td className="font-weight-bold">{inv.invoiceNumber}</td>
                        <td>{inv.customerName}</td>
                        <td>{inv.description}</td>
                        <td>{formatNgn(inv.amountNgn)}</td>
                        <td>
                          <span className={`dg-badge ${inv.status === 'PAID' ? 'dg-badge-success' : 'dg-badge-featured'}`}>
                            {inv.status}
                          </span>
                        </td>
                        <td>
                          {inv.status !== 'PAID' && (
                            <button
                              type="button"
                              className="btn btn-sm btn-success"
                              onClick={() =>
                                callAdmin('record_payment', { invoiceId: inv.id, amountNgn: inv.amountNgn, gateway: 'BANK_TRANSFER' }, `Payment recorded for ${inv.invoiceNumber}!`)
                              }
                            >
                              Mark Paid
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="dg-panel-card">
              <h5 className="text-dark mb-3">Create Discount Promo Code</h5>
              <form
                className="row align-items-end"
                onSubmit={(e) => {
                  e.preventDefault();
                  callAdmin('save_discount', discForm, `Saved discount code ${discForm.code.toUpperCase()}.`);
                }}
              >
                <div className="col-md-4 form-group">
                  <label className="small font-weight-bold">Code</label>
                  <input required className="form-control dg-compact-control" placeholder="DERECH10" value={discForm.code} onChange={(e) => setDiscForm({ ...discForm, code: e.target.value })} />
                </div>
                <div className="col-md-3 form-group">
                  <label className="small font-weight-bold">Type</label>
                  <select className="form-control dg-compact-control" value={discForm.discountType} onChange={(e) => setDiscForm({ ...discForm, discountType: e.target.value })}>
                    <option value="PERCENT">% Off</option>
                    <option value="FIXED_NGN">Fixed NGN</option>
                  </select>
                </div>
                <div className="col-md-2 form-group">
                  <label className="small font-weight-bold">Value</label>
                  <input type="number" required className="form-control dg-compact-control" value={discForm.value} onChange={(e) => setDiscForm({ ...discForm, value: Number(e.target.value) })} />
                </div>
                <div className="col-md-3 form-group">
                  <button type="submit" className="btn btn-primary btn-block py-2">Save Code</button>
                </div>
              </form>
            </div>
          </>
        )}

        {/* 9. WEBSITE CMS, BLOG & VERIFIED TESTIMONIALS */}
        {tab === 'cms' && (
          <>
            <div className="dg-panel-card">
              <h4 className="text-dark mb-3">Website Pages (Add, Edit, Publish, Unpublish, Soft-Delete)</h4>
              {data.pages.map((p: any) => (
                <div key={p.id} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                  <div>
                    <strong>{p.title}</strong> (<code>/{p.slug === 'about' ? 'about' : `legal/${p.slug}`}</code>) &bull;{' '}
                    <span className={p.isPublished ? 'text-success' : 'text-muted'}>
                      {p.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <div>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary mr-1"
                      onClick={() =>
                        setPageForm({
                          id: p.id,
                          slug: p.slug,
                          title: p.title,
                          subtitle: p.subtitle || '',
                          contentHtml: p.contentHtml,
                          isPublished: p.isPublished,
                          showInFooter: p.showInFooter,
                        })
                      }
                    >
                      Edit
                    </button>
                    {!p.isSystem && (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => callAdmin('delete_page', { id: p.id }, 'Page moved to Trash.')}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))}

              <form
                className="mt-4 pt-3 border-top"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const ok = await callAdmin('save_page', pageForm, `Saved page "${pageForm.title}".`);
                  if (ok) setPageForm({ id: '', slug: '', title: '', subtitle: '', contentHtml: '', isPublished: true, showInFooter: false });
                }}
              >
                <h5 className="text-dark mb-3">{pageForm.id ? 'Edit Page' : 'Create New Website Page'}</h5>
                <div className="row">
                  <div className="col-md-6 form-group">
                    <label className="small font-weight-bold">Page Title *</label>
                    <input required className="form-control dg-compact-control" value={pageForm.title} onChange={(e) => setPageForm({ ...pageForm, title: e.target.value })} />
                  </div>
                  <div className="col-md-6 form-group">
                    <label className="small font-weight-bold">URL Slug</label>
                    <input className="form-control dg-compact-control" placeholder="auto-from-title" value={pageForm.slug} onChange={(e) => setPageForm({ ...pageForm, slug: e.target.value })} />
                  </div>
                  <div className="col-md-12 form-group">
                    <label className="small font-weight-bold">Content (HTML / Rich Text) *</label>
                    <textarea required rows={4} className="form-control" value={pageForm.contentHtml} onChange={(e) => setPageForm({ ...pageForm, contentHtml: e.target.value })} />
                  </div>
                </div>
                <div className="form-check mb-3">
                  <input id="pg-pub" type="checkbox" className="form-check-input" checked={pageForm.isPublished} onChange={(e) => setPageForm({ ...pageForm, isPublished: e.target.checked })} />
                  <label htmlFor="pg-pub" className="form-check-label small">Published (visible on website)</label>
                </div>
                <button type="submit" className="btn btn-primary px-4 py-2">Save Website Page</button>
              </form>
            </div>

            <div className="row">
              <div className="col-md-6">
                <form
                  className="dg-panel-card"
                  onSubmit={(e) => {
                    e.preventDefault();
                    callAdmin('save_post', postForm, 'Published Career Resource article!');
                    setPostForm({ title: '', category: 'Career Advice', excerpt: '', contentHtml: '' });
                  }}
                >
                  <h5 className="text-dark mb-3">Publish Career Resource Article</h5>
                  <div className="form-group">
                    <input required className="form-control dg-compact-control" placeholder="Article Title" value={postForm.title} onChange={(e) => setPostForm({ ...postForm, title: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <input required className="form-control dg-compact-control" placeholder="Short Excerpt" value={postForm.excerpt} onChange={(e) => setPostForm({ ...postForm, excerpt: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <textarea required rows={3} className="form-control" placeholder="Article body HTML..." value={postForm.contentHtml} onChange={(e) => setPostForm({ ...postForm, contentHtml: e.target.value })} />
                  </div>
                  <button type="submit" className="btn btn-primary btn-sm px-4 py-2">Publish Article</button>
                </form>
              </div>
              <div className="col-md-6">
                <form
                  className="dg-panel-card"
                  onSubmit={(e) => {
                    e.preventDefault();
                    callAdmin('save_testimonial', testForm, 'Added verified client testimonial!');
                    setTestForm({ clientName: '', clientRole: '', company: '', content: '' });
                  }}
                >
                  <h5 className="text-dark mb-3">Add Verified Client Testimonial</h5>
                  <div className="form-group">
                    <input required className="form-control dg-compact-control" placeholder="Verified Client Name" value={testForm.clientName} onChange={(e) => setTestForm({ ...testForm, clientName: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <input required className="form-control dg-compact-control" placeholder="Role / Title" value={testForm.clientRole} onChange={(e) => setTestForm({ ...testForm, clientRole: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <textarea required rows={3} className="form-control" placeholder="Verified customer quote..." value={testForm.content} onChange={(e) => setTestForm({ ...testForm, content: e.target.value })} />
                  </div>
                  <button type="submit" className="btn btn-secondary btn-sm px-4 py-2">Publish Verified Review</button>
                </form>
              </div>
            </div>
          </>
        )}

        {/* 10. SITE SETTINGS & OFFICIAL WHATSAPP CONFIG */}
        {tab === 'settings' && (
          <form
            className="dg-panel-card"
            onSubmit={(e) => {
              e.preventDefault();
              const settings = Object.entries(settingsMap).map(([key, value]) => ({ key, value }));
              callAdmin('update_settings', { settings }, 'Platform settings & WhatsApp configuration updated live!');
            }}
          >
            <h4 className="text-dark mb-3">Platform Settings &amp; Official WhatsApp Configuration</h4>
            <p className="small text-muted mb-4">
              Every public WhatsApp button across the entire website automatically reads the Official WhatsApp Number
              and prefilled message templates below.
            </p>
            <div className="row">
              {data.settings.map((s: any) => (
                <div key={s.key} className="col-md-6 form-group">
                  <label className="small font-weight-bold text-dark">{s.label || s.key}</label>
                  <input
                    className="form-control dg-compact-control"
                    value={settingsMap[s.key] ?? ''}
                    onChange={(e) => setSettingsMap({ ...settingsMap, [s.key]: e.target.value })}
                  />
                </div>
              ))}
            </div>
            <button type="submit" className="btn btn-primary px-5 py-2 mt-2">
              Save All Platform Settings
            </button>
          </form>
        )}

        {/* 11. STAFF ACCOUNTS, 8-ROLE RBAC, 2FA & IMMUTABLE AUDIT LOGS */}
        {tab === 'governance' && (
          <>
            <div className="dg-panel-card">
              <h4 className="text-dark mb-3">Staff Accounts &amp; 8-Role RBAC</h4>
              <form
                className="row mb-4 pb-3 border-bottom"
                onSubmit={(e) => {
                  e.preventDefault();
                  callAdmin('create_staff', staffForm, `Created staff account for ${staffForm.email}.`);
                  setStaffForm({ fullName: '', email: '', phone: '', password: '', roleKey: 'RECRUITMENT_OFFICER' });
                }}
              >
                <div className="col-md-4 form-group">
                  <input required className="form-control dg-compact-control" placeholder="Staff Full Name" value={staffForm.fullName} onChange={(e) => setStaffForm({ ...staffForm, fullName: e.target.value })} />
                </div>
                <div className="col-md-4 form-group">
                  <input type="email" required className="form-control dg-compact-control" placeholder="Staff Email" value={staffForm.email} onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })} />
                </div>
                <div className="col-md-4 form-group">
                  <input type="password" required minLength={8} className="form-control dg-compact-control" placeholder="Temporary Password" value={staffForm.password} onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })} />
                </div>
                <div className="col-md-8 form-group">
                  <select className="form-control dg-compact-control" value={staffForm.roleKey} onChange={(e) => setStaffForm({ ...staffForm, roleKey: e.target.value })}>
                    {data.staffRoles.map((r: any) => (
                      <option key={r.key} value={r.key}>{r.name}</option>
                    ))}
                  </select>
                </div>
                <div className="col-md-4 form-group">
                  <button type="submit" className="btn btn-primary btn-block py-2">Create Staff Account</button>
                </div>
              </form>

              <h5 className="text-dark mb-2">Active Staff Users</h5>
              {data.staffUsers.map((u: any) => (
                <div key={u.id} className="d-flex justify-content-between py-2 border-bottom small">
                  <div>
                    <strong>{u.fullName}</strong> ({u.email})
                  </div>
                  <span className="dg-badge dg-badge-verified">{u.roleName}</span>
                </div>
              ))}
            </div>

            <div className="dg-panel-card">
              <h5 className="text-dark mb-2">Owner / Staff Two-Factor Authentication (TOTP 2FA)</h5>
              <p className="small text-muted">
                Current 2FA Status:{' '}
                <strong className={data.actor.twoFactorEnabled ? 'text-success' : 'text-warning'}>
                  {data.actor.twoFactorEnabled ? 'ENABLED' : 'NOT ENABLED'}
                </strong>
              </p>
              {!data.actor.twoFactorEnabled && !twoFaQr && (
                <button type="button" className="btn btn-sm btn-primary" onClick={start2faSetup}>
                  Set Up Authenticator 2FA
                </button>
              )}
              {twoFaQr && (
                <form onSubmit={confirm2fa} className="mt-3">
                  <img src={twoFaQr.qrDataUrl} alt="2FA QR Code" style={{ width: '160px' }} className="mb-2 d-block border" />
                  <div className="small text-muted mb-2">Secret: <code>{twoFaQr.secret}</code></div>
                  <div className="d-flex" style={{ gap: '8px', maxWidth: '320px' }}>
                    <input required maxLength={6} className="form-control dg-compact-control" placeholder="6-digit code" value={twoFaCode} onChange={(e) => setTwoFaCode(e.target.value)} />
                    <button type="submit" className="btn btn-sm btn-success">Verify</button>
                  </div>
                </form>
              )}
            </div>

            <div className="dg-panel-card">
              <h5 className="text-dark mb-3">Immutable Activity Audit Logs (Latest 30)</h5>
              <div className="table-responsive">
                <table className="table dg-table">
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>Actor</th>
                      <th>Action</th>
                      <th>Summary</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.auditLogs.map((l: any) => (
                      <tr key={l.id}>
                        <td className="small">{new Date(l.createdAt).toLocaleString()}</td>
                        <td className="small">{l.actorEmail}</td>
                        <td><span className="dg-badge dg-badge-muted">{l.action}</span></td>
                        <td className="small">{l.summary}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* 12. SOFT-DELETE TRASH RECOVERY, SCAM REPORTS & NDPA DELETION REQUESTS */}
        {tab === 'trash' && (
          <>
            <div className="dg-panel-card">
              <h4 className="text-dark mb-3">Soft-Deleted Records (One-Click Restore)</h4>
              {data.deletedItems.length === 0 ? (
                <p className="text-muted">Trash is empty.</p>
              ) : (
                data.deletedItems.map((item: any) => (
                  <div key={`${item.entityType}-${item.id}`} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                    <div>
                      <span className="dg-badge dg-badge-muted mr-2">{item.entityType}</span>
                      <strong>{item.label}</strong>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-success"
                      onClick={() => callAdmin('restore_record', { entityType: item.entityType, id: item.id }, `Restored "${item.label}"!`)}
                    >
                      Restore Record
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="dg-panel-card">
              <h5 className="text-dark mb-3">Job Scam Reports</h5>
              {data.scamReports.length === 0 ? (
                <p className="text-muted small">No suspicious job reports.</p>
              ) : (
                data.scamReports.map((r: any) => (
                  <div key={r.id} className="border rounded p-3 mb-2">
                    <strong>{r.jobTitle}</strong> — {r.reason} ({r.status})
                    <div className="small text-muted">{r.details}</div>
                    {r.status === 'OPEN' && (
                      <div className="mt-2">
                        <button
                          type="button"
                          className="btn btn-sm btn-danger mr-2"
                          onClick={() => callAdmin('resolve_scam_report', { id: r.id, status: 'RESOLVED', suspendJob: true }, 'Report resolved and job suspended.')}
                        >
                          Suspend Job &amp; Resolve
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => callAdmin('resolve_scam_report', { id: r.id, status: 'DISMISSED', suspendJob: false }, 'Report dismissed.')}
                        >
                          Dismiss
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="dg-panel-card">
              <h5 className="text-dark mb-3">NDPA Candidate Profile Deletion Requests</h5>
              {data.deletionRequests.length === 0 ? (
                <p className="text-muted small">No pending deletion requests.</p>
              ) : (
                data.deletionRequests.map((dr: any) => (
                  <div key={dr.id} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                    <div>
                      <strong>{dr.email}</strong> — {dr.reason} ({dr.status})
                    </div>
                    {dr.status !== 'COMPLETED' && (
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => callAdmin('process_deletion_request', { id: dr.id }, `Completed NDPA erasure for ${dr.email}.`)}
                      >
                        Complete Erasure
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
