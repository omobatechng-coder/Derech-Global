'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { WhatsAppButton } from './WhatsAppButton';

export function JobApplyBox({
  job,
  whatsappNumber,
  waJobTemplate,
  isCandidate,
  hasAppliedInitial,
  isSavedInitial,
  existingCvId,
}: {
  job: {
    id: string;
    title: string;
    applicationMethod: string;
    externalApplyUrl: string | null;
  };
  whatsappNumber: string;
  waJobTemplate: string;
  isCandidate: boolean;
  hasAppliedInitial: boolean;
  isSavedInitial: boolean;
  existingCvId: string | null;
}) {
  const [saved, setSaved] = useState(isSavedInitial);
  const [applied, setApplied] = useState(hasAppliedInitial);
  const [coverNote, setCoverNote] = useState('');
  const [cvFileId, setCvFileId] = useState<string | null>(existingCvId);
  const [cvName, setCvName] = useState<string | null>(existingCvId ? 'Profile CV on file' : null);
  const [consentConfirmed, setConsentConfirmed] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleSave = async () => {
    const res = await fetch(`/api/jobs/${job.id}/save`, { method: 'POST' });
    if (res.ok) {
      const data = await res.json();
      setSaved(Boolean(data.saved));
    } else {
      window.location.href = '/auth/login';
    }
  };

  const handleCvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('entityType', 'CANDIDATE_CV');
    const res = await fetch('/api/files/upload', { method: 'POST', body: fd });
    const data = await res.json();
    setUploading(false);
    if (res.ok && data.file) {
      setCvFileId(data.file.id);
      setCvName(data.file.originalName);
    } else {
      setError(data.error || 'CV upload failed.');
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const res = await fetch(`/api/jobs/${job.id}/apply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ coverNote, cvFileId, consentConfirmed }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (res.ok) setApplied(true);
    else setError(data.error || 'Could not submit application.');
  };

  return (
    <div className="bg-white p-4 mb-4" style={{ borderRadius: '5px' }}>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="h5 text-dark font-weight-bold mb-0">Apply for This Role</h3>
        <button
          type="button"
          onClick={toggleSave}
          className={`btn btn-sm ${saved ? 'btn-secondary' : 'btn-outline-secondary'}`}
        >
          {saved ? 'Saved ★' : 'Save Job'}
        </button>
      </div>

      {job.applicationMethod === 'EXTERNAL_OFFICIAL_URL' && job.externalApplyUrl ? (
        <div>
          <p className="small text-muted">
            This verified opportunity is hosted on the employer’s official portal.
          </p>
          <a
            href={job.externalApplyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-block py-3 mb-3"
          >
            Apply on Official Portal
          </a>
        </div>
      ) : applied ? (
        <div className="alert alert-success">
          <strong>Application Submitted!</strong> Your application has entered Derech Global’s Central Recruitment
          Screening Desk. Track all status changes in your{' '}
          <Link href="/candidate" className="font-weight-bold">
            Candidate Dashboard
          </Link>
          .
        </div>
      ) : !isCandidate ? (
        <div>
          <p className="small">
            Sign in or create a free Candidate account to submit your CV securely through Derech Global’s central
            screening desk.
          </p>
          <Link href="/auth/login" className="btn btn-primary btn-block py-2 mb-2">
            Sign In to Apply
          </Link>
          <Link href="/auth/register?type=CANDIDATE" className="btn btn-secondary btn-block py-2 mb-3">
            Create Free Candidate Account
          </Link>
        </div>
      ) : (
        <form onSubmit={handleApply}>
          {error && <div className="alert alert-danger small">{error}</div>}
          <div className="form-group">
            <label className="small font-weight-bold text-dark">Upload CV (PDF/DOC/DOCX, max 5MB)</label>
            <input type="file" accept=".pdf,.doc,.docx" className="form-control-file small" onChange={handleCvUpload} />
            {uploading && <small className="text-primary">Uploading securely...</small>}
            {cvName && <small className="text-success d-block mt-1">Attached: {cvName}</small>}
          </div>
          <div className="form-group">
            <label className="small font-weight-bold text-dark">Cover Note (Optional)</label>
            <textarea
              rows={4}
              className="form-control"
              placeholder="Briefly explain why you fit this role..."
              value={coverNote}
              onChange={(e) => setCoverNote(e.target.value)}
            />
          </div>
          <div className="form-group form-check mb-3">
            <input
              id="apply-consent"
              type="checkbox"
              className="form-check-input"
              checked={consentConfirmed}
              onChange={(e) => setConsentConfirmed(e.target.checked)}
            />
            <label htmlFor="apply-consent" className="form-check-label small text-dark">
              I consent for Derech Global to screen my application and share my profile with the verified employer if
              shortlisted (NDPA 2023).
            </label>
          </div>
          <button type="submit" disabled={submitting || uploading} className="btn btn-primary btn-block py-3 mb-3">
            {submitting ? 'Submitting...' : 'Submit Secure Application'}
          </button>
        </form>
      )}

      <hr />
      <WhatsAppButton
        whatsappNumber={whatsappNumber}
        message={waJobTemplate.replace('[JOB_TITLE]', job.title)}
        buttonLocation="job_detail"
        entityType="JOB"
        entityId={job.id}
        className="btn btn-whatsapp btn-block py-2 mb-2"
      >
        Enquire About Job on WhatsApp
      </WhatsAppButton>
      <Link href={`/report-scam?jobId=${job.id}`} className="btn btn-link btn-sm btn-block text-danger">
        Report Suspicious Listing
      </Link>
    </div>
  );
}
