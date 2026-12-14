import crypto from 'crypto';
import { prisma } from './prisma';

export function computeDuplicateHash(title: string, employerName: string, location: string): string {
  const norm = `${title.trim().toLowerCase().replace(/\s+/g, ' ')}|${employerName
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')}|${location.trim().toLowerCase().replace(/\s+/g, ' ')}`;
  return crypto.createHash('sha256').update(norm).digest('hex').slice(0, 32);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export async function expirePastDueJobs() {
  const now = new Date();
  await prisma.job.updateMany({
    where: {
      approvalStatus: 'APPROVED',
      deletedAt: null,
      OR: [{ expiresAt: { lt: now } }, { applicationDeadline: { lt: now } }],
    },
    data: { approvalStatus: 'EXPIRED' },
  });
}

export const EMPLOYMENT_TYPE_LABELS: Record<string, string> = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
  CONTRACT: 'Contract',
  TEMPORARY: 'Temporary',
  INTERNSHIP: 'Internship',
  GRADUATE_TRAINEE: 'Graduate Trainee',
  REMOTE: 'Remote',
  FREELANCE: 'Freelance',
};

const SCHEMA_EMPLOYMENT_TYPE: Record<string, string> = {
  FULL_TIME: 'FULL_TIME',
  PART_TIME: 'PART_TIME',
  CONTRACT: 'CONTRACTOR',
  TEMPORARY: 'TEMPORARY',
  INTERNSHIP: 'INTERN',
  GRADUATE_TRAINEE: 'FULL_TIME',
  REMOTE: 'FULL_TIME',
  FREELANCE: 'CONTRACTOR',
};

export function buildJobPostingJsonLd(job: {
  slug: string;
  title: string;
  description: string;
  employerDisplayName: string;
  country: string;
  state: string;
  city: string | null;
  workMode: string;
  employmentType: string;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string;
  salaryDisclosed: boolean;
  publishedAt: Date | null;
  createdAt: Date;
  applicationDeadline: Date;
  approvalStatus: string;
}, domain: string) {
  // Google policy: never emit JobPosting structured data for expired/closed jobs
  if (job.approvalStatus !== 'APPROVED' || job.applicationDeadline < new Date()) {
    return null;
  }

  const base: Record<string, unknown> = {
    '@context': 'https://schema.org/',
    '@type': 'JobPosting',
    title: job.title,
    description: job.description,
    identifier: {
      '@type': 'PropertyValue',
      name: 'Derech Global',
      value: job.slug,
    },
    datePosted: (job.publishedAt || job.createdAt).toISOString().split('T')[0],
    validThrough: job.applicationDeadline.toISOString(),
    employmentType: SCHEMA_EMPLOYMENT_TYPE[job.employmentType] || 'FULL_TIME',
    hiringOrganization: {
      '@type': 'Organization',
      name: job.employerDisplayName,
      sameAs: domain,
    },
  };

  if (job.workMode === 'REMOTE') {
    base.jobLocationType = 'TELECOMMUTE';
    base.applicantLocationRequirements = {
      '@type': 'Country',
      name: job.country || 'Nigeria',
    };
  } else {
    base.jobLocation = {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: job.city || job.state,
        addressRegion: job.state,
        addressCountry: job.country === 'Nigeria' ? 'NG' : job.country,
      },
    };
  }

  if (job.salaryDisclosed && (job.salaryMin || job.salaryMax)) {
    base.baseSalary = {
      '@type': 'MonetaryAmount',
      currency: job.salaryCurrency || 'NGN',
      value: {
        '@type': 'QuantitativeValue',
        minValue: job.salaryMin || job.salaryMax,
        maxValue: job.salaryMax || job.salaryMin,
        unitText: 'MONTH',
      },
    };
  }

  return base;
}

export function calculateProfileCompletion(profile: {
  headline?: string | null;
  bio?: string | null;
  highestQualification?: string | null;
  qualifications?: unknown;
  workExperience?: unknown;
  skills?: unknown;
  cvFileId?: string | null;
  preferredLocations?: unknown;
}): number {
  let score = 20; // Account created
  if (profile.headline) score += 10;
  if (profile.bio) score += 10;
  if (profile.highestQualification) score += 10;
  if (Array.isArray(profile.qualifications) && profile.qualifications.length > 0) score += 10;
  if (Array.isArray(profile.workExperience) && profile.workExperience.length > 0) score += 10;
  if (Array.isArray(profile.skills) && profile.skills.length > 0) score += 10;
  if (profile.cvFileId) score += 15;
  if (Array.isArray(profile.preferredLocations) && profile.preferredLocations.length > 0) score += 5;
  return Math.min(100, score);
}
