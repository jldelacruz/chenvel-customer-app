import type { CustomerDetails, JapanAddress, PickupSchedule } from '../types';
import { pad2 } from './dateTime';

/** "14:30" -> "02:30 pm", the time format the web app sends. */
function toWebTime(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  return `${pad2(hours % 12 === 0 ? 12 : hours % 12)}:${pad2(minutes)} ${hours < 12 ? 'am' : 'pm'}`;
}

export type PickupRequest = ReturnType<typeof toPickupRequest>;

/**
 * The pickup as the backend expects it: the same properties the web app
 * sends (its pickupModel). What the form or the profile does not provide
 * keeps the web app's default value.
 */
export function toPickupRequest(
  schedule: PickupSchedule,
  details: CustomerDetails | null,
  address: JapanAddress | undefined,
) {
  return {
    // From the Schedule a Pickup form.
    datePickup: schedule.date,
    timeFrom: toWebTime(schedule.timeFrom),
    timeTo: toWebTime(schedule.timeTo),
    pickupBoxRegQty: schedule.regularQty,
    pickupBoxHalfQty: schedule.halfQty,
    memo: schedule.note,

    // From the customer's saved details and first Japan address.
    pickupLname: details?.lastName ?? '',
    pickupFname: details?.firstName ?? '',
    pickupPhone: details?.contactNumber ?? '',
    agent: details?.agentId ?? 0,
    company: details?.companyId ?? 0,
    pickupPostal: address?.postalCode.replace(/\D/g, '') ?? '',
    prefecture: address?.prefectureId ?? 0,
    city: address?.cityId ?? 0,
    town: address?.townId ?? 0,
    pickupAddress: [address?.streetAddress, address?.apartment].filter(Boolean).join(' '),

    // Not in the app: the web app's defaults.
    isPrivate: false,
    forwarder: 0,
    status: 'LINED-UP',
    operator: '',
    emptyBoxTotalPayable: 0,
    emptyBoxRegQty: 0,
    japanese: '',
    regularRateEmptyBox: 600,
    trackingNo: '',
    EmptyBoxPaymentStatus: 'UNPAID',
  };
}
