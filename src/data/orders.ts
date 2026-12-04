import type { Order } from '../types';

// The details every dummy order shares.
const NO_EXTRAS = { cod: false, genkan: false, note: '' };

// DUMMY DATA for building the Orders screen. Replace with the real list from
// the backend once there is an endpoint for it.
export const DUMMY_ORDERS: readonly Order[] = [
  { id: 1, deliveryDate: '2026-12-10', timeFrom: '09:00', timeTo: '12:00', regularQty: 2, halfQty: 1, status: 'Processing', ...NO_EXTRAS },
  { id: 2, deliveryDate: '2026-12-14', timeFrom: '13:00', timeTo: '17:00', regularQty: 1, halfQty: 0, status: 'Processing', ...NO_EXTRAS },
  { id: 3, deliveryDate: '2026-12-18', timeFrom: '10:00', timeTo: '14:00', regularQty: 3, halfQty: 2, status: 'In Transit', ...NO_EXTRAS },
  { id: 4, deliveryDate: '2026-12-22', timeFrom: '15:00', timeTo: '18:00', regularQty: 0, halfQty: 1, status: 'In Transit', ...NO_EXTRAS },
  { id: 5, deliveryDate: '2026-11-28', timeFrom: '09:00', timeTo: '11:00', regularQty: 4, halfQty: 0, status: 'Delivered', ...NO_EXTRAS },
];
