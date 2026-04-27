/**
 * POST /api/login-otp/verify
 *
 * Verifies the login OTP sent by /api/login-otp/send.
 *
 * Body: { requestId: string, otp: string }
 * Returns: { success, message } or { success: false, error }
 */

import { NextRequest, NextResponse } from 'next/server';
import { loginOtpStore, pruneLoginOtps, hashLoginOtp } from '@/lib/loginOtpStore';

const MAX_ATTEMPTS = 3;

export async function POST(req: NextRequest) {
  try {
    pruneLoginOtps();

    const body = await req.json();
    const requestId = String(body.requestId || '').trim();
    const otp = String(body.otp || '').trim();

    if (!requestId || !otp) {
      return NextResponse.json(
        { success: false, error: 'requestId and otp are required.' },
        { status: 400 }
      );
    }

    const entry = loginOtpStore.get(requestId);
    if (!entry) {
      return NextResponse.json(
        { success: false, error: 'OTP expired or not found. Please request a new OTP.' },
        { status: 400 }
      );
    }

    if (Date.now() > entry.expires) {
      loginOtpStore.delete(requestId);
      return NextResponse.json(
        { success: false, error: 'OTP has expired. Please request a new one.' },
        { status: 400 }
      );
    }

    if (entry.attempts >= MAX_ATTEMPTS) {
      loginOtpStore.delete(requestId);
      return NextResponse.json(
        { success: false, error: 'Maximum OTP attempts exceeded. Please request a new OTP.' },
        { status: 429 }
      );
    }

    // Increment attempts before verifying
    entry.attempts += 1;
    loginOtpStore.set(requestId, entry);

    const expectedHash = hashLoginOtp(otp);
    if (expectedHash !== entry.otpHash) {
      const remaining = MAX_ATTEMPTS - entry.attempts;
      return NextResponse.json(
        { success: false, error: `Incorrect OTP. ${remaining} attempt${remaining !== 1 ? 's' : ''} remaining.` },
        { status: 400 }
      );
    }

    // OTP is correct — consume it
    loginOtpStore.delete(requestId);

    console.info('[login-otp/verify] Login verified for phone:', entry.phone);

    return NextResponse.json({
      success: true,
      message: 'OTP verified. Login successful.',
      phone: entry.phone,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'OTP verification failed';
    console.error('[login-otp/verify]', err);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
