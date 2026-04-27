import { NextRequest, NextResponse } from 'next/server';
import { EMERGENCY_CONTACT } from '@/lib/emergencyConfig';
import { createHealthRecordToken } from '@/lib/emergencyAccessToken';
import { STATIC_MEDICAL_PROFILE } from '@/lib/emergencyData';
import { generateEmergencyMedicalPdf } from '@/lib/emergencyPdf';
import {
  placeEmergencyVoiceCall,
  sendEmergencyEmail,
  sendFallbackSms,
  sendWhatsAppMessage,
} from '@/lib/emergencyProviders';
import {
  assertEmergencyCooldown,
  consumeVerifiedSosToken,
  logEmergencyAction,
} from '@/lib/emergencyStore';

const VOICE_MESSAGE = 'Emergency alert from Amrit Sparsh.'; // overridden by per-call options

export async function POST(req: NextRequest) {
  const sosId = `AS-SOS-${Date.now()}`;

  try {
    const body = await req.json();
    const {
      sosAuthToken,
      emergencyType,
      location,
      hospitalName = 'Nearest Hospital',
      userId = 'ajay',
    } = body;

    if (!sosAuthToken) {
      return NextResponse.json({ success: false, error: 'OTP verification token is required before SOS activation.' }, { status: 401 });
    }

    await consumeVerifiedSosToken(String(sosAuthToken));
    assertEmergencyCooldown();

    const recordToken = createHealthRecordToken(String(userId), 'emergency-contact');
    const hospitalToken = createHealthRecordToken(String(userId), 'hospital');
    const origin = req.nextUrl.origin;
    const secureRecordLink = `${origin}/health-record/${encodeURIComponent(String(userId))}?token=${encodeURIComponent(recordToken.token)}`;
    const hospitalRecordLink = `${origin}/health-record/${encodeURIComponent(String(userId))}?token=${encodeURIComponent(hospitalToken.token)}`;
    const mapsLink = location?.lat ? `https://www.google.com/maps?q=${location.lat},${location.lng}` : 'Location unavailable';

    const alertMessage = `EMERGENCY ALERT
Your son has been admitted to ${hospitalName}.
His medical records are being accessed via Amrit Sparsh.
Reports and details have been shared with you.
Please take immediate action.

Student Name: ${STATIC_MEDICAL_PROFILE.patientName}
Blood Group: ${STATIC_MEDICAL_PROFILE.bloodGroup}
Emergency Type: ${emergencyType || 'Emergency SOS'}
Medical Records: ${secureRecordLink}
Location: ${mapsLink}`;

    const emailBody = `${alertMessage}

Medical History:
${STATIC_MEDICAL_PROFILE.diseases.map((d) => `- ${d.name} (${d.type}, ${d.severity})`).join('\n')}

Allergies: ${STATIC_MEDICAL_PROFILE.allergies.join(', ')}
Current hospital: ${hospitalName}`;

    const pdf = generateEmergencyMedicalPdf(STATIC_MEDICAL_PROFILE, hospitalName);

    logEmergencyAction({ sosId, action: 'SOS_TRIGGER_ACCEPTED', status: 'success', detail: `Hospital: ${hospitalName}` });

    // Send alert via BOTH WhatsApp AND SMS simultaneously (not fallback)
    const [whatsapp, smsFallback] = await Promise.all([
      sendWhatsAppMessage(EMERGENCY_CONTACT.whatsapp, alertMessage),
      sendFallbackSms(EMERGENCY_CONTACT.phone, alertMessage),
    ]);

    logEmergencyAction({
      sosId,
      action: 'WHATSAPP_ALERT',
      status: whatsapp.success ? 'success' : 'failed',
      detail: whatsapp.detail,
    });
    logEmergencyAction({
      sosId,
      action: 'SMS_ALERT',
      status: smsFallback.success ? 'success' : 'failed',
      detail: smsFallback.detail,
    });

    const email = await sendEmergencyEmail({
      subject: `Emergency Alert: ${STATIC_MEDICAL_PROFILE.patientName} admitted to ${hospitalName}`,
      body: emailBody,
      pdf,
      pdfName: `AmritSparsh-Emergency-${sosId}.pdf`,
    });
    logEmergencyAction({
      sosId,
      action: 'EMAIL_ALERT',
      status: email.success ? 'success' : 'failed',
      detail: email.detail,
    });

    const call = await placeEmergencyVoiceCall(EMERGENCY_CONTACT.phone, VOICE_MESSAGE, {
      hospitalName,
      patientName: STATIC_MEDICAL_PROFILE.patientName,
      bloodGroup: STATIC_MEDICAL_PROFILE.bloodGroup,
    });
    logEmergencyAction({
      sosId,
      action: 'VOICE_CALL',
      status: call.success ? 'success' : 'failed',
      detail: call.detail,
    });

    const anyDelivered = whatsapp.success || Boolean(smsFallback?.success) || email.success || call.success;

    return NextResponse.json({
      success: anyDelivered,
      sosId,
      emergencyContact: {
        name: EMERGENCY_CONTACT.name,
        phone: EMERGENCY_CONTACT.phone,
        whatsapp: EMERGENCY_CONTACT.whatsapp,
        email: EMERGENCY_CONTACT.email || null,
      },
      secureRecordLink,
      hospitalRecordLink,
      expiresAt: recordToken.expiresAt,
      statuses: {
        otpVerified: true,
        whatsappSent: whatsapp.success,
        smsSent: smsFallback.success,
        emailSent: email.success,
        callConnected: call.success,
      },
      providerDetails: {
        whatsapp,
        smsFallback,
        email,
        call,
      },
      message: anyDelivered ? 'Emergency protocol activated.' : 'Emergency triggered, manual contact required.',
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to trigger SOS';
    console.error('[sos-trigger]', err);
    logEmergencyAction({ sosId, action: 'SOS_TRIGGER_FAILED', status: 'failed', detail: message });
    return NextResponse.json({ success: false, error: message, message: 'Emergency triggered, manual contact required.' }, { status: 500 });
  }
}
