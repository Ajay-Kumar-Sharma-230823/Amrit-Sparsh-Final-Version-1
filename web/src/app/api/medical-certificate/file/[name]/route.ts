import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { uploadPath } from '@/lib/medicalCertificateWorkflow';

export const runtime = 'nodejs';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (name.includes('..') || name.includes('/') || name.includes('\\')) {
    return NextResponse.json({ success: false, error: 'Invalid file name.' }, { status: 400 });
  }

  const filePath = uploadPath(name);
  try {
    const file = await fs.readFile(filePath);
    const ext = path.extname(name).toLowerCase();
    const contentType = ext === '.pdf'
      ? 'application/pdf'
      : ext === '.png'
        ? 'image/png'
        : ext === '.webp'
          ? 'image/webp'
          : 'image/jpeg';

    return new NextResponse(file, {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `inline; filename="${name}"`,
      },
    });
  } catch {
    return NextResponse.json({ success: false, error: 'File not found.' }, { status: 404 });
  }
}
