'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [requiresTwoFactor, setRequiresTwoFactor] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, totpCode: requiresTwoFactor ? totpCode : undefined }),
    });
    const data = await res.json();
    setLoading(false);

    if (data.requiresTwoFactor) {
      setRequiresTwoFactor(true);
      return;
    }
    if (!res.ok) {
      setError(data.error || 'Sign in failed.');
      return;
    }
    router.push(data.redirectTo || '/candidate');
    router.refresh();
  };

  return (
    <>
      <div className="dg-portal-hero">
        <div className="container text-center">
          <h1>Sign In to Derech Global</h1>
          <p>Access your Candidate, Employer, or Administration Dashboard</p>
        </div>
      </div>

      <section className="ftco-section bg-light py-5">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-md-6 col-lg-5">
              <form onSubmit={handleSubmit} className="bg-white p-4 p-md-5 shadow-sm" style={{ borderRadius: '5px' }}>
                <h3 className="text-dark mb-4">Account Login</h3>
                {error && <div className="alert alert-danger">{error}</div>}
                <div className="form-group">
                  <label className="font-weight-bold text-dark">Email Address</label>
                  <input
                    type="email"
                    required
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="font-weight-bold text-dark">Password</label>
                  <input
                    type="password"
                    required
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                {requiresTwoFactor && (
                  <div className="form-group">
                    <label className="font-weight-bold text-primary">Two-Factor Authenticator Code (6 digits)</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      className="form-control"
                      placeholder="123456"
                      value={totpCode}
                      onChange={(e) => setTotpCode(e.target.value)}
                    />
                  </div>
                )}
                <button type="submit" disabled={loading} className="btn btn-primary btn-block py-3 mt-3">
                  {loading ? 'Signing In...' : 'Sign In'}
                </button>
                <p className="text-center mt-4 mb-0">
                  New to Derech Global?{' '}
                  <Link href="/auth/register" className="font-weight-bold">
                    Create Free Account
                  </Link>
                </p>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
