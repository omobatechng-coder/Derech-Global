import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword, requireStaffPermission, requireUser } from '@/lib/auth';
import { PERMISSIONS } from '@/lib/permissions';
import { writeAuditLog } from '@/lib/audit';
import { slugify } from '@/lib/jobs';

export async function POST(req: Request) {
  try {
    const sessionUser = await requireUser();
    if (!sessionUser.isStaff) {
      return NextResponse.json({ error: 'Insufficient role permissions.' }, { status: 403 });
    }
    const body = await req.json();
    const { action, payload = {} } = body;

    switch (action) {
      // -----------------------------------------------------------------
      // SITE SETTINGS (WHATSAPP NUMBER, BRANDING, PAYMENTS, SEO, HOMEPAGE)
      // -----------------------------------------------------------------
      case 'update_settings': {
        const isWhatsappOnly =
          Array.isArray(payload.settings) &&
          payload.settings.every((s: { key: string }) => s.key.startsWith('whatsapp') || s.key.startsWith('wa_'));
        const actor = await requireStaffPermission(
          isWhatsappOnly ? PERMISSIONS.SETTINGS_WHATSAPP : PERMISSIONS.SETTINGS_SYSTEM
        );
        for (const item of payload.settings || []) {
          if (!item.key) continue;
          await prisma.siteSetting.upsert({
            where: { key: String(item.key) },
            update: { value: String(item.value ?? '') },
            create: {
              key: String(item.key),
              value: String(item.value ?? ''),
              group: String(item.group || 'general'),
              label: item.label ? String(item.label) : String(item.key),
            },
          });
        }
        await writeAuditLog({
          actorUserId: actor.id,
          actorEmail: actor.email,
          action: 'CONFIG_CHANGE',
          entityType: 'SiteSetting',
          summary: `Updated ${(payload.settings || []).length} platform setting(s)`,
          afterJson: payload.settings,
        });
        return NextResponse.json({ ok: true });
      }

      // -----------------------------------------------------------------
      // CMS PAGES (ADD, EDIT, PUBLISH/UNPUBLISH, SOFT-DELETE)
      // -----------------------------------------------------------------
      case 'save_page': {
        const actor = await requireStaffPermission(PERMISSIONS.CMS_MANAGE);
        const slug = slugify(payload.slug || payload.title || 'page');
        const data = {
          slug,
          title: String(payload.title || '').trim(),
          subtitle: payload.subtitle ? String(payload.subtitle) : null,
          heroBreadcrumb: payload.heroBreadcrumb ? String(payload.heroBreadcrumb) : String(payload.title || ''),
          contentHtml: String(payload.contentHtml || ''),
          metaTitle: payload.metaTitle ? String(payload.metaTitle) : null,
          metaDescription: payload.metaDescription ? String(payload.metaDescription) : null,
          isPublished: Boolean(payload.isPublished ?? true),
          showInNav: Boolean(payload.showInNav ?? false),
          showInFooter: Boolean(payload.showInFooter ?? false),
        };
        const page = payload.id
          ? await prisma.cmsPage.update({ where: { id: String(payload.id) }, data })
          : await prisma.cmsPage.create({ data });
        await writeAuditLog({
          actorUserId: actor.id,
          actorEmail: actor.email,
          action: payload.id ? 'UPDATE' : 'CREATE',
          entityType: 'CmsPage',
          entityId: page.id,
          summary: `${payload.id ? 'Updated' : 'Created'} CMS page "/${page.slug}" (published: ${page.isPublished})`,
        });
        return NextResponse.json({ ok: true, page });
      }

      case 'delete_page': {
        const actor = await requireStaffPermission(PERMISSIONS.CMS_MANAGE);
        const page = await prisma.cmsPage.update({
          where: { id: String(payload.id) },
          data: { deletedAt: new Date(), isPublished: false },
        });
        await writeAuditLog({
          actorUserId: actor.id,
          actorEmail: actor.email,
          action: 'DELETE',
          entityType: 'CmsPage',
          entityId: page.id,
          summary: `Soft-deleted CMS page "${page.title}"`,
        });
        return NextResponse.json({ ok: true });
      }

      // -----------------------------------------------------------------
      // BLOG / CAREER RESOURCES & TESTIMONIALS
      // -----------------------------------------------------------------
      case 'save_post': {
        const actor = await requireStaffPermission(PERMISSIONS.BLOG_MANAGE);
        const slug = slugify(payload.slug || payload.title || 'article');
        const data = {
          slug,
          title: String(payload.title || '').trim(),
          excerpt: String(payload.excerpt || ''),
          contentHtml: String(payload.contentHtml || ''),
          category: String(payload.category || 'Career Advice'),
          coverImage: payload.coverImage ? String(payload.coverImage) : '/images/image_1.jpg',
          authorName: String(payload.authorName || 'Derech Global Editorial'),
          isPublished: Boolean(payload.isPublished ?? true),
        };
        const post = payload.id
          ? await prisma.blogPost.update({ where: { id: String(payload.id) }, data })
          : await prisma.blogPost.create({ data });
        await writeAuditLog({
          actorUserId: actor.id,
          actorEmail: actor.email,
          action: payload.id ? 'UPDATE' : 'CREATE',
          entityType: 'BlogPost',
          entityId: post.id,
          summary: `${payload.id ? 'Updated' : 'Created'} career resource "${post.title}"`,
        });
        return NextResponse.json({ ok: true, post });
      }

      case 'save_testimonial': {
        const actor = await requireStaffPermission(PERMISSIONS.CMS_MANAGE);
        const data = {
          clientName: String(payload.clientName || '').trim(),
          clientRole: String(payload.clientRole || '').trim(),
          company: payload.company ? String(payload.company) : null,
          content: String(payload.content || '').trim(),
          isVerified: Boolean(payload.isVerified ?? true),
          isPublished: Boolean(payload.isPublished ?? true),
        };
        const t = payload.id
          ? await prisma.testimonial.update({ where: { id: String(payload.id) }, data })
          : await prisma.testimonial.create({ data });
        await writeAuditLog({
          actorUserId: actor.id,
          actorEmail: actor.email,
          action: payload.id ? 'UPDATE' : 'CREATE',
          entityType: 'Testimonial',
          entityId: t.id,
          summary: `Saved verified testimonial from ${t.clientName}`,
        });
        return NextResponse.json({ ok: true, testimonial: t });
      }

      // -----------------------------------------------------------------
      // CAREER SERVICES & ORDERS
      // -----------------------------------------------------------------
      case 'save_service': {
        const actor = await requireStaffPermission(PERMISSIONS.SERVICES_MANAGE);
        const slug = slugify(payload.slug || payload.title || 'service');
        const data = {
          slug,
          title: String(payload.title || '').trim(),
          category: String(payload.category || 'CV Writing'),
          shortDescription: String(payload.shortDescription || ''),
          description: String(payload.description || ''),
          targetAudience: String(payload.targetAudience || 'Professionals & Job Seekers'),
          priceNgn: Number(payload.priceNgn) || 0,
          priceUsd: payload.priceUsd ? Number(payload.priceUsd) : null,
          deliveryDays: Number(payload.deliveryDays) || 3,
          benefits: Array.isArray(payload.benefits) ? payload.benefits : [],
          requirements: Array.isArray(payload.requirements) ? payload.requirements : [],
          isPackage: Boolean(payload.isPackage ?? false),
          isFeatured: Boolean(payload.isFeatured ?? false),
          isActive: Boolean(payload.isActive ?? true),
        };
        const before = payload.id ? await prisma.careerService.findUnique({ where: { id: String(payload.id) } }) : null;
        const service = payload.id
          ? await prisma.careerService.update({ where: { id: String(payload.id) }, data })
          : await prisma.careerService.create({ data });
        await writeAuditLog({
          actorUserId: actor.id,
          actorEmail: actor.email,
          action: payload.id ? 'UPDATE' : 'CREATE',
          entityType: 'CareerService',
          entityId: service.id,
          summary: `Saved career service "${service.title}" (₦${service.priceNgn})`,
          beforeJson: before ? { priceNgn: before.priceNgn, isActive: before.isActive } : undefined,
          afterJson: { priceNgn: service.priceNgn, isActive: service.isActive },
        });
        return NextResponse.json({ ok: true, service });
      }

      case 'delete_service': {
        const actor = await requireStaffPermission(PERMISSIONS.SERVICES_MANAGE);
        const s = await prisma.careerService.update({
          where: { id: String(payload.id) },
          data: { deletedAt: new Date(), isActive: false },
        });
        await writeAuditLog({
          actorUserId: actor.id,
          actorEmail: actor.email,
          action: 'DELETE',
          entityType: 'CareerService',
          entityId: s.id,
          summary: `Soft-deleted career service "${s.title}"`,
        });
        return NextResponse.json({ ok: true });
      }

      case 'update_order': {
        const actor = await requireStaffPermission(PERMISSIONS.ORDERS_MANAGE);
        const order = await prisma.serviceOrder.update({
          where: { id: String(payload.id) },
          data: {
            orderStatus: payload.orderStatus || undefined,
            paymentStatus: payload.paymentStatus || undefined,
            assignedStaffName: payload.assignedStaffName ?? undefined,
            deliverableFileId: payload.deliverableFileId !== undefined ? payload.deliverableFileId : undefined,
            adminNotes: payload.adminNotes ?? undefined,
          },
        });
        if (order.userId) {
          await prisma.notification.create({
            data: {
              userId: order.userId,
              type: 'SERVICE_ORDER_UPDATE',
              title: `Service Order ${order.orderNumber} Updated`,
              message: `Status: ${order.orderStatus.replace(/_/g, ' ')}.${order.deliverableFileId ? ' Your completed document is ready for secure download.' : ''}`,
              link: '/candidate',
            },
          });
        }
        await writeAuditLog({
          actorUserId: actor.id,
          actorEmail: actor.email,
          action: 'UPDATE',
          entityType: 'ServiceOrder',
          entityId: order.id,
          summary: `Updated order ${order.orderNumber} -> ${order.orderStatus} (${order.paymentStatus})`,
        });
        return NextResponse.json({ ok: true, order });
      }

      // -----------------------------------------------------------------
      // JOBS MODERATION, FEATURING & SOFT-DELETE
      // -----------------------------------------------------------------
      case 'moderate_job': {
        const actor = await requireStaffPermission(PERMISSIONS.JOBS_MODERATE);
        const job = await prisma.job.update({
          where: { id: String(payload.id) },
          data: {
            approvalStatus: payload.approvalStatus || undefined,
            isFeatured: typeof payload.isFeatured === 'boolean' ? payload.isFeatured : undefined,
            isUrgent: typeof payload.isUrgent === 'boolean' ? payload.isUrgent : undefined,
            rejectionReason: payload.rejectionReason ?? undefined,
            publishedAt: payload.approvalStatus === 'APPROVED' ? new Date() : undefined,
            approvedAt: payload.approvalStatus === 'APPROVED' ? new Date() : undefined,
            approvedById: payload.approvalStatus === 'APPROVED' ? actor.id : undefined,
            applicationDeadline: payload.applicationDeadline ? new Date(payload.applicationDeadline) : undefined,
            expiresAt: payload.applicationDeadline ? new Date(payload.applicationDeadline) : undefined,
          },
        });
        await writeAuditLog({
          actorUserId: actor.id,
          actorEmail: actor.email,
          action: payload.approvalStatus === 'APPROVED' ? 'APPROVE' : 'UPDATE',
          entityType: 'Job',
          entityId: job.id,
          summary: `Moderated job "${job.title}" -> ${job.approvalStatus} (featured: ${job.isFeatured})`,
        });
        return NextResponse.json({ ok: true, job });
      }

      case 'delete_job': {
        const actor = await requireStaffPermission(PERMISSIONS.JOBS_MODERATE);
        const job = await prisma.job.update({
          where: { id: String(payload.id) },
          data: { deletedAt: new Date(), approvalStatus: 'CLOSED' },
        });
        await writeAuditLog({
          actorUserId: actor.id,
          actorEmail: actor.email,
          action: 'DELETE',
          entityType: 'Job',
          entityId: job.id,
          summary: `Soft-deleted job "${job.title}"`,
        });
        return NextResponse.json({ ok: true });
      }

      // -----------------------------------------------------------------
      // EMPLOYER VERIFICATION & SUSPENSION
      // -----------------------------------------------------------------
      case 'verify_employer': {
        const actor = await requireStaffPermission(PERMISSIONS.EMPLOYERS_VERIFY);
        const emp = await prisma.employerProfile.update({
          where: { id: String(payload.id) },
          data: {
            verificationStatus: payload.verificationStatus || undefined,
            verificationNotes: payload.verificationNotes ?? undefined,
            isSuspended: typeof payload.isSuspended === 'boolean' ? payload.isSuspended : undefined,
            isFeatured: typeof payload.isFeatured === 'boolean' ? payload.isFeatured : undefined,
            verifiedAt: payload.verificationStatus === 'VERIFIED' ? new Date() : undefined,
            verifiedById: payload.verificationStatus === 'VERIFIED' ? actor.id : undefined,
          },
        });
        await prisma.notification.create({
          data: {
            userId: emp.userId,
            type: 'EMPLOYER_VERIFICATION',
            title: `Employer Verification: ${emp.verificationStatus}`,
            message: `Your company profile (${emp.companyName}) verification status is now ${emp.verificationStatus}.`,
            link: '/employer',
          },
        });
        await writeAuditLog({
          actorUserId: actor.id,
          actorEmail: actor.email,
          action: 'APPROVE',
          entityType: 'EmployerProfile',
          entityId: emp.id,
          summary: `Updated employer "${emp.companyName}" verification -> ${emp.verificationStatus}`,
        });
        return NextResponse.json({ ok: true, employer: emp });
      }

      // -----------------------------------------------------------------
      // CENTRAL ATS SCREENING & CONSENT-GATED SHORTLIST SHARING
      // -----------------------------------------------------------------
      case 'screen_application': {
        const needShare = payload.sharedWithEmployer === true;
        const actor = await requireStaffPermission(
          needShare ? PERMISSIONS.ATS_SHARE_SHORTLIST : PERMISSIONS.ATS_SCREEN
        );
        const existing = await prisma.application.findUniqueOrThrow({
          where: { id: String(payload.id) },
          include: { job: true, candidate: true },
        });
        if (needShare && !existing.consentConfirmed) {
          return NextResponse.json(
            { error: 'Cannot share candidate profile without verified candidate consent.' },
            { status: 400 }
          );
        }

        const updated = await prisma.application.update({
          where: { id: existing.id },
          data: {
            statusKey: payload.statusKey || undefined,
            internalRating: payload.internalRating ? Number(payload.internalRating) : undefined,
            screeningStage: needShare
              ? 'APPROVED_FOR_EMPLOYER'
              : payload.screeningStage || undefined,
            sharedWithEmployer: needShare ? true : typeof payload.sharedWithEmployer === 'boolean' ? payload.sharedWithEmployer : undefined,
            sharedAt: needShare ? new Date() : undefined,
            sharedById: needShare ? actor.id : undefined,
            employerStage: needShare ? 'NEW_SHORTLIST' : undefined,
          },
        });

        if (payload.note && String(payload.note).trim()) {
          await prisma.applicationNote.create({
            data: {
              applicationId: existing.id,
              authorId: actor.id,
              content: String(payload.note).trim(),
              isInternal: true,
            },
          });
        }

        await prisma.notification.create({
          data: {
            userId: existing.candidate.userId,
            type: 'APPLICATION_STATUS',
            title: `Application Status Updated: ${existing.job.title}`,
            message: `Your application is now: ${(updated.statusKey || '').replace(/_/g, ' ')}.`,
            link: '/candidate',
          },
        });

        await writeAuditLog({
          actorUserId: actor.id,
          actorEmail: actor.email,
          action: needShare ? 'SHARE_SHORTLIST' : 'UPDATE',
          entityType: 'Application',
          entityId: existing.id,
          summary: `${needShare ? 'Shared shortlisted candidate with employer' : 'Screened application'} for "${existing.job.title}" (status: ${updated.statusKey}, rating: ${updated.internalRating ?? '-'})`,
        });

        return NextResponse.json({ ok: true, application: updated });
      }

      // -----------------------------------------------------------------
      // MANAGED RECRUITMENT QUOTATIONS & PLACEMENT UPDATES
      // -----------------------------------------------------------------
      case 'create_quotation': {
        const actor = await requireStaffPermission(PERMISSIONS.RECRUITMENT_MANAGE);
        const reqRec = await prisma.managedRecruitmentRequest.findUniqueOrThrow({
          where: { id: String(payload.requestId) },
        });
        const subtotalNgn = Number(payload.subtotalNgn) || 0;
        const vatNgn = Number(payload.vatNgn) || 0;
        const totalNgn = subtotalNgn + vatNgn;
        const quoteNumber = `QT-${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;

        const quotation = await prisma.quotation.create({
          data: {
            quoteNumber,
            requestId: reqRec.id,
            employerId: reqRec.employerId,
            lineItems: Array.isArray(payload.lineItems)
              ? payload.lineItems
              : [{ description: `Managed Recruitment: ${reqRec.roleTitle}`, qty: reqRec.vacanciesCount, unitPriceNgn: subtotalNgn }],
            subtotalNgn,
            vatNgn,
            totalNgn,
            terms: String(payload.terms || '30% mobilisation upon approval; 70% upon candidate offer acceptance. 60-day replacement guarantee.'),
            validUntil: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
            status: 'SENT',
          },
        });

        await prisma.managedRecruitmentRequest.update({
          where: { id: reqRec.id },
          data: { status: 'QUOTED' },
        });

        await writeAuditLog({
          actorUserId: actor.id,
          actorEmail: actor.email,
          action: 'CREATE',
          entityType: 'Quotation',
          entityId: quotation.id,
          summary: `Issued quotation ${quoteNumber} (₦${totalNgn}) for ${reqRec.companyName}`,
        });

        return NextResponse.json({ ok: true, quotation });
      }

      case 'update_recruitment_request': {
        const actor = await requireStaffPermission(PERMISSIONS.RECRUITMENT_MANAGE);
        const updated = await prisma.managedRecruitmentRequest.update({
          where: { id: String(payload.id) },
          data: {
            status: payload.status || undefined,
            placedCount: payload.placedCount !== undefined ? Number(payload.placedCount) : undefined,
            placementNotes: payload.placementNotes ?? undefined,
          },
        });
        await writeAuditLog({
          actorUserId: actor.id,
          actorEmail: actor.email,
          action: 'UPDATE',
          entityType: 'ManagedRecruitmentRequest',
          entityId: updated.id,
          summary: `Updated managed recruitment ${updated.requestNumber} -> ${updated.status}`,
        });
        return NextResponse.json({ ok: true, request: updated });
      }

      // -----------------------------------------------------------------
      // FINANCE: RECORD PAYMENT, REFUND, PRICING TIERS & DISCOUNTS
      // -----------------------------------------------------------------
      case 'record_payment': {
        const actor = await requireStaffPermission(PERMISSIONS.FINANCE_MANAGE);
        const invoice = await prisma.invoice.findUniqueOrThrow({ where: { id: String(payload.invoiceId) } });
        const ref = `MAN-${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;
        await prisma.payment.create({
          data: {
            invoiceId: invoice.id,
            reference: ref,
            gateway: String(payload.gateway || 'BANK_TRANSFER'),
            amountNgn: Number(payload.amountNgn) || invoice.amountNgn,
            status: 'SUCCESS',
            recordedById: actor.id,
            verifiedAt: new Date(),
          },
        });
        await prisma.invoice.update({
          where: { id: invoice.id },
          data: { status: 'PAID', paidAt: new Date() },
        });
        if (invoice.sourceType === 'CAREER_SERVICE' && invoice.sourceId) {
          await prisma.serviceOrder.update({
            where: { id: invoice.sourceId },
            data: { paymentStatus: 'PAID' },
          }).catch(() => {});
        }
        if (invoice.sourceType === 'MANAGED_RECRUITMENT' && invoice.sourceId) {
          await prisma.managedRecruitmentRequest.update({
            where: { id: invoice.sourceId },
            data: { status: 'IN_PROGRESS' },
          }).catch(() => {});
        }
        await writeAuditLog({
          actorUserId: actor.id,
          actorEmail: actor.email,
          action: 'PAYMENT_CONFIRMED',
          entityType: 'Invoice',
          entityId: invoice.id,
          summary: `Recorded payment ${ref} for invoice ${invoice.invoiceNumber} (₦${invoice.amountNgn})`,
        });
        return NextResponse.json({ ok: true });
      }

      case 'save_job_tier': {
        const actor = await requireStaffPermission(PERMISSIONS.FINANCE_MANAGE);
        const tier = await prisma.jobPricingTier.update({
          where: { id: String(payload.id) },
          data: {
            name: String(payload.name),
            priceNgn: Number(payload.priceNgn) || 0,
            durationDays: Number(payload.durationDays) || 30,
            isActive: Boolean(payload.isActive ?? true),
          },
        });
        await writeAuditLog({
          actorUserId: actor.id,
          actorEmail: actor.email,
          action: 'UPDATE',
          entityType: 'JobPricingTier',
          entityId: tier.id,
          summary: `Updated job pricing tier "${tier.name}" to ₦${tier.priceNgn}`,
        });
        return NextResponse.json({ ok: true, tier });
      }

      case 'save_discount': {
        const actor = await requireStaffPermission(PERMISSIONS.FINANCE_MANAGE);
        const code = String(payload.code || '').trim().toUpperCase();
        const discount = await prisma.discountCode.upsert({
          where: { code },
          update: {
            discountType: String(payload.discountType || 'PERCENT'),
            value: Number(payload.value) || 10,
            isActive: Boolean(payload.isActive ?? true),
          },
          create: {
            code,
            discountType: String(payload.discountType || 'PERCENT'),
            value: Number(payload.value) || 10,
            isActive: true,
          },
        });
        await writeAuditLog({
          actorUserId: actor.id,
          actorEmail: actor.email,
          action: 'CREATE',
          entityType: 'DiscountCode',
          entityId: discount.id,
          summary: `Saved discount code ${discount.code} (${discount.value} ${discount.discountType})`,
        });
        return NextResponse.json({ ok: true, discount });
      }

      // -----------------------------------------------------------------
      // OWNER-ONLY: STAFF ACCOUNTS, ROLE PERMISSIONS, TRASH RESTORE, NDPA
      // -----------------------------------------------------------------
      case 'create_staff': {
        const actor = await requireStaffPermission(PERMISSIONS.STAFF_MANAGE);
        const role = await prisma.role.findUniqueOrThrow({ where: { key: String(payload.roleKey) } });
        if (!role.isStaff) return NextResponse.json({ error: 'Select a valid staff role.' }, { status: 400 });
        const hash = await hashPassword(String(payload.password || 'StaffTemp!2026'));
        const staff = await prisma.user.create({
          data: {
            email: String(payload.email).toLowerCase().trim(),
            fullName: String(payload.fullName).trim(),
            phone: payload.phone ? String(payload.phone) : null,
            passwordHash: hash,
            roleId: role.id,
            emailVerified: true,
          },
        });
        await writeAuditLog({
          actorUserId: actor.id,
          actorEmail: actor.email,
          action: 'CREATE',
          entityType: 'StaffUser',
          entityId: staff.id,
          summary: `Created staff account ${staff.email} with role ${role.name}`,
        });
        return NextResponse.json({ ok: true, staff: { id: staff.id, email: staff.email, role: role.name } });
      }

      case 'update_role_permissions': {
        const actor = await requireStaffPermission(PERMISSIONS.STAFF_MANAGE);
        const role = await prisma.role.update({
          where: { id: String(payload.roleId) },
          data: { permissions: Array.isArray(payload.permissions) ? payload.permissions : [] },
        });
        await writeAuditLog({
          actorUserId: actor.id,
          actorEmail: actor.email,
          action: 'CONFIG_CHANGE',
          entityType: 'Role',
          entityId: role.id,
          summary: `Updated permissions for role ${role.name}`,
          afterJson: role.permissions,
        });
        return NextResponse.json({ ok: true, role });
      }

      case 'restore_record': {
        const actor = await requireStaffPermission(PERMISSIONS.TRASH_RESTORE);
        const { entityType, id } = payload;
        if (entityType === 'CmsPage') {
          await prisma.cmsPage.update({ where: { id: String(id) }, data: { deletedAt: null } });
        } else if (entityType === 'CareerService') {
          await prisma.careerService.update({ where: { id: String(id) }, data: { deletedAt: null, isActive: true } });
        } else if (entityType === 'Job') {
          await prisma.job.update({ where: { id: String(id) }, data: { deletedAt: null } });
        } else {
          return NextResponse.json({ error: 'Unsupported restore entity.' }, { status: 400 });
        }
        await writeAuditLog({
          actorUserId: actor.id,
          actorEmail: actor.email,
          action: 'RESTORE',
          entityType: String(entityType),
          entityId: String(id),
          summary: `Restored soft-deleted ${entityType} (${id})`,
        });
        return NextResponse.json({ ok: true });
      }

      case 'resolve_scam_report': {
        const actor = await requireStaffPermission(PERMISSIONS.JOBS_MODERATE);
        const rep = await prisma.jobReport.update({
          where: { id: String(payload.id) },
          data: { status: String(payload.status || 'RESOLVED'), adminNotes: payload.adminNotes ?? undefined },
        });
        if (payload.suspendJob) {
          await prisma.job.update({
            where: { id: rep.jobId },
            data: { approvalStatus: 'REJECTED', rejectionReason: 'Suspended following scam report investigation.' },
          });
        }
        await writeAuditLog({
          actorUserId: actor.id,
          actorEmail: actor.email,
          action: 'UPDATE',
          entityType: 'JobReport',
          entityId: rep.id,
          summary: `Resolved scam report (${rep.status}, suspendJob: ${Boolean(payload.suspendJob)})`,
        });
        return NextResponse.json({ ok: true });
      }

      case 'process_deletion_request': {
        const actor = await requireStaffPermission(PERMISSIONS.CANDIDATES_MANAGE);
        const dr = await prisma.deletionRequest.update({
          where: { id: String(payload.id) },
          data: { status: 'COMPLETED', processedById: actor.id, processedAt: new Date() },
        });
        if (dr.userId) {
          await prisma.user.update({
            where: { id: dr.userId },
            data: { isActive: false, deletedAt: new Date() },
          });
        }
        await writeAuditLog({
          actorUserId: actor.id,
          actorEmail: actor.email,
          action: 'DELETE',
          entityType: 'DeletionRequest',
          entityId: dr.id,
          summary: `Completed NDPA erasure request for ${dr.email}`,
        });
        return NextResponse.json({ ok: true });
      }

      default:
        return NextResponse.json({ error: `Unknown admin action: ${action}` }, { status: 400 });
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Admin operation failed.';
    if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
    if (msg === 'FORBIDDEN') return NextResponse.json({ error: 'Insufficient role permissions for this action.' }, { status: 403 });
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
