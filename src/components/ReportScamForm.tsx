'use client';

import React, { useState } from 'react';

export function ReportScamForm({
  jobs,
  defaultJobId,
}: {
  jobs: Array<{ id: string; title: string; employerDisplayName: string }>;
  defaultJobId: string;
}) {
  const [jobId, setJobId] = useState(defaultJobId || jobs[0]?.id || '');
  const [reporterName, setReporterName] = useState('');
  const [reporterEmail, setReporterEmail] = useState('');
  const [reason, setReason] = useState('Demanded upfront fee from applicant');
  const [details, setDetails] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch('/api/report-scam', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jobId, reporterName, reporterEmail, reason, details }),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) setDone(true);
    else setError(data.error || 'Unable to submit report.');
  };

  if (done) {
    return (
      <div className="bg-white p-5 text-center" style={{ borderRadius: '5px' }}>
        <h3 className="text-success mb-3">Report Received — Thank You</h3>
        <p className="mb-0">
          Our Trust &amp; Safety team has logged your report in the moderation queue and will investigate promptly.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-5" style={{ borderRadius: '5px' }}>
      <h3 className="text-dark mb-2">Help Keep Derech Global Safe</h3>
      <p className="mb-4">
        Legitimate employers on Derech Global never charge candidates for interviews or employment. Flag any suspicious
        listing below.
      </p>
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="form-group">
        <label className="font-weight-bold text-dark">Select Vacancy</label>
        <select className="form-control" required value={jobId} onChange={(e) => setJobId(e.target.value)}>
          <option value="">-- Select listing --</option>
          {jobs.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title} — {j.employerDisplayName}
            </option>
          ))}
        </select>
      </div>
      <div className="row">
        <div className="col-md-6 form-group">
          <label className="font-weight-bold text-dark">Your Name (Optional)</label>
          <input className="form-control" value={reporterName} onChange={(e) => setReporterName(e.target.value)} />
        </div>
        <div className="col-md-6 form-group">
          <label className="font-weight-bold text-dark">Your Email *</label>
          <input
            type="email"
            required
            className="form-control"
            value={reporterEmail}
            onChange={(e) => setReporterEmail(e.target.value)}
          />
        </div>
      </div>
      <div className="form-group">
        <label className="font-weight-bold text-dark">Reason *</label>
        <select className="form-control" value={reason} onChange={(e) => setReason(e.target.value)}>
          <option>Demanded upfront fee from applicant</option>
          <option>Suspected fake company / impersonation</option>
          <option>Requested sensitive banking / BVN / NIN details</option>
          <option>Misleading job description or expired role</option>
          <option>Other safety concern</option>
        </select>
      </div>
      <div className="form-group">
        <label className="font-weight-bold text-dark">Details *</label>
        <textarea
          required
          rows={5}
          className="form-control"
          placeholder="Describe what happened so our moderation team can take swift action..."
          value={details}
          onChange={(e) => setDetails(e.target.value)}
        />
      </div>
      <button type="submit" disabled={loading || jobs.length === 0} className="btn btn-danger px-5 py-2">
        {loading ? 'Submitting...' : 'Submit Safety Report'}
      </button>
    </form>
  );
}
