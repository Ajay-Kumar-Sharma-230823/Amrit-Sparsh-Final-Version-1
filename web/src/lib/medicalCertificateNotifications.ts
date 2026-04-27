import type { MedicalCertificateRequest } from '@/lib/medicalCertificateWorkflow';
import { promises as fs } from 'fs';
import { appendNotificationLog, uploadPath } from '@/lib/medicalCertificateWorkflow';

function toWANumber(mobile: string): string {
  const digits = mobile.replace(/\D/g, '');
  if (digits.startsWith('91') && digits.length === 12) return digits;
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

const LEGACY_ULTRAMSG_INSTANCE = 'instance169701';
const LEGACY_ULTRAMSG_TOKEN = 'e8lsar0ms6b67agn';
const LEGACY_RESEND_API_KEY = 're_i8dNMfMk_Mq5npQSeyKaiqAtYax4AqE58';
const NOTIFICATION_TIMEOUT_MS = 10_000;

function getEmailRecipients(request: MedicalCertificateRequest) {
  const recipients = [
    { role: 'HOD', name: request.hodName, email: request.hodEmail },
    request.teacherEmail
      ? { role: 'Teacher', name: request.teacherName || 'Teacher', email: request.teacherEmail }
      : null,
  ].filter(Boolean) as Array<{ role: string; name: string; email: string }>;

  return recipients.filter(
    (recipient, index, list) =>
      list.findIndex((item) => item.email.toLowerCase() === recipient.email.toLowerCase()) === index
  );
}

function getWhatsAppRecipients(request: MedicalCertificateRequest) {
  return [request.hodWhatsappNumber, request.teacherWhatsappNumber].filter(Boolean) as string[];
}

async function fetchWithTimeout(url: string, init: RequestInit) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), NOTIFICATION_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function sendHodEmail(request: MedicalCertificateRequest) {
  const subject = request.emailSubject || `Medical Certificate Request - ${request.studentName} (${request.department}, ${request.collegeName})`;
  const attachmentList = request.attachments
    .map((file) => `<li>${file.originalName} (${Math.round(file.size / 1024)} KB)</li>`)
    .join('');
  const customMessage = request.emailMessage || `A new medical certificate request has been submitted by ${request.studentName}. Please review the attached medical documents and update the approval status in Amrit Sparsh.`;

  const createHtml = (recipient: { role: string; name: string; email: string }) => `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#0f172a">
    <h2 style="margin-bottom:4px">Medical Certificate Request</h2>
    <p style="margin-top:0;color:#475569">Dear ${recipient.name},</p>
    <p style="color:#475569">${customMessage}</p>
    <hr style="border:none;border-top:1px solid #e2e8f0;margin:18px 0" />
    <p><strong>Student:</strong> ${request.studentName}</p>
    <p><strong>Department:</strong> ${request.department}</p>
    <p><strong>College:</strong> ${request.collegeName}</p>
    <p><strong>Course:</strong> ${request.course}</p>
    <p><strong>Reason / Illness:</strong> ${request.reason}</p>
    <p><strong>Dates:</strong> ${request.startDate} to ${request.endDate}</p>
    <p><strong>Doctor Registration:</strong> ${request.doctorReg}</p>
    <h3>Uploaded files</h3>
    <ul>${attachmentList}</ul>
    <p>Open the HOD dashboard in Amrit Sparsh to approve or reject this request.</p>
    </div>
  `;

  try {
    const attachments = await Promise.all(
      request.attachments.map(async (file) => ({
        filename: file.originalName,
        content: (await fs.readFile(uploadPath(file.storedName))).toString('base64'),
      }))
    );

    const brevoKey = process.env.BREVO_API_KEY;
    if (brevoKey) {
      const senderEmail = process.env.CERTIFICATE_EMAIL_FROM_EMAIL || 'ajaysharmacpschool@gmail.com';
      const senderName = process.env.CERTIFICATE_EMAIL_FROM_NAME || 'Amrit Sparsh';
      const results = await Promise.all(getEmailRecipients(request).map(async (recipient) => {
        const res = await fetchWithTimeout('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: {
            'api-key': brevoKey,
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            sender: { name: senderName, email: senderEmail },
            to: [{ email: recipient.email, name: recipient.name }],
            subject,
            htmlContent: createHtml(recipient),
            ...(attachments.length > 0 && {
              attachment: attachments.map((file) => ({ name: file.filename, content: file.content })),
            }),
          }),
        });

        if (!res.ok) {
          const text = await res.text();
          return { recipient: recipient.email, role: recipient.role, sent: false, provider: 'brevo', error: text };
        }

        const json = await res.json();
        return { recipient: recipient.email, role: recipient.role, sent: true, provider: 'brevo', raw: json };
      }));

      const sent = results.some((item) => item.sent);
      await appendNotificationLog(`[email:${sent ? 'sent' : 'error'}] provider=brevo to=${results.map((item) => `${item.role}:${item.recipient}`).join(',')} request=${request.id} raw=${JSON.stringify(results)}`);
      return { sent, provider: 'brevo', raw: results };
    }

    const apiKey = process.env.RESEND_API_KEY || LEGACY_RESEND_API_KEY;
    const from = process.env.CERTIFICATE_EMAIL_FROM || 'onboarding@resend.dev';
    const results = await Promise.all(getEmailRecipients(request).map(async (recipient) => {
      const res = await fetchWithTimeout('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: recipient.email,
          subject,
          html: createHtml(recipient),
          attachments,
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        return { recipient: recipient.email, role: recipient.role, sent: false, error: text };
      }

      const json = await res.json();
      return { recipient: recipient.email, role: recipient.role, sent: true, raw: json };
    }));

    const sent = results.some((item) => item.sent);
    await appendNotificationLog(`[email:${sent ? 'sent' : 'error'}] to=${results.map((item) => `${item.role}:${item.recipient}`).join(',')} request=${request.id} raw=${JSON.stringify(results)}`);
    return { sent, provider: 'resend', raw: results };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown email error';
    await appendNotificationLog(`[email:error] to=${request.hodEmail} ${message}`);
    return { sent: false, provider: 'resend', error: message };
  }
}

export async function sendHodWhatsapp(request: MedicalCertificateRequest) {
  const message = request.whatsappMessage || `New Medical Certificate Request\n\nStudent: ${request.studentName}\nDepartment: ${request.department}\nCollege: ${request.collegeName}\nReason: ${request.reason}\nDates: ${request.startDate} to ${request.endDate}\n\nPlease check your email for full details.`;
  const instance = process.env.ULTRAMSG_INSTANCE || LEGACY_ULTRAMSG_INSTANCE;
  const token = process.env.ULTRAMSG_TOKEN || LEGACY_ULTRAMSG_TOKEN;

  if (!instance || !token) {
    await appendNotificationLog(`[whatsapp:not-configured] to=${request.hodWhatsappNumber} message="${message.replace(/\n/g, ' | ')}" missing=ULTRAMSG_INSTANCE/ULTRAMSG_TOKEN`);
    return { sent: false, provider: 'not-configured', error: 'ULTRAMSG_INSTANCE or ULTRAMSG_TOKEN is missing' };
  }

  try {
    const results = await Promise.all(getWhatsAppRecipients(request).map(async (recipient) => {
      const body = new URLSearchParams({
        token,
        to: toWANumber(recipient),
        body: message,
      });
      const res = await fetchWithTimeout(`https://api.ultramsg.com/${instance}/messages/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
      });
      const json = await res.json();
      return { recipient, sent: json?.sent === true || json?.sent === 'true', raw: json };
    }));
    const sent = results.some((item) => item.sent);
    await appendNotificationLog(`[whatsapp:${sent ? 'sent' : 'error'}] to=${results.map((item) => item.recipient).join(',')} request=${request.id}`);
    return { sent, provider: 'ultramsg', raw: results };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown WhatsApp error';
    await appendNotificationLog(`[whatsapp:error] to=${request.hodWhatsappNumber} ${message}`);
    return { sent: false, provider: 'ultramsg', error: message };
  }
}
