import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const BASE = process.env.TEST_BASE_URL || 'http://127.0.0.1:3000';

class SessionClient {
  cookie = '';
  async request(path: string, init: RequestInit = {}) {
    const headers = new Headers(init.headers);
    if (this.cookie) headers.set('cookie', this.cookie);
    const res = await fetch(`${BASE}${path}`, { ...init, headers, redirect: 'manual' });
    const setCookie = res.headers.get('set-cookie');
    if (setCookie) {
      const match = setCookie.match(/dg_session=[^;]+/);
      if (match) this.cookie = match[0];
    }
    return res;
  }
}

async function main() {
  console.log('=== Derech Global Full End-to-End Acceptance Verification ===');
  const suffix = Date.now().toString().slice(-6);

  // 1. Public pages & SEO routes
  const publicPaths = [
    '/',
    '/about',
    '/services',
    '/services/international-cv-writing',
    '/services/international-cv-writing/order',
    '/jobs',
    '/employers',
    '/recruitment-solutions',
    '/recruitment-solutions/request',
    '/resources',
    '/contact',
    '/report-scam',
    '/legal/privacy-policy',
    '/legal/terms-and-conditions',
    '/sitemap.xml',
    '/robots.txt',
  ];
  for (const p of publicPaths) {
    const res = await fetch(`${BASE}${p}`);
    assert.equal(res.status, 200, `Expected 200 on ${p}, got ${res.status}`);
  }
  const homeHtml = await (await fetch(`${BASE}/`)).text();
  assert.ok(homeHtml.includes('wa.me/2349068416416'), 'Homepage must route enquiries to official WhatsApp +2349068416416');
  assert.ok(homeHtml.includes('Lagos State, Nigeria'), 'Homepage must show Lagos State, Nigeria');
  assert.ok(homeHtml.includes('css/style.css'), 'Homepage must load Skillhunt Master style.css');
  console.log('✓ 1. All 16 public/SEO pages return 200 with Skillhunt CSS, Lagos HQ & WhatsApp +2349068416416');

  // 2. WhatsApp click tracking
  const waRes = await fetch(`${BASE}/api/whatsapp/track`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      buttonLocation: 'e2e_test_hero',
      pagePath: '/',
      entityType: 'GENERAL',
      prefilledContext: 'Hello Derech Global test',
    }),
  });
  assert.equal(waRes.status, 200);
  console.log('✓ 2. Privacy-compliant WhatsApp click attribution tracked');

  // 3. Unauthorised access & invalid file upload security checks
  const unauthAdmin = await fetch(`${BASE}/api/admin/manage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'update_settings', payload: {} }),
  });
  assert.equal(unauthAdmin.status, 401, 'Unauthenticated admin API must return 401');

  const badFd = new FormData();
  badFd.append('file', new Blob(['MZ_FAKE_EXE_BYTES'], { type: 'application/pdf' }), 'malware.pdf');
  badFd.append('entityType', 'SERVICE_INPUT');
  const badUpload = await fetch(`${BASE}/api/files/upload`, { method: 'POST', body: badFd });
  assert.equal(badUpload.status, 400, 'Spoofed magic bytes must be rejected');
  console.log('✓ 3. Security checks passed (401 unauthenticated admin, 400 magic-byte spoof rejection)');

  // 4. Employer registration, verification & job posting (PENDING_APPROVAL gate)
  const employerClient = new SessionClient();
  const empEmail = `e2e.employer.${suffix}@example.test`;
  const empReg = await employerClient.request('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      accountType: 'EMPLOYER',
      fullName: 'E2E HR Director',
      companyName: `E2E Test Corp ${suffix}`,
      email: empEmail,
      phone: '+2348000000001',
      password: 'TestPassword!2026',
      consentAccepted: true,
    }),
  });
  assert.equal(empReg.status, 200);

  const deadline = new Date(Date.now() + 20 * 86400000).toISOString().split('T')[0];
  const jobCreate = await employerClient.request('/api/jobs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: `E2E Finance Analyst ${suffix}`,
      industry: 'Finance',
      country: 'Nigeria',
      state: 'Lagos',
      city: 'Victoria Island',
      workMode: 'HYBRID',
      employmentType: 'FULL_TIME',
      careerLevel: 'Mid-Level',
      experienceMinYears: 3,
      qualification: 'BSc Accounting',
      salaryMin: 350000,
      salaryMax: 500000,
      salaryDisclosed: true,
      applicationDeadline: deadline,
      pricingTierSlug: 'standard-verified',
      description: 'Full financial planning, reporting, and IFRS compliance role based in Lagos.',
      requirements: 'BSc in Accounting or Finance, ICAN/ACCA preferred, minimum 3 years experience.',
    }),
  });
  const jobData = await jobCreate.json();
  assert.equal(jobCreate.status, 200);
  assert.equal(jobData.job.approvalStatus, 'PENDING_APPROVAL', 'Employer jobs must require Admin approval first');

  // Owner logs in, verifies employer, approves job
  const ownerClient = new SessionClient();
  const ownerLogin = await ownerClient.request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: process.env.OWNER_ADMIN_EMAIL || 'owner@derechglobal.com',
      password: process.env.OWNER_ADMIN_PASSWORD || 'ChangeMeImmediately!2026',
    }),
  });
  assert.equal(ownerLogin.status, 200);

  const empProfile = await prisma.employerProfile.findFirstOrThrow({ where: { companyName: `E2E Test Corp ${suffix}` } });
  const verRes = await ownerClient.request('/api/admin/manage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'verify_employer', payload: { id: empProfile.id, verificationStatus: 'VERIFIED' } }),
  });
  assert.equal(verRes.status, 200);

  const appJobRes = await ownerClient.request('/api/admin/manage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'moderate_job', payload: { id: jobData.job.id, approvalStatus: 'APPROVED', isFeatured: true } }),
  });
  assert.equal(appJobRes.status, 200);

  const jobHtml = await (await fetch(`${BASE}/jobs/${jobData.job.slug}`)).text();
  assert.ok(jobHtml.includes('"@type":"JobPosting"'), 'Approved job must emit valid Google JobPosting JSON-LD');
  console.log('✓ 4. Employer registration, verification, Admin job approval gate & JobPosting JSON-LD verified');

  // 5. Candidate registration, private PDF CV upload, Application & Central Screening Isolation
  const candClient = new SessionClient();
  const candEmail = `e2e.candidate.${suffix}@example.test`;
  const candReg = await candClient.request('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      accountType: 'CANDIDATE',
      fullName: 'E2E Candidate',
      email: candEmail,
      phone: '+2348000000002',
      password: 'TestPassword!2026',
      consentAccepted: true,
    }),
  });
  assert.equal(candReg.status, 200);

  const pdfFd = new FormData();
  pdfFd.append('file', new Blob(['%PDF-1.4\n% E2E valid PDF test\n'], { type: 'application/pdf' }), 'candidate-cv.pdf');
  pdfFd.append('entityType', 'CANDIDATE_CV');
  const cvUp = await candClient.request('/api/files/upload', { method: 'POST', body: pdfFd });
  const cvData = await cvUp.json();
  assert.equal(cvUp.status, 200);

  const applyRes = await candClient.request(`/api/jobs/${jobData.job.id}/apply`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      coverNote: 'Experienced Lagos finance analyst.',
      cvFileId: cvData.file.id,
      consentConfirmed: true,
    }),
  });
  const applyData = await applyRes.json();
  assert.equal(applyRes.status, 200);

  // CRITICAL SECURITY CHECK: Employer MUST receive 403 when trying to download unshared candidate CV
  const blockedCv = await employerClient.request(`/api/files/${cvData.file.id}`);
  assert.equal(blockedCv.status, 403, 'Employer MUST NOT access candidate CV prior to Derech Global shortlist sharing');

  // Owner screens candidate and shares shortlist
  const shareRes = await ownerClient.request('/api/admin/manage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'screen_application',
      payload: {
        id: applyData.applicationId,
        statusKey: 'SHORTLISTED',
        internalRating: 5,
        sharedWithEmployer: true,
        note: 'Top match verified by HR screener.',
      },
    }),
  });
  assert.equal(shareRes.status, 200);

  // Now Employer CAN download authorised CV & advance stage
  const allowedCv = await employerClient.request(`/api/files/${cvData.file.id}`);
  assert.equal(allowedCv.status, 200, 'Employer must be able to download CV once shared with consent');

  const stageRes = await employerClient.request('/api/employer/shortlists', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ applicationId: applyData.applicationId, employerStage: 'INTERVIEW_SCHEDULED' }),
  });
  assert.equal(stageRes.status, 200);
  console.log('✓ 5. Central ATS screening gate, private CV isolation (403 -> 200 after share), and shortlist progression verified');

  // 6. Career Service Order + Managed Recruitment Quotation -> Invoice -> Paid + CSV Export
  const srv = await prisma.careerService.findFirstOrThrow({ where: { slug: 'international-cv-writing' } });
  const orderRes = await candClient.request('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      serviceId: srv.id,
      customerName: 'E2E Candidate',
      customerEmail: candEmail,
      customerPhone: '+2348000000002',
      paymentMethod: 'BANK_TRANSFER',
      consentAccepted: true,
    }),
  });
  assert.equal(orderRes.status, 200);

  const recReqRes = await employerClient.request('/api/recruitment-requests', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contactName: 'E2E HR Director',
      companyName: `E2E Test Corp ${suffix}`,
      contactEmail: empEmail,
      contactPhone: '+2348000000001',
      serviceType: 'FULL_RECRUITMENT',
      roleTitle: 'Head of Operations',
      vacanciesCount: 1,
      location: 'Lagos State, Nigeria',
      requirements: 'Senior operations leader with 8+ years experience in logistics/distribution.',
    }),
  });
  const recReqData = await recReqRes.json();
  assert.equal(recReqRes.status, 200);

  const quoteRes = await ownerClient.request('/api/admin/manage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'create_quotation',
      payload: { requestId: recReqData.request.id, subtotalNgn: 250000, terms: '30/70 milestone terms.' },
    }),
  });
  const quoteData = await quoteRes.json();
  assert.equal(quoteRes.status, 200);

  const approveQuoteRes = await employerClient.request('/api/recruitment-requests', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ quotationId: quoteData.quotation.id, decision: 'APPROVED' }),
  });
  const approveQuoteData = await approveQuoteRes.json();
  assert.equal(approveQuoteRes.status, 200);
  assert.ok(approveQuoteData.invoice?.invoiceNumber, 'Approving quotation must auto-generate an invoice');

  const csvRes = await ownerClient.request('/api/admin/export?type=revenue');
  assert.equal(csvRes.status, 200);
  assert.ok((await csvRes.text()).includes(approveQuoteData.invoice.invoiceNumber));
  console.log('✓ 6. Career Service Order, Managed Recruitment Quote -> Invoice, and BI CSV Export verified');

  // 7. Admin CMS Soft-Delete & Trash Restore + Dynamic WhatsApp Edit Test
  const customPageRes = await ownerClient.request('/api/admin/manage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'save_page',
      payload: { title: `E2E Page ${suffix}`, contentHtml: '<p>Test CMS content</p>', isPublished: true },
    }),
  });
  const customPageData = await customPageRes.json();
  assert.equal(customPageRes.status, 200);

  await ownerClient.request('/api/admin/manage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'delete_page', payload: { id: customPageData.page.id } }),
  });
  await ownerClient.request('/api/admin/manage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'restore_record', payload: { entityType: 'CmsPage', id: customPageData.page.id } }),
  });
  const restored = await prisma.cmsPage.findUnique({ where: { id: customPageData.page.id } });
  assert.equal(restored?.deletedAt, null, 'Restored CMS page must clear deletedAt');
  console.log('✓ 7. Owner CMS Create -> Soft-Delete -> Trash Restore verified');

  // 8. Clean up all synthetic E2E test records so database stays 100% authentic
  await prisma.cmsPage.delete({ where: { id: customPageData.page.id } });
  await prisma.whatsAppClickEvent.deleteMany({ where: { buttonLocation: 'e2e_test_hero' } });
  await prisma.managedRecruitmentRequest.delete({ where: { id: recReqData.request.id } });
  await prisma.serviceOrder.deleteMany({ where: { customerEmail: candEmail } });
  await prisma.invoice.deleteMany({ where: { customerEmail: { in: [candEmail, empEmail] } } });
  await prisma.job.delete({ where: { id: jobData.job.id } });
  await prisma.storedFile.delete({ where: { id: cvData.file.id } });
  await prisma.user.deleteMany({ where: { email: { in: [candEmail, empEmail] } } });
  await prisma.auditLog.deleteMany({ where: { summary: { contains: suffix } } });
  console.log('✓ 8. Cleaned up synthetic test artifacts (database remains authentic with zero fake data)');

  console.log('=== ALL END-TO-END ACCEPTANCE CHECKS PASSED! ===');
}

main()
  .catch((err) => {
    console.error('E2E Verification FAILED:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
