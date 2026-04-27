import { NextRequest, NextResponse } from 'next/server';
import { randomInt } from 'crypto';
import { EMERGENCY_OTP_RECIPIENT } from '@/lib/emergencyConfig';
import { createOtpSession, logEmergencyAction } from '@/lib/emergencyStore';
import { sendOtpDualChannel } from '@/lib/emergencyProviders';

export async function POST(req: NextRequest) {
  try {
    const { identifier } = await req.json();
    const requestedPhone = String(identifier || EMERGENCY_OTP_RECIPIENT).replace(/\D/g, '').slice(-10);

    if (requestedPhone !== EMERGENCY_OTP_RECIPIENT) {
      return NextResponse.json({ success: false, error: 'SOS OTP can only be sent to the configured emergency contact.' }, { status: 403 });
    }

    const otp = randomInt(100000, 1000000).toString();
    const session = await createOtpSession(EMERGENCY_OTP_RECIPIENT, otp);
    if (session.reused) {
      logEmergencyAction({
        sosId: session.requestId,
        action: 'OTP_REUSE_BLOCKED_DUPLICATE_SEND',
        status: 'info',
        detail: 'Active OTP already exists, duplicate send suppressed',
      });

      return NextResponse.json({
        success: true,
        requestId: session.requestId,
        expiresAt: session.expiresAt,
        expiresInSeconds: session.expiresInSeconds,
        recipient: EMERGENCY_OTP_RECIPIENT,
        channel: 'already-sent',
        message: 'An active OTP is already pending. Duplicate send blocked.',
      });
    }

    // Send OTP on BOTH WhatsApp (UltraMsg) and SMS (Twilio) simultaneously
    const { whatsapp, sms } = await sendOtpDualChannel(EMERGENCY_OTP_RECIPIENT, otp, 'sos');
    const anyDelivered = whatsapp.success || sms.success;

    logEmergencyAction({
      sosId: session.requestId,
      action: 'OTP_SENT',
      status: anyDelivered ? 'success' : 'warning',
      detail: `WhatsApp: ${whatsapp.provider}=${whatsapp.success} | SMS: ${sms.provider}=${sms.success}`,
    });

    const channelLabel = whatsapp.success && sms.success
      ? 'whatsapp+sms'
      : whatsapp.success
        ? 'whatsapp'
        : sms.success
          ? 'sms'
          : 'none';

    return NextResponse.json({
      success: anyDelivered,
      requestId: session.requestId,
      expiresAt: session.expiresAt,
      expiresInSeconds: session.expiresInSeconds,
      recipient: EMERGENCY_OTP_RECIPIENT,
      channel: channelLabel,
      whatsappSent: whatsapp.success,
      smsSent: sms.success,
      warning: anyDelivered
        ? undefined
        : `OTP generated but delivery failed on all channels. WhatsApp: ${whatsapp.detail} | SMS: ${sms.detail}`,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to send OTP';
    console.error('[send-otp]', err);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
