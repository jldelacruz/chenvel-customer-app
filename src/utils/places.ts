import type { Place } from '../store/api';

export const NO_OPTIONS: readonly string[] = [];

/** Finds the list entry a typed value refers to, ignoring case and outer spaces. */
export function findPlace(places: readonly Place[] | undefined, text: string): Place | undefined {
  const wanted = text.trim().toUpperCase();
  if (!wanted) return undefined;
  return places?.find((place) => place.name.toUpperCase() === wanted);
}

export function namesOf(places: readonly Place[] | undefined): readonly string[] {
  return places ? places.map((place) => place.name) : NO_OPTIONS;
}
