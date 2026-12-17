import type { Firestore } from 'firebase/firestore/lite';

type StoreApi = typeof import('firebase/firestore/lite');

export type ProfileGender = '' | 'female' | 'male' | 'prefer-not-to-say';
export interface UserProfileDetails {
  name: string;
  dateOfBirth: string;
  gender: ProfileGender;
  occupation: string;
  location: string;
}
export interface ProfileLoadResult {
  details: UserProfileDetails;
  source: 'cloud' | 'legacy-local' | 'empty';
  hasCloudRecord: boolean;
}
export interface ProfileSaveResult {
  saved: boolean;
  details: UserProfileDetails;
}

const profileGenders = ['female', 'male', 'prefer-not-to-say'] as const;
const legacyStorageKey = (uid: string) => `evolve-through-ai:profile:v1:${uid}`;
const sessionCache = new Map<string, ProfileLoadResult>();

export function emptyProfileDetails(): UserProfileDetails {
  return { name: '', dateOfBirth: '', gender: '', occupation: '', location: '' };
}

function isValidCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (parsed.getUTCFullYear() !== year || parsed.getUTCMonth() !== month - 1 || parsed.getUTCDate() !== day) return false;
  const today = new Date();
  const maxDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  return value <= maxDate;
}

function coerceGender(value: unknown): ProfileGender {
  return typeof value === 'string' && profileGenders.includes(value as typeof profileGenders[number])
    ? value as ProfileGender : '';
}

function coerceStoredDetails(value: Record<string, unknown>): UserProfileDetails {
  const dob = typeof value.dateOfBirth === 'string' && isValidCalendarDate(value.dateOfBirth) ? value.dateOfBirth : '';
  return {
    name: typeof value.name === 'string' ? value.name.trim().slice(0, 100) : '',
    dateOfBirth: dob,
    gender: coerceGender(value.gender),
    occupation: typeof value.occupation === 'string' ? value.occupation.trim().slice(0, 100) : '',
    location: typeof value.location === 'string' ? value.location.trim().slice(0, 100) : '',
  };
}

export function normalizeProfileDetails(input: UserProfileDetails): UserProfileDetails {
  const name = input.name.trim();
  const occupation = input.occupation.trim();
  const location = input.location.trim();
  const dateOfBirth = input.dateOfBirth.trim();
  if (name.length > 100 || occupation.length > 100 || location.length > 100) {
    throw new Error('Keep full name, occupation and city/location within 100 characters.');
  }
  if (dateOfBirth && !isValidCalendarDate(dateOfBirth)) {
    throw new Error('Enter a valid date of birth that is not in the future.');
  }
  if (input.gender !== '' && !profileGenders.includes(input.gender)) {
    throw new Error('Choose a valid gender option or leave it not specified.');
  }
  return { name, dateOfBirth, gender: input.gender, occupation, location };
}

export function profilesEqual(a: UserProfileDetails, b: UserProfileDetails): boolean {
  return a.name === b.name
    && a.dateOfBirth === b.dateOfBirth
    && a.gender === b.gender
    && a.occupation === b.occupation
    && a.location === b.location;
}

export function hasAnyProfileDetails(details: UserProfileDetails): boolean {
  return Boolean(details.name || details.dateOfBirth || details.gender || details.occupation || details.location);
}

/** Read legacy browser-only profile values for migration without overwriting cloud state. */
export function readLegacyLocalProfile(uid: string): UserProfileDetails | null {
  try {
    if (typeof window === 'undefined' || !uid) return null;
    const raw = window.localStorage.getItem(legacyStorageKey(uid));
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const details = coerceStoredDetails(parsed as Record<string, unknown>);
    return hasAnyProfileDetails(details) ? details : null;
  } catch {
    return null;
  }
}

export function clearLegacyLocalProfile(uid: string): void {
  try {
    if (typeof window !== 'undefined' && uid) window.localStorage.removeItem(legacyStorageKey(uid));
  } catch {
    // Ignore browser storage restrictions.
  }
}

export function clearProfileCache(uid?: string): void {
  if (uid) sessionCache.delete(uid);
  else sessionCache.clear();
}

export async function loadUserProfile(db: Firestore, api: StoreApi, uid: string): Promise<ProfileLoadResult> {
  if (!uid) throw new Error('A signed-in account is required to load profile details.');
  const cached = sessionCache.get(uid);
  if (cached) return cached;
  const snapshot = await api.getDoc(api.doc(db, 'userProfiles', uid));
  if (snapshot.exists()) {
    const details = coerceStoredDetails(snapshot.data() as Record<string, unknown>);
    // Cloud profile is authoritative; clear legacy browser-only copy to prevent stale overwrites.
    clearLegacyLocalProfile(uid);
    const result: ProfileLoadResult = { details, source: 'cloud', hasCloudRecord: true };
    sessionCache.set(uid, result);
    return result;
  }
  const legacy = readLegacyLocalProfile(uid);
  const result: ProfileLoadResult = legacy
    ? { details: legacy, source: 'legacy-local', hasCloudRecord: false }
    : { details: emptyProfileDetails(), source: 'empty', hasCloudRecord: false };
  sessionCache.set(uid, result);
  return result;
}

export async function saveUserProfile(
  db: Firestore,
  api: StoreApi,
  uid: string,
  input: UserProfileDetails,
): Promise<ProfileSaveResult> {
  if (!uid) throw new Error('Please sign in with your verified Google account before saving.');
  const normalized = normalizeProfileDetails(input);
  const cached = sessionCache.get(uid);
  if (cached?.hasCloudRecord && profilesEqual(cached.details, normalized)) {
    return { saved: false, details: normalized };
  }
  await api.setDoc(api.doc(db, 'userProfiles', uid), {
    uid,
    name: normalized.name,
    dateOfBirth: normalized.dateOfBirth,
    gender: normalized.gender,
    occupation: normalized.occupation,
    location: normalized.location,
    updatedAt: api.serverTimestamp(),
  });
  sessionCache.set(uid, { details: normalized, source: 'cloud', hasCloudRecord: true });
  clearLegacyLocalProfile(uid);
  return { saved: true, details: normalized };
}
