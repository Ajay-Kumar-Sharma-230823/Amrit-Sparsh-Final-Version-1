/**
 * POST /api/login-otp/send
 *
 * Sends a login OTP to the user's mobile number via BOTH:
 *   1. WhatsApp (UltraMsg)
 *   2. SMS (Twilio)
 *
 * Body: { phone: string }
 * Returns: { success, requestId, expiresInSeconds, whatsappSent, smsSent, channel }
 */

import { NextRequest, NextResponse } from 'next/server';
import { randomInt, randomBytes } from 'crypto';
import { sendOtpDualChannel } from '@/lib/emergencyProviders';
import { loginOtpStore, pruneLoginOtps, hashLoginOtp } from '@/lib/loginOtpStore';

const OTP_TTL_MS = 2 * 60 * 1000; // 2 minutes
const RATE_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const MAX_OTP_PER_WINDOW = 3;

export async function POST(req: NextRequest) {
  try {
    pruneLoginOtps();

    const body = await req.json();
    const rawPhone: string = String(body.phone || '').replace(/\D/g, '').slice(-10);

    if (rawPhone.length !== 10) {
      return NextResponse.json(
        { success: false, error: 'A valid 10-digit Indian mobile number is required.' },
        { status: 400 }
      );
    }

    // Rate-limit: max 3 OTPs per phone in 5 minutes
    const cutoff = Date.now() - RATE_WINDOW_MS;
    let recentCount = 0;
    for (const val of loginOtpStore.values()) {
      if (val.phone === rawPhone && val.expires > cutoff) recentCount++;
    }
    if (recentCount >= MAX_OTP_PER_WINDOW) {
      return NextResponse.json(
        { success: false, error: 'Too many OTP requests. Please wait 5 minutes and try again.' },
        { status: 429 }
      );
    }

    const otp = randomInt(100000, 1000000).toString();
    const requestId = `login_${Date.now()}_${randomBytes(8).toString('hex')}`;
    const otpHash = hashLoginOtp(otp);

    loginOtpStore.set(requestId, {
      otpHash,
      phone: rawPhone,
      expires: Date.now() + OTP_TTL_MS,
      attempts: 0,
    });

    // Fire BOTH WhatsApp (UltraMsg) AND SMS (Twilio) in parallel — neither is a fallback
    const { whatsapp, sms } = await sendOtpDualChannel(rawPhone, otp, 'login');
    const anyDelivered = whatsapp.success || sms.success;

    console.info('[login-otp/send]', {
      phone: rawPhone,
      whatsapp: `${whatsapp.provider}=${whatsapp.success}`,
      sms: `${sms.provider}=${sms.success}`,
    });

    const channel = whatsapp.success && sms.success
      ? 'whatsapp+sms'
      : whatsapp.success
        ? 'whatsapp'
        : sms.success
          ? 'sms'
          : 'none';

    return NextResponse.json({
      success: anyDelivered,
      requestId,
      expiresInSeconds: OTP_TTL_MS / 1000,
      whatsappSent: whatsapp.success,
      smsSent: sms.success,
      channel,
      error: anyDelivered
        ? undefined
        : 'OTP delivery failed on all channels. Please check provider configuration.',
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to send login OTP';
    console.error('[login-otp/send]', err);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
