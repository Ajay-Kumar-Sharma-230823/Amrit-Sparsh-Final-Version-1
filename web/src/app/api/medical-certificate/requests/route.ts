import { NextResponse } from 'next/server';
import { readCertificateRequests } from '@/lib/medicalCertificateWorkflow';

export const runtime = 'nodejs';

export async function GET() {
  const requests = await readCertificateRequests();
  return NextResponse.json({ success: true, requests });
}
