import { createHmac, randomBytes, timingSafeEqual } from 'crypto';
import { EMERGENCY_PDF_TTL_MS } from './emergencyConfig';

export type EmergencyAudience = 'hospital' | 'emergency-contact';

function getSecret(): string {
  return process.env.HEALTH_QR_SECRET || process.env.NEXTAUTH_SECRET || 'amrit-sparsh-dev-secret';
}

function signPayload(payload: string): string {
  return createHmac('sha256', getSecret()).update(payload).digest('hex');
}

function equalSignatures(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function createHealthRecordToken(userId: string, audience: EmergencyAudience, ttlMs = EMERGENCY_PDF_TTL_MS) {
  const exp = Date.now() + ttlMs;
  const nonce = randomBytes(8).toString('hex');
  const payload = `${userId}.${exp}.${audience}.${nonce}`;
  const signature = signPayload(payload);
  return {
    token: Buffer.from(`${payload}.${signature}`).toString('base64url'),
    expiresAt: exp,
    expiresInSeconds: Math.floor(ttlMs / 1000),
  };
}

export function verifyHealthRecordToken(token: string) {
  const decoded = Buffer.from(token, 'base64url').toString('utf8');
  const parts = decoded.split('.');

  if (parts.length === 5) {
    const [userId, expRaw, audience, nonce, signature] = parts;
    if (!userId || !expRaw || !audience || !nonce || !signature) {
      return { valid: false as const, reason: 'Invalid token format' };
    }

    if (audience !== 'hospital' && audience !== 'emergency-contact') {
      return { valid: false as const, reason: 'Audience not allowed' };
    }

    const payload = `${userId}.${expRaw}.${audience}.${nonce}`;
    if (!equalSignatures(signPayload(payload), signature)) {
      return { valid: false as const, reason: 'Invalid signature' };
    }

    const exp = Number(expRaw);
    if (Number.isNaN(exp) || exp < Date.now()) {
      return { valid: false as const, reason: 'Token expired' };
    }

    return { valid: true as const, userId, exp, audience };
  }

  return { valid: false as const, reason: 'Invalid emergency access token' };
}

