import type { BoxSize, PickupSchedule } from '../types';

/**
 * The boxes of a pickup, in the order the user fills them in: the regular
 * boxes first, then the half boxes. 2 regular and 1 half give
 * ["Regular", "Regular", "Half"].
 */
export function boxSizesOf(schedule: Pick<PickupSchedule, 'regularQty' | 'halfQty'>): BoxSize[] {
  return [
    ...Array<BoxSize>(Math.max(0, schedule.regularQty)).fill('Regular'),
    ...Array<BoxSize>(Math.max(0, schedule.halfQty)).fill('Half'),
  ];
}

const ORDINAL_WORDS = [
  'first',
  'second',
  'third',
  'fourth',
  'fifth',
  'sixth',
  'seventh',
  'eighth',
  'ninth',
  'tenth',
];

/** 1 -> "first", 2 -> "second", ... 11 -> "11th", 22 -> "22nd". */
export function ordinal(position: number): string {
  const word = ORDINAL_WORDS[position - 1];
  if (word) return word;
  const lastTwo = position % 100;
  const suffix =
    lastTwo >= 11 && lastTwo <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][position % 10] ?? 'th');
  return `${position}${suffix}`;
}
