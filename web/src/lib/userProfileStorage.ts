export interface StoredUserProfile {
  name: string;
  phone: string;
  email?: string;
  role?: string;
  gender?: string;
  institute?: string;
  avatar?: string;
  primaryColor?: string;
  diseases?: string[];
  medHistory?: string;
}

const USER_PROFILE_STORAGE_KEY = 'amrit-sparsh-users-by-mobile';

export function normalizeMobile(value: string) {
  return String(value || '').replace(/\D/g, '').slice(-10);
}

export function getStoredUserByMobile(phone: string): StoredUserProfile | null {
  if (typeof window === 'undefined') return null;

  const mobile = normalizeMobile(phone);
  if (mobile.length !== 10) return null;

  try {
    const profiles = JSON.parse(window.localStorage.getItem(USER_PROFILE_STORAGE_KEY) || '{}') as Record<string, StoredUserProfile>;
    return profiles[mobile] || null;
  } catch {
    return null;
  }
}

export function saveStoredUserProfile(profile: StoredUserProfile) {
  if (typeof window === 'undefined') return;

  const mobile = normalizeMobile(profile.phone);
  const name = profile.name.trim();
  if (mobile.length !== 10 || !name) return;

  try {
    const profiles = JSON.parse(window.localStorage.getItem(USER_PROFILE_STORAGE_KEY) || '{}') as Record<string, StoredUserProfile>;
    profiles[mobile] = {
      ...profiles[mobile],
      ...profile,
      name,
      phone: mobile,
    };
    window.localStorage.setItem(USER_PROFILE_STORAGE_KEY, JSON.stringify(profiles));
  } catch {
    window.localStorage.setItem(USER_PROFILE_STORAGE_KEY, JSON.stringify({
      [mobile]: { ...profile, name, phone: mobile },
    }));
  }
}
