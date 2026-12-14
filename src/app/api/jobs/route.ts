import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { computeDuplicateHash, expirePastDueJobs, slugify } from '@/lib/jobs';
import { writeAuditLog } from '@/lib/audit';

export async function GET(req: Request) {
  await expirePastDueJobs();
  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q')?.trim();
  const employer = searchParams.get('employer')?.trim();
  const category = searchParams.get('category')?.trim();
  const industry = searchParams.get('industry')?.trim();
  const country = searchParams.get('country')?.trim();
  const state = searchParams.get('state')?.trim();
  const city = searchParams.get('city')?.trim();
  const location = searchParams.get('location')?.trim();
  const employmentType = searchParams.get('employmentType')?.trim();
  const workMode = searchParams.get('workMode')?.trim();
  const careerLevel = searchParams.get('careerLevel')?.trim();
  const qualification = searchParams.get('qualification')?.trim();
  const minSalary = searchParams.get('minSalary') ? Number(searchParams.get('minSalary')) : undefined;
  const maxExp = searchParams.get('maxExp') ? Number(searchParams.get('maxExp')) : undefined;
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const limit = Math.min(50, Math.max(1, Number(searchParams.get('limit') || 15)));

  const where: Record<string, unknown> = {
    approvalStatus: 'APPROVED',
    deletedAt: null,
    expiresAt: { gte: new Date() },
  };

  if (q) {
    where.OR = [
      { title: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
      { employerDisplayName: { contains: q, mode: 'insensitive' } },
    ];
  }
  if (employer) where.employerDisplayName = { contains: employer, mode: 'insensitive' };
  if (category) where.category = { slug: category };
  if (industry) where.industry = { contains: industry, mode: 'insensitive' };
  if (country) where.country = { contains: country, mode: 'insensitive' };
  if (state) where.state = { contains: state, mode: 'insensitive' };
  if (city) where.city = { contains: city, mode: 'insensitive' };
  if (location) where.locationDisplay = { contains: location, mode: 'insensitive' };
  if (employmentType) where.employmentType = employmentType;
  if (workMode) where.workMode = workMode;
  if (careerLevel) where.careerLevel = careerLevel;
  if (qualification) where.qualification = { contains: qualification, mode: 'insensitive' };
  if (minSalary && !Number.isNaN(minSalary)) where.salaryMax = { gte: minSalary };
  if (maxExp !== undefined && !Number.isNaN(maxExp)) where.experienceMinYears = { lte: maxExp };

  const [total, jobs] = await Promise.all([
    prisma.job.count({ where }),
    prisma.job.findMany({
      where,
      include: {
        category: true,
        employer: { select: { companyName: true, verificationStatus: true, logoUrl: true } },
      },
      orderBy: [{ isUrgent: 'desc' }, { isFeatured: 'desc' }, { publishedAt: 'desc' }, { createdAt: 'desc' }],
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return NextResponse.json({ total, page, limit, jobs });
}

const createJobSchema = z.object({
  title: z.string().min(3).max(150),
  employerDisplayName: z.string().min(2).max(140).optional(),
  categoryId: z.string().optional().nullable(),
  description: z.string().min(30),
  requirements: z.string().min(15),
  responsibilities: z.string().optional(),
  industry: z.string().min(2).max(100),
  country: z.string().min(2).max(80).default('Nigeria'),
  state: z.string().min(2).max(80).default('Lagos'),
  city: z.string().max(80).optional(),
  workMode: z.enum(['ONSITE', 'HYBRID', 'REMOTE']).default('ONSITE'),
  employmentType: z.enum([
    'FULL_TIME',
    'PART_TIME',
    'CONTRACT',
    'TEMPORARY',
    'INTERNSHIP',
    'GRADUATE_TRAINEE',
    'REMOTE',
    'FREELANCE',
  ]),
  careerLevel: z.string().default('Mid-Level'),
  experienceMinYears: z.coerce.number().int().min(0).max(40).default(0),
  qualification: z.string().max(100).optional(),
  salaryMin: z.coerce.number().int().positive().optional().nullable(),
  salaryMax: z.coerce.number().int().positive().optional().nullable(),
  salaryCurrency: z.string().default('NGN'),
  salaryDisclosed: z.boolean().default(false),
  applicationDeadline: z.string().min(8),
  pricingTierSlug: z.string().optional(),
  saveAsDraft: z.boolean().default(false),
  sourceType: z.string().optional(),
  sourceName: z.string().optional(),
  sourceUrl: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || (!user.employerProfileId && !user.isStaff)) {
      return NextResponse.json({ error: 'Only registered Employers or Derech Global Staff can post vacancies.' }, { status: 403 });
    }

    const data = createJobSchema.parse(await req.json());
    const deadline = new Date(data.applicationDeadline);
    if (Number.isNaN(deadline.getTime()) || deadline <= new Date()) {
      return NextResponse.json({ error: 'Application deadline must be a valid future date.' }, { status: 400 });
    }

    let employerDisplayName = data.employerDisplayName || '';
    let employerId: string | null = null;
    if (user.employerProfileId) {
      const emp = await prisma.employerProfile.findUnique({ where: { id: user.employerProfileId } });
      if (!emp || emp.isSuspended) {
        return NextResponse.json({ error: 'Employer account is unavailable or suspended.' }, { status: 403 });
      }
      employerId = emp.id;
      employerDisplayName = emp.companyName;
    } else if (!employerDisplayName) {
      return NextResponse.json({ error: 'Employer name is required.' }, { status: 400 });
    }

    const locationDisplay = [data.city, data.state, data.country].filter(Boolean).join(', ');
    const duplicateHash = computeDuplicateHash(data.title, employerDisplayName, locationDisplay);

    // Duplicate detection check
    const existingDup = await prisma.job.findFirst({
      where: {
        duplicateHash,
        deletedAt: null,
        approvalStatus: { in: ['PENDING_APPROVAL', 'APPROVED'] },
      },
    });
    if (existingDup) {
      return NextResponse.json(
        { error: 'A duplicate active or pending vacancy with the same title, employer, and location already exists.' },
        { status: 409 }
      );
    }

    const tier = data.pricingTierSlug
      ? await prisma.jobPricingTier.findUnique({ where: { slug: data.pricingTierSlug } })
      : null;

    const approvalStatus = data.saveAsDraft
      ? 'DRAFT'
      : user.isStaff
      ? 'APPROVED'
      : 'PENDING_APPROVAL'; // Strict rule: Employer posts require Admin approval

    const slug = `${slugify(data.title)}-${Math.random().toString(36).slice(2, 7)}`;

    const job = await prisma.job.create({
      data: {
        slug,
        employerId,
        employerDisplayName,
        categoryId: data.categoryId || null,
        title: data.title.trim(),
        description: data.description.trim(),
        requirements: data.requirements.trim(),
        responsibilities: data.responsibilities?.trim() || null,
        industry: data.industry.trim(),
        country: data.country.trim(),
        state: data.state.trim(),
        city: data.city?.trim() || null,
        locationDisplay,
        workMode: data.workMode,
        employmentType: data.employmentType,
        careerLevel: data.careerLevel,
        experienceMinYears: data.experienceMinYears,
        qualification: data.qualification || null,
        salaryMin: data.salaryMin || null,
        salaryMax: data.salaryMax || null,
        salaryCurrency: data.salaryCurrency,
        salaryDisclosed: data.salaryDisclosed,
        applicationDeadline: deadline,
        expiresAt: deadline,
        pricingTierSlug: tier?.slug || null,
        isFeatured: user.isStaff ? Boolean(tier?.isFeatured) : false,
        isUrgent: user.isStaff ? Boolean(tier?.isUrgent) : false,
        sourceType: user.isStaff ? data.sourceType || 'ADMIN_CURATED' : 'DIRECT_EMPLOYER',
        sourceName: data.sourceName || null,
        sourceUrl: data.sourceUrl || null,
        approvalStatus,
        publishedAt: approvalStatus === 'APPROVED' ? new Date() : null,
        approvedAt: approvalStatus === 'APPROVED' ? new Date() : null,
        approvedById: approvalStatus === 'APPROVED' ? user.id : null,
      },
    });

    // If employer selected a paid tier & not a draft, generate Invoice cleanly
    let invoiceNumber: string | null = null;
    if (employerId && tier && tier.priceNgn > 0 && !data.saveAsDraft) {
      invoiceNumber = `INV-JOB-${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;
      await prisma.invoice.create({
        data: {
          invoiceNumber,
          employerId,
          userId: user.id,
          customerName: employerDisplayName,
          customerEmail: user.email,
          sourceType: 'JOB_LISTING',
          sourceId: job.id,
          description: `${tier.name}: ${job.title}`,
          amountNgn: tier.priceNgn,
          status: 'UNPAID',
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      });
    }

    await writeAuditLog({
      actorUserId: user.id,
      actorEmail: user.email,
      action: 'CREATE',
      entityType: 'Job',
      entityId: job.id,
      summary: `Submitted job "${job.title}" (${approvalStatus})`,
    });

    return NextResponse.json({ ok: true, job, invoiceNumber });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors[0]?.message || 'Invalid vacancy fields.' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Unable to save job posting.' }, { status: 500 });
  }
}
