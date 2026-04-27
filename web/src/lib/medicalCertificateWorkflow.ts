import { promises as fs } from 'fs';
import path from 'path';

export type CertificateStatus = 'Pending' | 'Approved' | 'Rejected';

export type StoredAttachment = {
  field: string;
  originalName: string;
  storedName: string;
  mimeType: string;
  size: number;
  url: string;
};

export type MedicalCertificateRequest = {
  id: string;
  certificateId: string;
  studentName: string;
  phone: string;
  email: string;
  course: string;
  department: string;
  collegeName: string;
  reason: string;
  startDate: string;
  endDate: string;
  doctorReg: string;
  hodName: string;
  hodEmail: string;
  hodWhatsappNumber: string;
  teacherName?: string;
  teacherEmail?: string;
  teacherWhatsappNumber?: string;
  emailSubject?: string;
  emailMessage?: string;
  whatsappMessage?: string;
  attachments: StoredAttachment[];
  status: CertificateStatus;
  createdAt: string;
  updatedAt: string;
  decisionNote?: string;
};

const DATA_DIR = path.join(process.cwd(), 'storage', 'medical-certificates');
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
const DB_FILE = path.join(DATA_DIR, 'requests.json');
const NOTIFICATION_LOG = path.join(DATA_DIR, 'notifications.log');

export async function ensureCertificateStorage() {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  try {
    await fs.access(DB_FILE);
  } catch {
    await fs.writeFile(DB_FILE, '[]', 'utf8');
  }
}

export async function readCertificateRequests(): Promise<MedicalCertificateRequest[]> {
  await ensureCertificateStorage();
  const raw = await fs.readFile(DB_FILE, 'utf8');
  return JSON.parse(raw) as MedicalCertificateRequest[];
}

export async function writeCertificateRequests(requests: MedicalCertificateRequest[]) {
  await ensureCertificateStorage();
  await fs.writeFile(DB_FILE, JSON.stringify(requests, null, 2), 'utf8');
}

export async function saveUploadedFile(file: File, requestId: string, field: string): Promise<StoredAttachment> {
  await ensureCertificateStorage();
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storedName = `${requestId}-${field}-${Date.now()}-${safeName}`;
  const fullPath = path.join(UPLOAD_DIR, storedName);
  await fs.writeFile(fullPath, buffer);

  return {
    field,
    originalName: file.name,
    storedName,
    mimeType: file.type || 'application/octet-stream',
    size: file.size,
    url: `/api/medical-certificate/file/${storedName}`,
  };
}

export function createCertificateId() {
  const date = new Date();
  const stamp = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
  return `AMRIT-${stamp}-${Math.floor(1000 + Math.random() * 9000)}`;
}

export function validateUpload(file: File | null) {
  if (!file) return null;
  const allowedTypes = new Set(['application/pdf', 'image/png', 'image/jpeg', 'image/webp']);
  if (!allowedTypes.has(file.type)) {
    return 'Only PDF, PNG, JPG, and WEBP files are allowed.';
  }
  if (file.size > 5 * 1024 * 1024) {
    return 'File size must be 5 MB or smaller.';
  }
  return null;
}

export async function appendNotificationLog(entry: string) {
  await ensureCertificateStorage();
  await fs.appendFile(NOTIFICATION_LOG, `${new Date().toISOString()} ${entry}\n`, 'utf8');
}

export function uploadPath(storedName: string) {
  return path.join(UPLOAD_DIR, storedName);
}
