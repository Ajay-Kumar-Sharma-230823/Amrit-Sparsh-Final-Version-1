import nodemailer from 'nodemailer';
import twilio from 'twilio';
import {
  EMERGENCY_CONTACT,
  toIndianE164,
  toWhatsAppAddress,
} from './emergencyConfig';

type ProviderResult = {
  success: boolean;
  provider: string;
  detail?: string;
};

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

function getTwilioClient() {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  if (!sid || !token) return null;
  return twilio(sid, token);
}

export async function sendWhatsAppMessage(to: string, body: string): Promise<ProviderResult> {
  const metaToken = process.env.META_WHATSAPP_TOKEN;
  const metaPhoneNumberId = process.env.META_WHATSAPP_PHONE_NUMBER_ID;
  if (metaToken && metaPhoneNumberId) {
    const res = await fetch(`https://graph.facebook.com/v20.0/${metaPhoneNumberId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${metaToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: toIndianE164(to).replace('+', ''),
        type: 'text',
        text: { preview_url: true, body },
      }),
    });
    const json = await res.json();
    return { success: res.ok, provider: 'meta-whatsapp-cloud', detail: JSON.stringify(json) };
  }

  const ultraMsgInstance = process.env.ULTRAMSG_INSTANCE;
  const ultraMsgToken = process.env.ULTRAMSG_TOKEN;
  if (ultraMsgInstance && ultraMsgToken) {
    // UltraMsg expects the number WITH country code prefix (e.g. 919685813132)
    const toE164 = toIndianE164(to); // gives +91XXXXXXXXXX
    const toNumber = toE164.replace('+', ''); // strip leading + => 91XXXXXXXXXX
    const res = await fetch(`https://api.ultramsg.com/${ultraMsgInstance}/messages/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        token: ultraMsgToken,
        to: toNumber,
        body,
      }).toString(),
    });
    const json = await res.json();
    const providerMessage = String(json?.message || json?.error || '');
    const instanceReady = !/not authenticated|logout|disconnected|qr/i.test(providerMessage);
    return {
      success: (json?.sent === 'true' || json?.sent === true) && instanceReady,
      provider: 'ultramsg-whatsapp',
      detail: JSON.stringify(json),
    };
  }

  const client = getTwilioClient();
  const from = process.env.TWILIO_WHATSAPP_FROM;
  if (!client || !from) {
    return { success: false, provider: 'whatsapp', detail: 'WhatsApp provider env vars are not configured' };
  }

  const message = await client.messages.create({
    from: from.startsWith('whatsapp:') ? from : toWhatsAppAddress(from),
    to: toWhatsAppAddress(to),
    body,
  });

  return { success: ['queued', 'sent', 'delivered', 'accepted'].includes(message.status), provider: 'twilio-whatsapp', detail: message.sid };
}

export async function sendFallbackSms(to: string, body: string): Promise<ProviderResult> {
  const client = getTwilioClient();
  const from = process.env.TWILIO_SMS_FROM;
  if (!client || !from) return { success: false, provider: 'twilio-sms', detail: 'SMS provider env vars are not configured' };

  const message = await client.messages.create({
    from,
    to: toIndianE164(to),
    body,
  });

  return { success: ['queued', 'sent', 'delivered', 'accepted'].includes(message.status), provider: 'twilio-sms', detail: message.sid };
}

export async function sendEmergencyEmail(options: {
  subject: string;
  body: string;
  pdf: Buffer;
  pdfName: string;
}): Promise<ProviderResult> {
  const to = EMERGENCY_CONTACT.email;
  if (!to) {
    return { success: false, provider: 'smtp', detail: 'EMERGENCY_CONTACT_EMAIL is not configured' };
  }

  const brevoKey = process.env.BREVO_API_KEY;
  if (brevoKey) {
    const senderEmail = process.env.CERTIFICATE_EMAIL_FROM_EMAIL || process.env.SMTP_FROM || 'alerts@amritsparsh.in';
    const senderName = process.env.CERTIFICATE_EMAIL_FROM_NAME || 'Amrit Sparsh Emergency';
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': brevoKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sender: { email: senderEmail, name: senderName },
        to: [{ email: to, name: EMERGENCY_CONTACT.name }],
        subject: options.subject,
        textContent: options.body,
        attachment: [{ name: options.pdfName, content: options.pdf.toString('base64') }],
      }),
    });
    const json = await res.json().catch(() => ({}));
    return { success: res.ok, provider: 'brevo-email', detail: JSON.stringify(json) };
  }

  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    const from = process.env.CERTIFICATE_EMAIL_FROM || process.env.SMTP_FROM || 'onboarding@resend.dev';
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: options.subject,
        text: options.body,
        attachments: [{ filename: options.pdfName, content: options.pdf.toString('base64') }],
      }),
    });
    const json = await res.json().catch(() => ({}));
    return { success: res.ok, provider: 'resend-email', detail: JSON.stringify(json) };
  }

  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || user;
  if (!host || !user || !pass || !from) {
    return { success: false, provider: 'smtp', detail: 'SMTP env vars are not configured' };
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  const info = await transporter.sendMail({
    from,
    to,
    subject: options.subject,
    text: options.body,
    attachments: [{ filename: options.pdfName, content: options.pdf, contentType: 'application/pdf' }],
  });

  return { success: Boolean(info.messageId), provider: 'smtp', detail: info.messageId };
}

export async function placeEmergencyVoiceCall(
  to: string,
  message: string,
  options?: { hospitalName?: string; patientName?: string; bloodGroup?: string }
): Promise<ProviderResult> {
  const client = getTwilioClient();
  const from = process.env.TWILIO_VOICE_FROM;
  if (!client || !from) {
    return { success: false, provider: 'twilio-voice', detail: 'Voice provider env vars are not configured' };
  }

  // Build a rich 15-20 second TwiML message with natural pauses
  const hospital = options?.hospitalName || 'a nearby hospital';
  const patient = options?.patientName || 'your son';
  const blood = options?.bloodGroup ? `, blood group ${options.bloodGroup}` : '';

  const twiml = [
    '<Response>',
    '  <Say voice="alice" language="en-IN">',
    `    Hello, this is an emergency alert from Amrit Sparsh, the unified healthcare platform.`,
    '  </Say>',
    '  <Pause length="1"/>',
    '  <Say voice="alice" language="en-IN">',
    `    ${patient} has been admitted to ${hospital}.`,
    '  </Say>',
    '  <Pause length="1"/>',
    '  <Say voice="alice" language="en-IN">',
    `    His medical records${blood} have been accessed and shared with the hospital staff and emergency contacts.`,
    '  </Say>',
    '  <Pause length="1"/>',
    '  <Say voice="alice" language="en-IN">',
    `    Please check your WhatsApp and email immediately for detailed medical reports and the hospital location link.`,
    '  </Say>',
    '  <Pause length="1"/>',
    '  <Say voice="alice" language="en-IN">',
    `    If you have not already done so, please contact the hospital directly or proceed to ${hospital} as soon as possible.`,
    '  </Say>',
    '  <Pause length="1"/>',
    '  <Say voice="alice" language="en-IN">',
    `    This message was sent automatically by the Amrit Sparsh emergency response system. Please take immediate action.`,
    '  </Say>',
    '  <Pause length="2"/>',
    '  <Hangup/>',
    '</Response>',
  ].join('\n');

  let lastError = '';

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const call = await client.calls.create({
        from,
        to: toIndianE164(to),
        twiml,
        timeLimit: 60,
      });

      let status = call.status;
      for (let poll = 0; poll < 6; poll += 1) {
        if (['ringing', 'in-progress', 'completed'].includes(status)) {
          return { success: true, provider: 'twilio-voice', detail: `${call.sid} ${status} attempt ${attempt}` };
        }
        if (['busy', 'failed', 'no-answer', 'canceled'].includes(status)) break;
        await wait(2000);
        const latest = await client.calls(call.sid).fetch();
        status = latest.status;
      }

      lastError = `Call ${call.sid} did not connect. Final status: ${status}. If this is a Twilio trial account, verify ${toIndianE164(to)} as a caller ID / destination and enable India calling permissions.`;
      if (!['busy', 'failed', 'no-answer', 'canceled'].includes(status)) break;
    } catch (error) {
      lastError = error instanceof Error ? error.message : 'Unknown voice call error';
    }
  }

  return { success: false, provider: 'twilio-voice', detail: lastError };
}

/**
 * Sends OTP via BOTH WhatsApp (UltraMsg) AND SMS (Twilio) simultaneously.
 * This is the preferred method — both channels fire in parallel, neither is a fallback.
 */
export async function sendOtpDualChannel(
  to: string,
  otp: string,
  context: 'login' | 'sos' = 'sos'
): Promise<{ whatsapp: ProviderResult; sms: ProviderResult }> {
  const label = context === 'login' ? 'Login' : 'SOS Emergency';
  const message = `*Amrit Sparsh ${label} OTP*\n\nYour verification code is: *${otp}*\n\nThis OTP is valid for 2 minutes. Do NOT share it with anyone.\n\n_Amrit Sparsh – Unified Healthcare_`;
  const smsMessage = `Amrit Sparsh ${label} OTP: ${otp}. Valid for 2 minutes. Do not share this code.`;

  const [whatsapp, sms] = await Promise.all([
    sendWhatsAppMessage(to, message),
    sendFallbackSms(to, smsMessage),
  ]);

  return { whatsapp, sms };
}
