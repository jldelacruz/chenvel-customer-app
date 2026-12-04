import type { Pickup } from '../types';

// DUMMY DATA for building the Pickups screen. Replace with the real list from
// the backend once there is an endpoint for it.
export const DUMMY_PICKUPS: readonly Pickup[] = [
  { id: 1, status: 'Lined-up', scheduledDate: '2026-12-05', timeFrom: '09:00', timeTo: '12:00', regularQty: 2, halfQty: 1 },
  { id: 2, status: 'Lined-up', scheduledDate: '2026-12-08', timeFrom: '13:00', timeTo: '17:00', regularQty: 1, halfQty: 0 },
  { id: 3, status: 'Scheduled', scheduledDate: '2026-12-12', timeFrom: '10:00', timeTo: '14:00', regularQty: 3, halfQty: 2 },
  { id: 4, status: 'Scheduled', scheduledDate: '2026-12-15', timeFrom: '09:00', timeTo: '11:00', regularQty: 0, halfQty: 1 },
  { id: 5, status: 'Picked-up', scheduledDate: '2026-12-20', timeFrom: '15:00', timeTo: '18:00', regularQty: 4, halfQty: 0 },
];
