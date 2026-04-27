/**
 * Shared in-memory store for login OTPs.
 * Used by both /api/login-otp/send and /api/login-otp/verify.
 * 
 * NOTE: Works in development. In production (serverless), replace with Redis or a database.
 */

import { createHash } from 'crypto';

export type LoginOtpEntry = {
  otpHash: string;
  phone: string;
  expires: number;
  attempts: number;
};

// Module-level singleton — persists across requests in the same Node.js process
export const loginOtpStore = new Map<string, LoginOtpEntry>();

export function pruneLoginOtps() {
  const now = Date.now();
  for (const [key, val] of loginOtpStore.entries()) {
    if (val.expires < now) loginOtpStore.delete(key);
  }
}

export function hashLoginOtp(otp: string): string {
  return createHash('sha256').update(`login_otp_salt_amritsparsh_${otp}`).digest('hex');
}
