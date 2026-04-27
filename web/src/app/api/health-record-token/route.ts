import { NextRequest, NextResponse } from 'next/server';
import { createHealthRecordToken, EmergencyAudience } from '@/lib/emergencyAccessToken';

function isAudience(value: unknown): value is EmergencyAudience {
  return value === 'hospital' || value === 'emergency-contact';
}

export async function POST(req: NextRequest) {
  try {
    const { userId, audience = 'hospital' } = await req.json();
    if (!userId || typeof userId !== 'string') {
      return NextResponse.json({ success: false, error: 'userId is required' }, { status: 400 });
    }
    if (!isAudience(audience)) {
      return NextResponse.json({ success: false, error: 'audience must be hospital or emergency-contact' }, { status: 400 });
    }

    const token = createHealthRecordToken(userId, audience);
    return NextResponse.json({ success: true, ...token });
  } catch (error) {
    console.error('[health-record-token]', error);
    return NextResponse.json({ success: false, error: 'Unable to create token' }, { status: 500 });
  }
}

