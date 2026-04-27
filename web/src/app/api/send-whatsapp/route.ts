import { NextRequest, NextResponse } from 'next/server';
import { EMERGENCY_CONTACT } from '@/lib/emergencyConfig';
import { sendFallbackSms, sendWhatsAppMessage } from '@/lib/emergencyProviders';

export async function POST(req: NextRequest) {
  try {
    const { mobile, message } = await req.json();
    if (!message) {
      return NextResponse.json({ success: false, error: 'message is required' }, { status: 400 });
    }

    const recipient = String(mobile || EMERGENCY_CONTACT.whatsapp).replace(/\D/g, '').slice(-10);
    if (recipient !== EMERGENCY_CONTACT.whatsapp) {
      return NextResponse.json({ success: false, error: 'Emergency WhatsApp is restricted to the configured Father contact.' }, { status: 403 });
    }

    const whatsapp = await sendWhatsAppMessage(EMERGENCY_CONTACT.whatsapp, String(message));
    const smsFallback = whatsapp.success ? null : await sendFallbackSms(EMERGENCY_CONTACT.phone, String(message));

    return NextResponse.json({
      success: whatsapp.success || Boolean(smsFallback?.success),
      whatsapp,
      smsFallback,
    });
  } catch (err) {
    console.error('[send-whatsapp]', err);
    return NextResponse.json({ success: false, error: 'Failed to send WhatsApp message' }, { status: 500 });
  }
}

