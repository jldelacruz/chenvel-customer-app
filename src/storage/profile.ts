import AsyncStorage from '@react-native-async-storage/async-storage';

import type { SavedProfile } from '../types';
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

export async function clearProfile(): Promise<void> {
  await AsyncStorage.multiRemove([STORAGE_KEY, V1_STORAGE_KEY]);
}
