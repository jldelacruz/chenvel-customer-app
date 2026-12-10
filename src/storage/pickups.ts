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
  // Pickups saved before a status was renamed still carry its old name.
  return saved.map((pickup) => {
    const status = pickup.status as string;
    if (status === 'Lined-up') return { ...pickup, status: 'LINED-UP' };
    if (status === 'Preparing') return { ...pickup, status: 'NOT READY' };
    return pickup;
  });
}

export async function savePickups(userId: number | null, pickups: readonly Pickup[]): Promise<void> {
  await AsyncStorage.setItem(pickupsKey(userId), JSON.stringify(pickups));
}

/** Every saved box of every pickup; filter by pickupId for one pickup's boxes. */
export async function loadPickupBoxes(userId: number | null): Promise<PickupBox[]> {
  const saved = await readList<PickupBox>(boxesKey(userId));
  // Boxes saved before boxes had a status were all listed in one go when the
  // pickup was scheduled, so they count as done.
  return saved.map((box) => ({
    ...box,
    items: Array.isArray(box.items) ? box.items : [],
    status: box.status ?? 'DONE',
  }));
}

/** Replaces the stored boxes with this list (every box of every pickup). */
export async function savePickupBoxes(
  userId: number | null,
  boxes: readonly PickupBox[],
): Promise<void> {
  await AsyncStorage.setItem(boxesKey(userId), JSON.stringify(boxes));
}
