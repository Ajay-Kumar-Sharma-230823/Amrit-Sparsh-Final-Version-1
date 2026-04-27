import { NextRequest, NextResponse } from 'next/server';
import { verifyHealthRecordToken } from '@/lib/emergencyAccessToken';
import { getMedicalHistory } from '@/lib/healthRecordData';
import { logEmergencyAction } from '@/lib/emergencyStore';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get('token');
  const userId = searchParams.get('userId');
  if (!token || !userId) {
    return NextResponse.json({ success: false, error: 'token and userId are required' }, { status: 400 });
  }

  try {
    const verified = verifyHealthRecordToken(token);
    if (!verified.valid || verified.userId !== userId) {
      return NextResponse.json({ success: false, error: verified.valid ? 'User mismatch' : verified.reason }, { status: 401 });
    }

    logEmergencyAction({
      sosId: `ACCESS-${userId}`,
      action: 'HEALTH_RECORD_ACCESSED',
      status: 'success',
      detail: `Audience: ${verified.audience}`,
    });

    return NextResponse.json({
      success: true,
      expiresAt: verified.exp,
      audience: verified.audience,
      history: getMedicalHistory(userId),
    });
  } catch (error) {
    console.error('[health-record-access]', error);
    return NextResponse.json({ success: false, error: 'Unable to validate request' }, { status: 500 });
  }
}

