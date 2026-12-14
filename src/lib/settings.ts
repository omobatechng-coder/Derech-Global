import { prisma } from './prisma';

export interface SiteConfig {
  businessName: string;
  tagline: string;
  location: string;
  whatsappNumber: string;
  whatsappDigits: string;
  businessEmail: string;
  domain: string;
  heroSubheading: string;
  heroHeadline: string;
  heroHighlight: string;
  primaryGateway: string;
  bankAccountDetails: string;
  seoTitle: string;
  seoDescription: string;
  socialFacebook: string;
  socialInstagram: string;
  socialLinkedin: string;
  socialTwitter: string;
  waTemplateGeneral: string;
  waTemplateService: string;
  waTemplateJob: string;
  waTemplateEmployer: string;
  waTemplateRecruitment: string;
}

export const DEFAULT_SETTINGS: Record<string, { value: string; group: string; label: string }> = {
  business_name: { value: 'Derech Global', group: 'general', label: 'Business Name' },
  tagline: { value: 'Paving Global Paths for Careers and Businesses.', group: 'general', label: 'Brand Tagline' },
  location: { value: 'Lagos State, Nigeria', group: 'general', label: 'Operating Location' },
  whatsapp_number: { value: '+2349068416416', group: 'whatsapp', label: 'Official WhatsApp Number' },
  business_email: { value: 'hello@derechglobal.com', group: 'general', label: 'Business Email Address' },
  domain: { value: 'https://derechglobal.com', group: 'general', label: 'Primary Domain URL' },
  hero_subheading: {
    value: 'Paving Global Paths for Careers and Businesses — Lagos, Nigeria & International',
    group: 'homepage',
    label: 'Homepage Hero Subheading',
  },
  hero_headline: {
    value: 'Advance Your Career & Hire',
    group: 'homepage',
    label: 'Homepage Hero Headline',
  },
  hero_highlight: {
    value: 'Verified Talent',
    group: 'homepage',
    label: 'Homepage Hero Highlight Text',
  },
  primary_gateway: { value: 'PAYSTACK', group: 'payments', label: 'Primary Payment Gateway (PAYSTACK / FLUTTERWAVE)' },
  bank_account_details: {
    value: 'Account Name: Derech Global | Bank: To be configured by Owner in Admin Settings | Account Number: Pending Owner Update',
    group: 'payments',
    label: 'Manual Bank Transfer Invoice Details',
  },
  seo_title: {
    value: 'Derech Global | Career Development, Recruitment & Verified Jobs in Nigeria',
    group: 'seo',
    label: 'Default SEO Title',
  },
  seo_description: {
    value: 'Derech Global connects ambitious professionals and verified employers across Lagos, Nigeria and international markets with professional CV writing, career development services, and managed recruitment.',
    group: 'seo',
    label: 'Default SEO Meta Description',
  },
  social_facebook: { value: 'https://facebook.com', group: 'branding', label: 'Facebook URL' },
  social_instagram: { value: 'https://instagram.com', group: 'branding', label: 'Instagram URL' },
  social_linkedin: { value: 'https://linkedin.com', group: 'branding', label: 'LinkedIn URL' },
  social_twitter: { value: 'https://x.com', group: 'branding', label: 'X / Twitter URL' },
  wa_template_general: {
    value: 'Hello Derech Global. I would like to make an enquiry about your services.',
    group: 'whatsapp',
    label: 'WhatsApp General Enquiry Message',
  },
  wa_template_service: {
    value: 'Hello Derech Global. I am interested in your [SERVICE_TITLE] service. Please provide more information.',
    group: 'whatsapp',
    label: 'WhatsApp Career Service Message',
  },
  wa_template_job: {
    value: 'Hello Derech Global. I would like to enquire about the vacancy for [JOB_TITLE].',
    group: 'whatsapp',
    label: 'WhatsApp Job Enquiry Message',
  },
  wa_template_employer: {
    value: 'Hello Derech Global. I represent [COMPANY_NAME] and would like information about your recruitment services.',
    group: 'whatsapp',
    label: 'WhatsApp Employer Enquiry Message',
  },
  wa_template_recruitment: {
    value: 'Hello Derech Global. I would like to discuss managed recruitment support for our organisation.',
    group: 'whatsapp',
    label: 'WhatsApp Managed Recruitment Message',
  },
};

export function sanitizeWhatsAppDigits(num: string): string {
  return num.replace(/[^0-9]/g, '') || '2349068416416';
}

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  const digits = sanitizeWhatsAppDigits(whatsappNumber);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export async function getSiteConfig(): Promise<SiteConfig> {
  const rows = await prisma.siteSetting.findMany().catch(() => []);
  const map = new Map<string, string>();
  for (const [k, def] of Object.entries(DEFAULT_SETTINGS)) {
    map.set(k, def.value);
  }
  for (const r of rows) {
    map.set(r.key, r.value);
  }
  const whatsappNumber = map.get('whatsapp_number') || '+2349068416416';
  return {
    businessName: map.get('business_name') || 'Derech Global',
    tagline: map.get('tagline') || 'Paving Global Paths for Careers and Businesses.',
    location: map.get('location') || 'Lagos State, Nigeria',
    whatsappNumber,
    whatsappDigits: sanitizeWhatsAppDigits(whatsappNumber),
    businessEmail: map.get('business_email') || 'hello@derechglobal.com',
    domain: map.get('domain') || 'https://derechglobal.com',
    heroSubheading: map.get('hero_subheading') || DEFAULT_SETTINGS.hero_subheading.value,
    heroHeadline: map.get('hero_headline') || DEFAULT_SETTINGS.hero_headline.value,
    heroHighlight: map.get('hero_highlight') || DEFAULT_SETTINGS.hero_highlight.value,
    primaryGateway: map.get('primary_gateway') || 'PAYSTACK',
    bankAccountDetails: map.get('bank_account_details') || DEFAULT_SETTINGS.bank_account_details.value,
    seoTitle: map.get('seo_title') || DEFAULT_SETTINGS.seo_title.value,
    seoDescription: map.get('seo_description') || DEFAULT_SETTINGS.seo_description.value,
    socialFacebook: map.get('social_facebook') || '#',
    socialInstagram: map.get('social_instagram') || '#',
    socialLinkedin: map.get('social_linkedin') || '#',
    socialTwitter: map.get('social_twitter') || '#',
    waTemplateGeneral: map.get('wa_template_general') || DEFAULT_SETTINGS.wa_template_general.value,
    waTemplateService: map.get('wa_template_service') || DEFAULT_SETTINGS.wa_template_service.value,
    waTemplateJob: map.get('wa_template_job') || DEFAULT_SETTINGS.wa_template_job.value,
    waTemplateEmployer: map.get('wa_template_employer') || DEFAULT_SETTINGS.wa_template_employer.value,
    waTemplateRecruitment: map.get('wa_template_recruitment') || DEFAULT_SETTINGS.wa_template_recruitment.value,
  };
}

export function formatNgn(amount: number): string {
  return `₦${amount.toLocaleString('en-NG')}`;
}
