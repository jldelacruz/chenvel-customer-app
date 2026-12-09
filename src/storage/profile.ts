import AsyncStorage from '@react-native-async-storage/async-storage';

import type { SavedProfile, SignUpProgress } from '../types';
import { newId } from '../utils/id';

// AsyncStorage is the device's key-value store; on web it is the browser's
// localStorage. The version in the key changes when the saved shape changes.
const STORAGE_KEY = 'customer-app/profile/v2';
/** Version 1 held exactly one Japan address and one Philippine address. */
const V1_STORAGE_KEY = 'customer-app/profile/v1';

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isObjectList = (value: unknown): value is Record<string, unknown>[] =>
  Array.isArray(value) && value.every(isObject);

async function readJson(key: string): Promise<unknown> {
  const raw = await AsyncStorage.getItem(key);
  return raw ? JSON.parse(raw) : null;
}

export async function saveProfile(profile: SavedProfile): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
}

/** The saved profile, or null when there is none or it cannot be read. */
export async function loadProfile(): Promise<SavedProfile | null> {
  try {
    const current = await readJson(STORAGE_KEY);
    if (
      isObject(current) &&
      isObject(current.details) &&
      isObjectList(current.japanAddresses) &&
      isObjectList(current.philippineAddresses) &&
      current.japanAddresses.length > 0 &&
      current.philippineAddresses.length > 0
    ) {
      return current as SavedProfile;
    }

    // Carry a version 1 profile over: its single addresses become the first
    // entry of each list. The old copy is then removed.
    const old = await readJson(V1_STORAGE_KEY);
    if (
      isObject(old) &&
      isObject(old.details) &&
      isObject(old.address) &&
      isObject(old.philippineAddress)
    ) {
      const migrated = {
        details: old.details,
        japanAddresses: [{ ...old.address, id: newId() }],
        philippineAddresses: [{ ...old.philippineAddress, id: newId() }],
      } as SavedProfile;
      await saveProfile(migrated);
      await AsyncStorage.removeItem(V1_STORAGE_KEY);
      return migrated;
    }
    return null;
  } catch {
    return null;
  }
}

// An unfinished sign-up is kept under its own key until it is completed, at
// which point the complete profile above takes over.
const PROGRESS_KEY = 'customer-app/sign-up-progress/v1';

export async function saveSignUpProgress(progress: SignUpProgress): Promise<void> {
  await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}

export async function clearSignUpProgress(): Promise<void> {
  await AsyncStorage.removeItem(PROGRESS_KEY);
}

/** The unfinished sign-up, or null when there is none or it cannot be read. */
export async function loadSignUpProgress(): Promise<SignUpProgress | null> {
  try {
    const saved = await readJson(PROGRESS_KEY);
    if (!isObject(saved)) return null;
    return {
      agent: isObject(saved.agent) ? (saved.agent as SignUpProgress['agent']) : null,
      userId: typeof saved.userId === 'number' ? saved.userId : null,
      details: isObject(saved.details) ? (saved.details as SignUpProgress['details']) : null,
      japanAddresses: isObjectList(saved.japanAddresses)
        ? (saved.japanAddresses as SignUpProgress['japanAddresses'])
        : [],
      philippineAddresses: isObjectList(saved.philippineAddresses)
        ? (saved.philippineAddresses as SignUpProgress['philippineAddresses'])
        : [],
    };
  } catch {
    return null;
  }
}

// Logging out does not delete the profile. It only sets this marker, so the
// next app start stays on the login screen, and logging in again can bring
// the profile back without the user filling in the forms a second time.
const LOGGED_OUT_KEY = 'customer-app/logged-out';

export async function markLoggedOut(): Promise<void> {
  await AsyncStorage.setItem(LOGGED_OUT_KEY, '1');
}

export async function markLoggedIn(): Promise<void> {
  await AsyncStorage.removeItem(LOGGED_OUT_KEY);
}

/** True when the user logged out and has not logged in again since. */
export async function isLoggedOut(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(LOGGED_OUT_KEY)) !== null;
  } catch {
    return false;
  }
}
