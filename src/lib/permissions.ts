export const PERMISSIONS = {
  // CMS & Branding
  CMS_MANAGE: 'cms:manage',
  BLOG_MANAGE: 'blog:manage',
  SETTINGS_WHATSAPP: 'settings:whatsapp',
  SETTINGS_SYSTEM: 'settings:system',

  // Career Services
  SERVICES_MANAGE: 'services:manage',
  ORDERS_VIEW: 'orders:view',
  ORDERS_MANAGE: 'orders:manage',

  // Jobs & Employers
  JOBS_VIEW: 'jobs:view',
  JOBS_MODERATE: 'jobs:moderate',
  EMPLOYERS_VIEW: 'employers:view',
  EMPLOYERS_VERIFY: 'employers:verify',

  // Candidates & Central ATS
  CANDIDATES_VIEW: 'candidates:view',
  CANDIDATES_MANAGE: 'candidates:manage',
  ATS_SCREEN: 'ats:screen',
  ATS_SHARE_SHORTLIST: 'ats:share_shortlist',

  // Managed Recruitment
  RECRUITMENT_VIEW: 'recruitment:view',
  RECRUITMENT_MANAGE: 'recruitment:manage',

  // Finance
  FINANCE_VIEW: 'finance:view',
  FINANCE_MANAGE: 'finance:manage',

  // Governance & Owner-Only
  STAFF_MANAGE: 'staff:manage',
  AUDIT_VIEW: 'audit:view',
  TRASH_RESTORE: 'trash:restore',
  EXPORT_DATA: 'export:data',
} as const;

export type PermissionKey = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ALL_PERMISSIONS: PermissionKey[] = Object.values(PERMISSIONS);

export const DEFAULT_ROLE_DEFINITIONS: Array<{
  key: string;
  name: string;
  description: string;
  isStaff: boolean;
  permissions: PermissionKey[];
}> = [
  {
    key: 'SUPER_ADMIN',
    name: 'Super Administrator (Owner)',
    description: 'Full unrestricted business owner authority across all modules, staff permissions, settings, backups, and recovery.',
    isStaff: true,
    permissions: ALL_PERMISSIONS,
  },
  {
    key: 'WEBSITE_MANAGER',
    name: 'Website Manager',
    description: 'Manages website pages, branding, services, orders, jobs moderation, and blog content.',
    isStaff: true,
    permissions: [
      PERMISSIONS.CMS_MANAGE,
      PERMISSIONS.BLOG_MANAGE,
      PERMISSIONS.SETTINGS_WHATSAPP,
      PERMISSIONS.SERVICES_MANAGE,
      PERMISSIONS.ORDERS_VIEW,
      PERMISSIONS.ORDERS_MANAGE,
      PERMISSIONS.JOBS_VIEW,
      PERMISSIONS.JOBS_MODERATE,
      PERMISSIONS.EMPLOYERS_VIEW,
    ],
  },
  {
    key: 'RECRUITMENT_MANAGER',
    name: 'Recruitment Manager',
    description: 'Oversees employers, jobs moderation, central ATS screening, shortlist sharing, and managed recruitment.',
    isStaff: true,
    permissions: [
      PERMISSIONS.JOBS_VIEW,
      PERMISSIONS.JOBS_MODERATE,
      PERMISSIONS.EMPLOYERS_VIEW,
      PERMISSIONS.EMPLOYERS_VERIFY,
      PERMISSIONS.CANDIDATES_VIEW,
      PERMISSIONS.ATS_SCREEN,
      PERMISSIONS.ATS_SHARE_SHORTLIST,
      PERMISSIONS.RECRUITMENT_VIEW,
      PERMISSIONS.RECRUITMENT_MANAGE,
    ],
  },
  {
    key: 'RECRUITMENT_OFFICER',
    name: 'Recruitment Officer',
    description: 'Assists with vacancy listings, screening candidates, and preparing employer shortlists.',
    isStaff: true,
    permissions: [
      PERMISSIONS.JOBS_VIEW,
      PERMISSIONS.EMPLOYERS_VIEW,
      PERMISSIONS.CANDIDATES_VIEW,
      PERMISSIONS.ATS_SCREEN,
      PERMISSIONS.ATS_SHARE_SHORTLIST,
      PERMISSIONS.RECRUITMENT_VIEW,
    ],
  },
  {
    key: 'HR_SCREENER',
    name: 'HR Screener',
    description: 'Reviews incoming applications, scores candidates, and adds internal screening notes.',
    isStaff: true,
    permissions: [
      PERMISSIONS.JOBS_VIEW,
      PERMISSIONS.CANDIDATES_VIEW,
      PERMISSIONS.ATS_SCREEN,
    ],
  },
  {
    key: 'CONTENT_EDITOR',
    name: 'Content Editor',
    description: 'Publishes and edits career resources, blog articles, FAQs, and CMS pages.',
    isStaff: true,
    permissions: [PERMISSIONS.CMS_MANAGE, PERMISSIONS.BLOG_MANAGE],
  },
  {
    key: 'FINANCE_OFFICER',
    name: 'Finance Officer',
    description: 'Manages service pricing, invoices, payments, refunds, and financial reports.',
    isStaff: true,
    permissions: [
      PERMISSIONS.SERVICES_MANAGE,
      PERMISSIONS.ORDERS_VIEW,
      PERMISSIONS.EMPLOYERS_VIEW,
      PERMISSIONS.RECRUITMENT_VIEW,
      PERMISSIONS.FINANCE_VIEW,
      PERMISSIONS.FINANCE_MANAGE,
      PERMISSIONS.EXPORT_DATA,
    ],
  },
  {
    key: 'CUSTOMER_SUPPORT',
    name: 'Customer Support Officer',
    description: 'Supports customers on service orders and general enquiries without access to sensitive finance or private ATS data.',
    isStaff: true,
    permissions: [PERMISSIONS.ORDERS_VIEW, PERMISSIONS.JOBS_VIEW, PERMISSIONS.EMPLOYERS_VIEW],
  },
  {
    key: 'CANDIDATE',
    name: 'Candidate',
    description: 'Job seeker & career service customer.',
    isStaff: false,
    permissions: [],
  },
  {
    key: 'EMPLOYER',
    name: 'Employer',
    description: 'Hiring organisation & managed recruitment client.',
    isStaff: false,
    permissions: [],
  },
];

export function hasPermission(
  roleKey: string,
  rolePermissions: unknown,
  required: PermissionKey
): boolean {
  if (roleKey === 'SUPER_ADMIN') return true;
  if (!Array.isArray(rolePermissions)) return false;
  return rolePermissions.includes(required);
}
