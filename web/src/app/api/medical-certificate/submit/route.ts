import { NextRequest, NextResponse } from 'next/server';
import { findHod } from '@/lib/hodTable';
import {
  createCertificateId,
  readCertificateRequests,
  saveUploadedFile,
  validateUpload,
  writeCertificateRequests,
  type MedicalCertificateRequest,
} from '@/lib/medicalCertificateWorkflow';
import { sendHodEmail, sendHodWhatsapp } from '@/lib/medicalCertificateNotifications';

export const runtime = 'nodejs';

const requiredFields = ['studentName', 'phone', 'email', 'course', 'department', 'collegeName', 'reason', 'startDate', 'endDate', 'doctorReg'];

function asText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const missing = requiredFields.filter((field) => !asText(formData, field));
    if (missing.length) {
      return NextResponse.json({ success: false, error: `Missing fields: ${missing.join(', ')}` }, { status: 400 });
    }

    const email = asText(formData, 'email');
    const teacherEmail = asText(formData, 'teacherEmail');
    const teacherWhatsappNumber = asText(formData, 'teacherWhatsappNumber').replace(/\D/g, '');
    const phone = asText(formData, 'phone').replace(/\D/g, '');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ success: false, error: 'Invalid email address.' }, { status: 400 });
    }
    if (phone.length < 10 || phone.length > 12) {
      return NextResponse.json({ success: false, error: 'Invalid phone number.' }, { status: 400 });
    }
    if (teacherEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(teacherEmail)) {
      return NextResponse.json({ success: false, error: 'Invalid teacher email address.' }, { status: 400 });
    }
    if (teacherWhatsappNumber && (teacherWhatsappNumber.length < 10 || teacherWhatsappNumber.length > 12)) {
      return NextResponse.json({ success: false, error: 'Invalid teacher WhatsApp number.' }, { status: 400 });
    }

    const startDate = asText(formData, 'startDate');
    const endDate = asText(formData, 'endDate');
    if (new Date(startDate) > new Date(endDate)) {
      return NextResponse.json({ success: false, error: 'Start date cannot be after end date.' }, { status: 400 });
    }

    const collegeName = asText(formData, 'collegeName');
    const department = asText(formData, 'department');
    const hod = findHod(collegeName, department);
    if (!hod) {
      return NextResponse.json({ success: false, error: `No HOD mapping found for ${collegeName} / ${department}.` }, { status: 404 });
    }

    const uploadFields = ['reports', 'prescriptions', 'medCertificate'] as const;
    const files = uploadFields
      .map((field) => ({ field, file: formData.get(field) }))
      .filter((entry): entry is { field: typeof uploadFields[number]; file: File } => entry.file instanceof File && entry.file.size > 0);

    if (!files.some((entry) => entry.field === 'reports') || !files.some((entry) => entry.field === 'prescriptions')) {
      return NextResponse.json({ success: false, error: 'Medical report and prescription files are required.' }, { status: 400 });
    }

    for (const entry of files) {
      const fileError = validateUpload(entry.file);
      if (fileError) {
        return NextResponse.json({ success: false, error: `${entry.file.name}: ${fileError}` }, { status: 400 });
      }
    }

    const requests = await readCertificateRequests();
    const recentDuplicate = requests.find(
      (item) =>
        item.email.toLowerCase() === email.toLowerCase() &&
        item.createdAt > new Date(Date.now() - 60_000).toISOString()
    );
    if (recentDuplicate) {
      return NextResponse.json({ success: false, error: 'Please wait before submitting another request.' }, { status: 429 });
    }

    const id = `mcr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const attachments = [];
    for (const entry of files) {
      attachments.push(await saveUploadedFile(entry.file, id, entry.field));
    }

    const now = new Date().toISOString();
    const requestRecord: MedicalCertificateRequest = {
      id,
      certificateId: createCertificateId(),
      studentName: asText(formData, 'studentName'),
      phone,
      email,
      course: asText(formData, 'course'),
      department,
      collegeName,
      reason: asText(formData, 'reason'),
      startDate,
      endDate,
      doctorReg: asText(formData, 'doctorReg'),
      hodName: hod.hod_name,
      hodEmail: hod.hod_email,
      hodWhatsappNumber: hod.hod_whatsapp_number,
      teacherName: asText(formData, 'teacherName') || undefined,
      teacherEmail: teacherEmail || undefined,
      teacherWhatsappNumber: teacherWhatsappNumber || undefined,
      emailSubject: asText(formData, 'emailSubject') || undefined,
      emailMessage: asText(formData, 'emailMessage') || undefined,
      whatsappMessage: asText(formData, 'whatsappMessage') || undefined,
      attachments,
      status: 'Pending',
      createdAt: now,
      updatedAt: now,
    };

    await writeCertificateRequests([requestRecord, ...requests]);
    const [emailResult, whatsappResult] = await Promise.all([
      sendHodEmail(requestRecord),
      sendHodWhatsapp(requestRecord),
    ]);

    return NextResponse.json({
      success: true,
      message: 'Request sent to HOD successfully',
      request: requestRecord,
      notifications: { email: emailResult, whatsapp: whatsappResult },
    });
  } catch (error) {
    console.error('[medical-certificate/submit]', error);
    return NextResponse.json({ success: false, error: 'Failed to submit medical certificate request.' }, { status: 500 });
  }
}
