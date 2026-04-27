export const EMERGENCY_CONTACT = {
  id: 'father',
  name: 'Father',
  relation: 'Father',
  phone: process.env.EMERGENCY_CONTACT_PHONE || '9685813132',
  whatsapp: process.env.EMERGENCY_CONTACT_WHATSAPP || process.env.EMERGENCY_CONTACT_PHONE || '9685813132',
  email: process.env.EMERGENCY_CONTACT_EMAIL || process.env.CERTIFICATE_EMAIL_FROM_EMAIL || '',
} as const;

export const EMERGENCY_OTP_RECIPIENT = EMERGENCY_CONTACT.phone;
export const EMERGENCY_OTP_TTL_MS = 2 * 60 * 1000;
export const EMERGENCY_PDF_TTL_MS = 10 * 60 * 1000;
export const EMERGENCY_SPAM_COOLDOWN_MS = 5 * 60 * 1000;

export function toIndianE164(mobile: string): string {
  const digits = mobile.replace(/\D/g, '');
  if (digits.startsWith('91') && digits.length === 12) return `+${digits}`;
  if (digits.length === 10) return `+91${digits}`;
  return digits.startsWith('+') ? digits : `+${digits}`;
}

export function toWhatsAppAddress(mobile: string): string {
  return `whatsapp:${toIndianE164(mobile)}`;
}
