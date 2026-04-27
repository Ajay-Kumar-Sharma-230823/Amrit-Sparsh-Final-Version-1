import { NextRequest, NextResponse } from 'next/server';
import { readCertificateRequests } from '@/lib/medicalCertificateWorkflow';

export const runtime = 'nodejs';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const requests = await readCertificateRequests();
  const request = requests.find((item) => item.id === id);
  if (!request) {
    return NextResponse.json({ success: false, error: 'Request not found.' }, { status: 404 });
  }
  return NextResponse.json({ success: true, request });
}
