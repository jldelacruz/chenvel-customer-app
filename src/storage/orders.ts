import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Order } from '../types';

// The empty-box orders a user has placed, kept on the device (on web: the
// browser's localStorage). Each account has its own list.
const keyFor = (userId: number | null) => `customer-app/orders/v1/${userId ?? 'unknown'}`;

/** The saved orders, newest first; empty when there are none or they cannot be read. */
export async function loadOrders(userId: number | null): Promise<Order[]> {
  try {
    const raw = await AsyncStorage.getItem(keyFor(userId));
    const saved: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(saved)
      ? (saved.filter((entry) => typeof entry === 'object' && entry !== null) as Order[])
      : [];
  } catch {
    return [];
  }
}

export async function saveOrders(userId: number | null, orders: readonly Order[]): Promise<void> {
  await AsyncStorage.setItem(keyFor(userId), JSON.stringify(orders));
}
