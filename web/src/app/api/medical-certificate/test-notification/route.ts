import { NextResponse } from 'next/server';
import { sendHodEmail, sendHodWhatsapp } from '@/lib/medicalCertificateNotifications';
import type { MedicalCertificateRequest } from '@/lib/medicalCertificateWorkflow';

export const runtime = 'nodejs';

export async function GET() {
  const now = new Date().toISOString();
  const request: MedicalCertificateRequest = {
    id: `test_${Date.now()}`,
    certificateId: 'AMRIT-TEST',
    studentName: 'Provider Test',
    phone: '9876543210',
    email: 'test.student@example.com',
    course: 'UG',
    department: 'CSE',
    collegeName: 'VITM',
    reason: 'Provider delivery test',
    startDate: '2026-04-24',
    endDate: '2026-04-26',
    doctorReg: 'MP-12345',
    hodName: 'HOD CSE',
    hodEmail: 'ajaysharmacpschool@gmail.com',
    hodWhatsappNumber: '9685813132',
    emailSubject: 'Medical Certificate Request - Provider Test (CSE, VITM)',
    emailMessage: 'A student has submitted a medical certificate request. Please review the details and uploaded documents in Amrit Sparsh.',
    whatsappMessage: 'New Medical Certificate Request\n\nStudent: Provider Test\nDepartment: CSE\nCollege: VITM\n\nPlease check your email for full details.',
    attachments: [],
    status: 'Pending',
    createdAt: now,
    updatedAt: now,
  };

  const [email, whatsapp] = await Promise.all([
    sendHodEmail(request),
    sendHodWhatsapp(request),
  ]);

  return NextResponse.json({
    success: Boolean(email.sent || whatsapp.sent),
    email,
    whatsapp,
  });
}
