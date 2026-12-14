'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export function HomeSearchTabs({
  categories,
}: {
  categories: Array<{ slug: string; name: string }>;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<'jobs' | 'services'>('jobs');
  const [keyword, setKeyword] = useState('');
  const [jobType, setJobType] = useState('');
  const [location, setLocation] = useState('');
  const [serviceCat, setServiceCat] = useState('');

  const handleJobSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('q', keyword.trim());
    if (jobType) params.set('employmentType', jobType);
    if (location.trim()) params.set('location', location.trim());
    router.push(`/jobs${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const handleServiceSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (serviceCat) params.set('category', serviceCat);
    if (keyword.trim()) params.set('q', keyword.trim());
    router.push(`/services${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <div className="ftco-search my-md-5">
      <div className="row">
        <div className="col-md-12 nav-link-wrap">
          <div className="nav nav-pills text-center" role="tablist">
            <button
              type="button"
              onClick={() => setTab('jobs')}
              className={`nav-link mr-md-1 ${tab === 'jobs' ? 'active' : ''}`}
              role="tab"
              aria-selected={tab === 'jobs'}
            >
              Find a Job
            </button>
            <button
              type="button"
              onClick={() => setTab('services')}
              className={`nav-link ${tab === 'services' ? 'active' : ''}`}
              role="tab"
              aria-selected={tab === 'services'}
            >
              Career Services
            </button>
          </div>
        </div>

        <div className="col-md-12 tab-wrap">
          <div className="tab-content p-4">
            {tab === 'jobs' ? (
              <form onSubmit={handleJobSearch} className="search-job">
                <div className="row no-gutters">
                  <div className="col-md mr-md-2">
                    <div className="form-group">
                      <div className="form-field">
                        <div className="icon">
                          <span className="icon-briefcase" />
                        </div>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="e.g. Accountant, Software Engineer"
                          value={keyword}
                          onChange={(e) => setKeyword(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="col-md mr-md-2">
                    <div className="form-group">
                      <div className="form-field">
                        <div className="select-wrap">
                          <div className="icon">
                            <span className="ion-ios-arrow-down" />
                          </div>
                          <select
                            className="form-control"
                            value={jobType}
                            onChange={(e) => setJobType(e.target.value)}
                          >
                            <option value="">Employment Type</option>
                            <option value="FULL_TIME">Full-time</option>
                            <option value="PART_TIME">Part-time</option>
                            <option value="CONTRACT">Contract</option>
                            <option value="REMOTE">Remote</option>
                            <option value="GRADUATE_TRAINEE">Graduate Trainee</option>
                            <option value="INTERNSHIP">Internship</option>
                            <option value="FREELANCE">Freelance</option>
                            <option value="TEMPORARY">Temporary</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md mr-md-2">
                    <div className="form-group">
                      <div className="form-field">
                        <div className="icon">
                          <span className="icon-map-marker" />
                        </div>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Lagos, Abuja, Remote..."
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="col-md">
                    <div className="form-group">
                      <div className="form-field">
                        <button type="submit" className="form-control btn btn-primary">
                          Search Jobs
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            ) : (
              <form onSubmit={handleServiceSearch} className="search-job">
                <div className="row no-gutters">
                  <div className="col-md mr-md-2">
                    <div className="form-group">
                      <div className="form-field">
                        <div className="icon">
                          <span className="icon-user" />
                        </div>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="e.g. International CV, SOP, LinkedIn"
                          value={keyword}
                          onChange={(e) => setKeyword(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="col-md mr-md-2">
                    <div className="form-group">
                      <div className="form-field">
                        <div className="select-wrap">
                          <div className="icon">
                            <span className="ion-ios-arrow-down" />
                          </div>
                          <select
                            className="form-control"
                            value={serviceCat}
                            onChange={(e) => setServiceCat(e.target.value)}
                          >
                            <option value="">All Service Categories</option>
                            <option value="CV Writing">CV Writing</option>
                            <option value="Academic & Scholarships">Academic &amp; Scholarships</option>
                            <option value="Application Documents">Application Documents</option>
                            <option value="Personal Branding">Personal Branding</option>
                            <option value="Bundles">Career Bundles</option>
                            <option value="Coaching & Advisory">Coaching &amp; Advisory</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md">
                    <div className="form-group">
                      <div className="form-field">
                        <button type="submit" className="form-control btn btn-primary">
                          Explore Services
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
      {categories.length > 0 && <span className="sr-only">{categories.length} categories available</span>}
    </div>
  );
}

export function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    const res = await fetch('/api/newsletter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) {
      setEmail('');
      setStatus(data.message || 'Subscribed!');
    } else {
      setStatus(data.error || 'Please enter a valid email.');
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="subscribe-form">
        <div className="form-group d-flex">
          <input
            type="email"
            required
            className="form-control"
            placeholder="Enter email address for verified job alerts"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button type="submit" disabled={loading} className="submit px-4 border-0">
            {loading ? '...' : 'Subscribe'}
          </button>
        </div>
      </form>
      {status && <p className="mt-2 mb-0 text-white font-weight-bold">{status}</p>}
    </div>
  );
}
