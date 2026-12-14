import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { savePrivateFile } from '@/lib/storage';

const ALLOWED_ENTITY_TYPES = new Set([
  'CANDIDATE_CV',
  'CANDIDATE_CERT',
  'EMPLOYER_CAC',
  'SERVICE_INPUT',
  'SERVICE_DELIVERABLE',
  'PAYMENT_RECEIPT',
]);

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    const formData = await req.formData();
    const file = formData.get('file');
    const entityType = String(formData.get('entityType') || 'SERVICE_INPUT');
    const entityId = formData.get('entityId') ? String(formData.get('entityId')) : null;

    if (!ALLOWED_ENTITY_TYPES.has(entityType)) {
      return NextResponse.json({ error: 'Invalid document category.' }, { status: 400 });
    }
    // Only SERVICE_INPUT allows guest order upload; all other uploads require authentication
    if (entityType !== 'SERVICE_INPUT' && !user) {
      return NextResponse.json({ error: 'Authentication required to upload this document.' }, { status: 401 });
    }
    if (entityType === 'SERVICE_DELIVERABLE' && (!user || !user.isStaff)) {
      return NextResponse.json({ error: 'Only authorised Derech Global staff may upload deliverables.' }, { status: 403 });
    }

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file provided.' }, { status: 400 });
    }

    const stored = await savePrivateFile({
      file,
      ownerUserId: user?.id ?? null,
      entityType,
      entityId,
    });

    return NextResponse.json({
      ok: true,
      file: {
        id: stored.id,
        originalName: stored.originalName,
        sizeBytes: stored.sizeBytes,
        mimeType: stored.mimeType,
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Upload failed.';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
