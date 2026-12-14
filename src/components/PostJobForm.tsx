'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatNgn } from '@/lib/settings-client';

export function PostJobForm({
  categories,
  tiers,
  isStaff,
  defaultTier,
}: {
  categories: Array<{ id: string; name: string }>;
  tiers: Array<{ slug: string; name: string; priceNgn: number; durationDays: number }>;
  isStaff: boolean;
  defaultTier: string;
}) {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [employerDisplayName, setEmployerDisplayName] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [industry, setIndustry] = useState('Corporate & Services');
  const [country, setCountry] = useState('Nigeria');
  const [state, setState] = useState('Lagos');
  const [city, setCity] = useState('');
  const [workMode, setWorkMode] = useState<'ONSITE' | 'HYBRID' | 'REMOTE'>('ONSITE');
  const [employmentType, setEmploymentType] = useState('FULL_TIME');
  const [careerLevel, setCareerLevel] = useState('Mid-Level');
  const [experienceMinYears, setExperienceMinYears] = useState(2);
  const [qualification, setQualification] = useState('BSc / HND');
  const [salaryMin, setSalaryMin] = useState('');
  const [salaryMax, setSalaryMax] = useState('');
  const [salaryDisclosed, setSalaryDisclosed] = useState(false);
  const [applicationDeadline, setApplicationDeadline] = useState(
    new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0]
  );
  const [pricingTierSlug, setPricingTierSlug] = useState(defaultTier || tiers[0]?.slug || '');
  const [description, setDescription] = useState('');
  const [requirements, setRequirements] = useState('');
  const [responsibilities, setResponsibilities] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitJob = async (saveAsDraft: boolean) => {
    setLoading(true);
    setError(null);
    const res = await fetch('/api/jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        employerDisplayName: isStaff ? employerDisplayName : undefined,
        categoryId,
        industry,
        country,
        state,
        city,
        workMode,
        employmentType,
        careerLevel,
        experienceMinYears,
        qualification,
        salaryMin: salaryMin ? Number(salaryMin) : null,
        salaryMax: salaryMax ? Number(salaryMax) : null,
        salaryDisclosed,
        applicationDeadline,
        pricingTierSlug,
        description,
        requirements,
        responsibilities,
        saveAsDraft,
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || 'Could not save vacancy.');
      return;
    }
    router.push(isStaff ? '/admin' : '/employer');
    router.refresh();
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submitJob(false);
      }}
      className="p-4 p-md-5 bg-white"
      style={{ borderRadius: '5px' }}
    >
      <h3 className="text-dark mb-3">Submit a Verified Job Vacancy</h3>
      {error && <div className="alert alert-danger">{error}</div>}

      {!isStaff && tiers.length > 0 && (
        <div className="form-group mb-4">
          <label className="font-weight-bold text-dark d-block mb-2">Listing Package</label>
          {tiers.map((t) => (
            <div key={t.slug} className="mb-2">
              <label className="d-flex align-items-center" style={{ gap: '8px', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="tier"
                  checked={pricingTierSlug === t.slug}
                  onChange={() => setPricingTierSlug(t.slug)}
                />
                <span className="text-success font-weight-bold">{formatNgn(t.priceNgn)}</span> — {t.name} ({t.durationDays} days)
              </label>
            </div>
          ))}
        </div>
      )}

      {isStaff && (
        <div className="form-group">
          <label className="font-weight-bold text-dark">Employer / Organisation Name *</label>
          <input required className="form-control" value={employerDisplayName} onChange={(e) => setEmployerDisplayName(e.target.value)} />
        </div>
      )}

      <div className="form-group">
        <label className="font-weight-bold text-dark">Job Title *</label>
        <input required className="form-control" placeholder="e.g. Senior Accountant" value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>

      <div className="row">
        <div className="col-md-6 form-group">
          <label className="font-weight-bold text-dark">Category</label>
          <select className="form-control" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div className="col-md-6 form-group">
          <label className="font-weight-bold text-dark">Industry *</label>
          <input required className="form-control" value={industry} onChange={(e) => setIndustry(e.target.value)} />
        </div>
      </div>

      <div className="row">
        <div className="col-md-4 form-group">
          <label className="font-weight-bold text-dark">Employment Type *</label>
          <select className="form-control" value={employmentType} onChange={(e) => setEmploymentType(e.target.value)}>
            <option value="FULL_TIME">Full-time</option>
            <option value="PART_TIME">Part-time</option>
            <option value="CONTRACT">Contract</option>
            <option value="TEMPORARY">Temporary</option>
            <option value="INTERNSHIP">Internship</option>
            <option value="GRADUATE_TRAINEE">Graduate Trainee</option>
            <option value="REMOTE">Remote</option>
            <option value="FREELANCE">Freelance</option>
          </select>
        </div>
        <div className="col-md-4 form-group">
          <label className="font-weight-bold text-dark">Work Mode *</label>
          <select className="form-control" value={workMode} onChange={(e) => setWorkMode(e.target.value as 'ONSITE' | 'HYBRID' | 'REMOTE')}>
            <option value="ONSITE">Onsite</option>
            <option value="HYBRID">Hybrid</option>
            <option value="REMOTE">Remote</option>
          </select>
        </div>
        <div className="col-md-4 form-group">
          <label className="font-weight-bold text-dark">Career Level</label>
          <select className="form-control" value={careerLevel} onChange={(e) => setCareerLevel(e.target.value)}>
            <option>Graduate/NYSC</option>
            <option>Entry-Level</option>
            <option>Mid-Level</option>
            <option>Senior</option>
            <option>Executive</option>
          </select>
        </div>
      </div>

      <div className="row">
        <div className="col-md-4 form-group">
          <label className="font-weight-bold text-dark">Country *</label>
          <input required className="form-control" value={country} onChange={(e) => setCountry(e.target.value)} />
        </div>
        <div className="col-md-4 form-group">
          <label className="font-weight-bold text-dark">State / Region *</label>
          <input required className="form-control" value={state} onChange={(e) => setState(e.target.value)} />
        </div>
        <div className="col-md-4 form-group">
          <label className="font-weight-bold text-dark">City</label>
          <input className="form-control" placeholder="e.g. Victoria Island" value={city} onChange={(e) => setCity(e.target.value)} />
        </div>
      </div>

      <div className="row">
        <div className="col-md-4 form-group">
          <label className="font-weight-bold text-dark">Min Experience (Yrs)</label>
          <input type="number" min={0} className="form-control" value={experienceMinYears} onChange={(e) => setExperienceMinYears(Number(e.target.value))} />
        </div>
        <div className="col-md-4 form-group">
          <label className="font-weight-bold text-dark">Qualification</label>
          <input className="form-control" value={qualification} onChange={(e) => setQualification(e.target.value)} />
        </div>
        <div className="col-md-4 form-group">
          <label className="font-weight-bold text-dark">Application Deadline *</label>
          <input type="date" required className="form-control" value={applicationDeadline} onChange={(e) => setApplicationDeadline(e.target.value)} />
        </div>
      </div>

      <div className="row align-items-center mb-3">
        <div className="col-md-4 form-group">
          <label className="font-weight-bold text-dark">Min Salary (NGN)</label>
          <input type="number" className="form-control" value={salaryMin} onChange={(e) => setSalaryMin(e.target.value)} />
        </div>
        <div className="col-md-4 form-group">
          <label className="font-weight-bold text-dark">Max Salary (NGN)</label>
          <input type="number" className="form-control" value={salaryMax} onChange={(e) => setSalaryMax(e.target.value)} />
        </div>
        <div className="col-md-4 form-check pt-3 pl-4">
          <input id="sal-disc" type="checkbox" className="form-check-input" checked={salaryDisclosed} onChange={(e) => setSalaryDisclosed(e.target.checked)} />
          <label htmlFor="sal-disc" className="form-check-label text-dark small">Display salary publicly</label>
        </div>
      </div>

      <div className="form-group">
        <label className="font-weight-bold text-dark">Job Description *</label>
        <textarea required rows={5} className="form-control" value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <div className="form-group">
        <label className="font-weight-bold text-dark">Responsibilities (Optional)</label>
        <textarea rows={3} className="form-control" value={responsibilities} onChange={(e) => setResponsibilities(e.target.value)} />
      </div>
      <div className="form-group">
        <label className="font-weight-bold text-dark">Requirements &amp; Qualifications *</label>
        <textarea required rows={4} className="form-control" value={requirements} onChange={(e) => setRequirements(e.target.value)} />
      </div>

      <div className="d-flex flex-wrap" style={{ gap: '10px' }}>
        <button type="submit" disabled={loading} className="btn btn-primary py-2 px-5">
          {loading ? 'Submitting...' : isStaff ? 'Publish Verified Vacancy' : 'Submit Vacancy for Approval'}
        </button>
        {!isStaff && (
          <button type="button" disabled={loading} onClick={() => submitJob(true)} className="btn btn-outline-secondary py-2 px-4">
            Save as Draft
          </button>
        )}
      </div>
    </form>
  );
}
