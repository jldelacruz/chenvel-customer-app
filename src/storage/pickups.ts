import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Pickup, PickupBox } from '../types';

// What a user has scheduled, kept on the device (on web: the browser's
// localStorage). Each account has its own lists. The pickups and the boxes
// inside them are stored separately: one record per pickup under one key,
// and one record per box under another, linked by the pickup's id.
const pickupsKey = (userId: number | null) => `customer-app/pickups/v1/${userId ?? 'unknown'}`;
const boxesKey = (userId: number | null) => `customer-app/pickup-boxes/v1/${userId ?? 'unknown'}`;

async function readList<Entry>(key: string): Promise<Entry[]> {
  try {
    const raw = await AsyncStorage.getItem(key);
    const saved: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(saved)
      ? (saved.filter((entry) => typeof entry === 'object' && entry !== null) as Entry[])
      : [];
  } catch {
    return [];
  }
}

/** The saved pickups, newest first; empty when there are none or they cannot be read. */
export async function loadPickups(userId: number | null): Promise<Pickup[]> {
  const saved = await readList<Pickup>(pickupsKey(userId));
  // Pickups saved before the first status was renamed still say "Lined-up".
  return saved.map((pickup) =>
    (pickup.status as string) === 'Lined-up' ? { ...pickup, status: 'LINED-UP' } : pickup,
  );
}

export async function savePickups(userId: number | null, pickups: readonly Pickup[]): Promise<void> {
  await AsyncStorage.setItem(pickupsKey(userId), JSON.stringify(pickups));
}

/** Every saved box of every pickup; filter by pickupId for one pickup's boxes. */
export function loadPickupBoxes(userId: number | null): Promise<PickupBox[]> {
  return readList<PickupBox>(boxesKey(userId));
}

/** Adds the boxes of a newly saved pickup to the boxes already stored. */
export async function addPickupBoxes(
  userId: number | null,
  boxes: readonly PickupBox[],
): Promise<void> {
  const existing = await loadPickupBoxes(userId);
  await AsyncStorage.setItem(boxesKey(userId), JSON.stringify([...existing, ...boxes]));
}
