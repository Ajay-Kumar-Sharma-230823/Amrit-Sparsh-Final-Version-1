import { NextRequest, NextResponse } from 'next/server';
import { logEmergencyAction, verifyOtpSession } from '@/lib/emergencyStore';

export async function POST(req: NextRequest) {
  try {
    const { requestId, otp } = await req.json();
    if (!requestId || !otp) {
      return NextResponse.json({ success: false, error: 'requestId and OTP are required' }, { status: 400 });
    }

    const verified = await verifyOtpSession(String(requestId), String(otp));
    logEmergencyAction({
      sosId: String(requestId),
      action: 'OTP_VERIFIED',
      status: 'success',
      detail: 'Emergency identity verified',
    });

    return NextResponse.json({
      success: true,
      message: 'Identity verified',
      sosAuthToken: verified.sosAuthToken,
      expiresInSeconds: verified.expiresInSeconds,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Verification failed';
    logEmergencyAction({
      sosId: 'unknown',
      action: 'OTP_VERIFY_FAILED',
      status: 'failed',
      detail: message,
    });
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}

