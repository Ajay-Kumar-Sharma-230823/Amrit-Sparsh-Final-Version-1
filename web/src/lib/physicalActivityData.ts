import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from './firebase';

export type ActivityType = 'yoga' | 'running' | 'gym' | 'walking';
export type ActivityLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type ActivitySource = 'manual' | 'wearable' | 'ai';

export interface PhysicalActivityRecord {
  id?: string;
  user_id: string;
  activity_type: ActivityType;
  exercise_id?: string;
  exercise_name?: string;
  duration: number;
  calories: number;
  distance?: number | null;
  level: ActivityLevel;
  sets?: number | null;
  reps?: number | null;
  difficulty_felt?: ActivityLevel;
  notes?: string;
  timestamp: string;
  created_at?: string;
  updated_at?: string;
  source?: ActivitySource;
}

export type PhysicalActivityInput = Omit<
  PhysicalActivityRecord,
  'id' | 'created_at' | 'updated_at'
>;

const COLLECTION_NAME = 'physical_activities';
const LOCAL_KEY_PREFIX = 'amrit-sparsh-physical-activities';

const VALID_ACTIVITY_TYPES: ActivityType[] = ['yoga', 'running', 'gym', 'walking'];
const VALID_LEVELS: ActivityLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

const isFirebaseConfigured = () =>
  Boolean(
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID &&
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID !== 'your_project_id'
  );

const localKey = (userId: string) => `${LOCAL_KEY_PREFIX}:${userId || 'guest'}`;

const sortByNewest = (records: PhysicalActivityRecord[]) =>
  [...records].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

function readLocalRecords(userId: string): PhysicalActivityRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(localKey(userId));
    return raw ? sortByNewest(JSON.parse(raw) as PhysicalActivityRecord[]) : [];
  } catch {
    return [];
  }
}

function writeLocalRecords(userId: string, records: PhysicalActivityRecord[]) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(localKey(userId), JSON.stringify(sortByNewest(records)));
}

function localId() {
  return `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function isActivityType(value: unknown): value is ActivityType {
  return typeof value === 'string' && VALID_ACTIVITY_TYPES.includes(value as ActivityType);
}

function isActivityLevel(value: unknown): value is ActivityLevel {
  return typeof value === 'string' && VALID_LEVELS.includes(value as ActivityLevel);
}

function toIsoString(value: unknown) {
  if (typeof value === 'string' && !Number.isNaN(new Date(value).getTime())) {
    return new Date(value).toISOString();
  }

  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (value as { toDate: () => Date }).toDate === 'function'
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }

  return new Date().toISOString();
}

function normalizeRecord(
  id: string | undefined,
  value: Partial<PhysicalActivityRecord>
): PhysicalActivityRecord {
  return {
    id,
    user_id: String(value.user_id || 'guest-001'),
    activity_type: isActivityType(value.activity_type) ? value.activity_type : 'walking',
    exercise_id: value.exercise_id ? String(value.exercise_id) : undefined,
    exercise_name: value.exercise_name ? String(value.exercise_name) : undefined,
    duration: Number(value.duration) || 0,
    calories: Number(value.calories) || 0,
    distance: value.distance === null || value.distance === undefined ? null : Number(value.distance),
    level: isActivityLevel(value.level) ? value.level : 'Beginner',
    sets: value.sets === null || value.sets === undefined ? null : Number(value.sets),
    reps: value.reps === null || value.reps === undefined ? null : Number(value.reps),
    difficulty_felt: isActivityLevel(value.difficulty_felt) ? value.difficulty_felt : undefined,
    notes: value.notes ? String(value.notes) : undefined,
    timestamp: toIsoString(value.timestamp),
    created_at: value.created_at ? toIsoString(value.created_at) : undefined,
    updated_at: value.updated_at ? toIsoString(value.updated_at) : undefined,
    source: value.source || 'manual',
  };
}

export async function getPhysicalActivities(userId: string): Promise<PhysicalActivityRecord[]> {
  if (!isFirebaseConfigured()) return readLocalRecords(userId);

  try {
    const snap = await getDocs(
      query(collection(db, COLLECTION_NAME), where('user_id', '==', userId))
    );
    return sortByNewest(
      snap.docs.map((snapDoc) =>
        normalizeRecord(snapDoc.id, snapDoc.data() as Partial<PhysicalActivityRecord>)
      )
    );
  } catch {
    console.warn('[Firebase] Using local physical activity fallback');
    return readLocalRecords(userId);
  }
}

export async function savePhysicalActivity(
  input: PhysicalActivityInput
): Promise<PhysicalActivityRecord> {
  const now = new Date().toISOString();
  const record = normalizeRecord(undefined, {
    ...input,
    created_at: now,
    updated_at: now,
    source: input.source || 'manual',
  });

  if (isFirebaseConfigured()) {
    try {
      const docRef = await addDoc(collection(db, COLLECTION_NAME), record);
      return { ...record, id: docRef.id };
    } catch {
      console.warn('[Firebase] Saving activity locally');
    }
  }

  const saved = { ...record, id: localId() };
  writeLocalRecords(record.user_id, [saved, ...readLocalRecords(record.user_id)]);
  return saved;
}

export async function updatePhysicalActivity(
  userId: string,
  id: string,
  patch: Partial<PhysicalActivityInput>
): Promise<PhysicalActivityRecord> {
  const updated_at = new Date().toISOString();

  if (isFirebaseConfigured() && !id.startsWith('local-')) {
    try {
      await updateDoc(doc(db, COLLECTION_NAME, id), { ...patch, updated_at });
    } catch {
      console.warn('[Firebase] Updating local activity fallback');
    }
  }

  const records = readLocalRecords(userId);
  const existing = records.find((record) => record.id === id);
  const updated = normalizeRecord(id, {
    ...(existing || { user_id: userId }),
    ...patch,
    updated_at,
  });
  writeLocalRecords(userId, records.map((record) => (record.id === id ? updated : record)));
  return updated;
}

export async function deletePhysicalActivity(userId: string, id: string): Promise<void> {
  if (isFirebaseConfigured() && !id.startsWith('local-')) {
    try {
      await deleteDoc(doc(db, COLLECTION_NAME, id));
    } catch {
      console.warn('[Firebase] Deleting local activity fallback');
    }
  }

  writeLocalRecords(
    userId,
    readLocalRecords(userId).filter((record) => record.id !== id)
  );
}
