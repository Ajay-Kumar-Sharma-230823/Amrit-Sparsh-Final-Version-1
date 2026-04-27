import { NextRequest, NextResponse } from 'next/server';
import { readCertificateRequests, writeCertificateRequests, type CertificateStatus } from '@/lib/medicalCertificateWorkflow';

export const runtime = 'nodejs';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const decision = body?.decision as CertificateStatus;
  if (decision !== 'Approved' && decision !== 'Rejected') {
    return NextResponse.json({ success: false, error: 'decision must be Approved or Rejected.' }, { status: 400 });
  }

  const requests = await readCertificateRequests();
  const index = requests.findIndex((item) => item.id === id);
  if (index === -1) {
    return NextResponse.json({ success: false, error: 'Request not found.' }, { status: 404 });
  }

  requests[index] = {
    ...requests[index],
    status: decision,
    decisionNote: typeof body?.note === 'string' ? body.note : undefined,
    updatedAt: new Date().toISOString(),
  };
  await writeCertificateRequests(requests);
  return NextResponse.json({ success: true, request: requests[index] });
}
