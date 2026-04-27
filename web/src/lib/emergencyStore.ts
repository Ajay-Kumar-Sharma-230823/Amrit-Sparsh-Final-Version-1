import bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import { MongoClient } from 'mongodb';
import {
  EMERGENCY_OTP_RECIPIENT,
  EMERGENCY_OTP_TTL_MS,
  EMERGENCY_SPAM_COOLDOWN_MS,
} from './emergencyConfig';

type OtpSession = {
  id: string;
  phone: string;
  otpHash: string;
  expires: number;
  attempts: number;
  createdAt: number;
};

type OtpSessionResponse = {
  requestId: string;
  expiresAt: number;
  expiresInSeconds: number;
  reused: boolean;
};

type VerifiedSession = {
  token: string;
  phone: string;
  expires: number;
  consumed: boolean;
};

export type EmergencyActionLog = {
  id: string;
  sosId: string;
  timestamp: string;
  action: string;
  status: 'success' | 'failed' | 'warning' | 'info';
  detail?: string;
};

const otpSessions = new Map<string, OtpSession>();
const verifiedSessions = new Map<string, VerifiedSession>();
const actionLogs: EmergencyActionLog[] = [];
const otpIssueTimes: number[] = [];
let mongoClientPromise: Promise<MongoClient> | null = null;

let lastEmergencyAt = 0;

function getMongoClient() {
  if (!process.env.MONGODB_URI) return null;
  mongoClientPromise ??= new MongoClient(process.env.MONGODB_URI).connect();
  return mongoClientPromise;
}

async function getEmergencyDb() {
  const clientPromise = getMongoClient();
  if (!clientPromise) return null;
  const client = await clientPromise;
  return client.db(process.env.MONGODB_DB || 'amrit_sparsh').collection('emergency_sos');
}

function prune() {
  const now = Date.now();
  for (const [key, session] of otpSessions.entries()) {
    if (session.expires < now) otpSessions.delete(key);
  }
  for (const [key, session] of verifiedSessions.entries()) {
    if (session.expires < now || session.consumed) verifiedSessions.delete(key);
  }
  while (otpIssueTimes.length && otpIssueTimes[0] < now - EMERGENCY_SPAM_COOLDOWN_MS) {
    otpIssueTimes.shift();
  }
}

async function findActiveOtpSession(phone: string) {
  const normalized = phone.replace(/\D/g, '').slice(-10);
  const now = Date.now();
  for (const session of otpSessions.values()) {
    if (session.phone === normalized && session.expires > now && session.attempts < 3) {
      return session;
    }
  }

  const collection = await getEmergencyDb();
  const persisted = await collection?.findOne<OtpSession>({
    type: 'otp-session',
    phone: normalized,
    expires: { $gt: now },
    attempts: { $lt: 3 },
  });
  return persisted || null;
}

export async function createOtpSession(phone: string, otp: string): Promise<OtpSessionResponse> {
  prune();
  const normalized = phone.replace(/\D/g, '').slice(-10);
  if (normalized !== EMERGENCY_OTP_RECIPIENT) {
    throw new Error('SOS OTP can only be sent to the configured emergency recipient');
  }

  const activeSession = await findActiveOtpSession(normalized);
  if (activeSession) {
    return {
      requestId: activeSession.id,
      expiresAt: activeSession.expires,
      expiresInSeconds: Math.max(0, Math.ceil((activeSession.expires - Date.now()) / 1000)),
      reused: true,
    };
  }

  if (otpIssueTimes.length >= 3) {
    throw new Error('OTP rate limit reached. Please wait before retrying.');
  }

  const id = `otp_${Date.now()}_${randomBytes(8).toString('hex')}`;
  const otpHash = await bcrypt.hash(otp, 12);
  const session: OtpSession = {
    id,
    phone: normalized,
    otpHash,
    expires: Date.now() + EMERGENCY_OTP_TTL_MS,
    attempts: 0,
    createdAt: Date.now(),
  };

  otpSessions.set(id, session);
  otpIssueTimes.push(Date.now());
  const collection = await getEmergencyDb();
  await collection?.insertOne({ type: 'otp-session', ...session });
  return { requestId: id, expiresAt: session.expires, expiresInSeconds: EMERGENCY_OTP_TTL_MS / 1000, reused: false };
}

export async function deleteOtpSession(requestId: string) {
  otpSessions.delete(requestId);
  const collection = await getEmergencyDb();
  await collection?.deleteOne({ type: 'otp-session', id: requestId });
}

export async function verifyOtpSession(requestId: string, otp: string) {
  prune();
  let session = otpSessions.get(requestId);
  const collection = await getEmergencyDb();
  if (!session && collection) {
    const persisted = await collection.findOne<OtpSession>({ type: 'otp-session', id: requestId });
    if (persisted) session = persisted;
  }
  if (!session) throw new Error('OTP expired or not found. Please request a new SOS OTP.');

  if (session.attempts >= 3) {
    otpSessions.delete(requestId);
    await collection?.deleteOne({ type: 'otp-session', id: requestId });
    throw new Error('Maximum OTP attempts exceeded. Please request a new SOS OTP.');
  }

  session.attempts += 1;
  otpSessions.set(requestId, session);
  await collection?.updateOne({ type: 'otp-session', id: requestId }, { $set: { attempts: session.attempts } });
  const valid = await bcrypt.compare(otp.trim(), session.otpHash);
  if (!valid) {
    throw new Error(`Incorrect OTP. ${Math.max(0, 3 - session.attempts)} attempts remaining.`);
  }

  otpSessions.delete(requestId);
  await collection?.deleteOne({ type: 'otp-session', id: requestId });
  const token = `sos_${Date.now()}_${randomBytes(24).toString('hex')}`;
  const verifiedSession = {
    token,
    phone: session.phone,
    expires: Date.now() + 5 * 60 * 1000,
    consumed: false,
  };
  verifiedSessions.set(token, verifiedSession);
  await collection?.insertOne({ type: 'verified-session', ...verifiedSession });

  return { sosAuthToken: token, expiresInSeconds: 300 };
}

export async function consumeVerifiedSosToken(token: string) {
  prune();
  let session = verifiedSessions.get(token);
  const collection = await getEmergencyDb();
  if (!session && collection) {
    const persisted = await collection.findOne<VerifiedSession>({ type: 'verified-session', token });
    if (persisted) session = persisted;
  }
  if (!session || session.consumed || session.expires < Date.now()) {
    throw new Error('SOS verification expired. Please verify identity again.');
  }
  session.consumed = true;
  verifiedSessions.set(token, session);
  await collection?.updateOne({ type: 'verified-session', token }, { $set: { consumed: true } });
  return session;
}

export function assertEmergencyCooldown() {
  const now = Date.now();
  if (lastEmergencyAt && now - lastEmergencyAt < EMERGENCY_SPAM_COOLDOWN_MS) {
    const wait = Math.ceil((EMERGENCY_SPAM_COOLDOWN_MS - (now - lastEmergencyAt)) / 1000);
    throw new Error(`Emergency protocol recently triggered. Please wait ${wait} seconds before retrying.`);
  }
  lastEmergencyAt = now;
}

export function logEmergencyAction(entry: Omit<EmergencyActionLog, 'id' | 'timestamp'>) {
  const log = {
    id: `log_${Date.now()}_${randomBytes(4).toString('hex')}`,
    timestamp: new Date().toISOString(),
    ...entry,
  };
  actionLogs.push(log);
  void getEmergencyDb()
    .then(collection => collection?.insertOne({ type: 'action-log', ...log }))
    .catch(error => console.error('[Amrit Sparsh SOS Mongo log failed]', error));
  console.info('[Amrit Sparsh SOS]', log);
  return log;
}

export function getEmergencyLogs() {
  return actionLogs.slice(-100).reverse();
}
