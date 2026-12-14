'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

function RegisterFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialType = searchParams.get('type') === 'EMPLOYER' ? 'EMPLOYER' : 'CANDIDATE';

  const [accountType, setAccountType] = useState<'CANDIDATE' | 'EMPLOYER'>(initialType);
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        accountType,
        fullName,
        companyName: accountType === 'EMPLOYER' ? companyName : undefined,
        email,
        phone,
        password,
        consentAccepted,
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || 'Registration failed.');
      return;
    }
    router.push(data.redirectTo || '/candidate');
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-4 p-md-5 shadow-sm" style={{ borderRadius: '5px' }}>
      <h3 className="text-dark mb-3">Create Your Account</h3>

      <div className="btn-group w-100 mb-4" role="group">
        <button
          type="button"
          onClick={() => setAccountType('CANDIDATE')}
          className={`btn py-2 ${accountType === 'CANDIDATE' ? 'btn-primary' : 'btn-outline-primary'}`}
        >
          Job Seeker / Candidate (Free)
        </button>
        <button
          type="button"
          onClick={() => setAccountType('EMPLOYER')}
          className={`btn py-2 ${accountType === 'EMPLOYER' ? 'btn-secondary' : 'btn-outline-secondary'}`}
        >
          Employer / Organisation
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="form-group">
        <label className="font-weight-bold text-dark">Full Name *</label>
        <input required className="form-control" value={fullName} onChange={(e) => setFullName(e.target.value)} />
      </div>

      {accountType === 'EMPLOYER' && (
        <div className="form-group">
          <label className="font-weight-bold text-dark">Company / School / Organisation Name *</label>
          <input required className="form-control" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
        </div>
      )}

      <div className="row">
        <div className="col-md-6 form-group">
          <label className="font-weight-bold text-dark">Email Address *</label>
          <input type="email" required className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="col-md-6 form-group">
          <label className="font-weight-bold text-dark">Phone Number</label>
          <input className="form-control" placeholder="+234..." value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
      </div>

      <div className="form-group">
        <label className="font-weight-bold text-dark">Password (min. 8 characters) *</label>
        <input type="password" minLength={8} required className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>

      <div className="form-group form-check mb-4">
        <input
          id="reg-consent"
          type="checkbox"
          className="form-check-input"
          checked={consentAccepted}
          onChange={(e) => setConsentAccepted(e.target.checked)}
        />
        <label htmlFor="reg-consent" className="form-check-label small text-dark">
          I agree to Derech Global’s{' '}
          <Link href="/legal/terms-and-conditions" target="_blank">
            Terms &amp; Conditions
          </Link>{' '}
          and{' '}
          <Link href="/legal/privacy-policy" target="_blank">
            Privacy Policy (NDPA 2023)
          </Link>
          .
        </label>
      </div>

      <button type="submit" disabled={loading} className="btn btn-primary btn-block py-3">
        {loading ? 'Creating Account...' : `Create ${accountType === 'EMPLOYER' ? 'Employer' : 'Candidate'} Account`}
      </button>

      <p className="text-center mt-4 mb-0">
        Already have an account?{' '}
        <Link href="/auth/login" className="font-weight-bold">
          Sign In
        </Link>
      </p>
    </form>
  );
}

export default function RegisterPage() {
  return (
    <>
      <div className="dg-portal-hero">
        <div className="container text-center">
          <h1>Join Derech Global</h1>
          <p>Free verified job access for candidates • Verified recruitment portal for employers</p>
        </div>
      </div>

      <section className="ftco-section bg-light py-5">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-md-8 col-lg-6">
              <Suspense fallback={<div className="bg-white p-5">Loading registration form...</div>}>
                <RegisterFormInner />
              </Suspense>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
