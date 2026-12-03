import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import type { RootState } from './index';

/** A state (prefecture), city or town as shown in a dropdown. */
export type Place = {
  id: number;
  name: string;
  /** Only towns have one: 7 digits, no hyphen. */
  postalCode?: string;
};

export type LoginRequest = {
  userName: string;
  password: string;
  latitude: number;
  longitude: number;
};

export type LoginResponse = {
  /** The JWT to send as a Bearer token. */
  token: string;
  refreshToken: string;
  /** When the token expires, as a Unix timestamp in seconds. */
  expiration: number;
};

/** The town a postal code belongs to, with the ids of its city and state. */
export type PostalTown = {
  id: number;
  /** Empty when the code maps to a city's catch-all entry and not a named town. */
  name: string;
  cityId: number;
  stateId: number;
};

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'https://testing.chenvel.com/api';

// Turns the raw response into a clean option list: deleted rows and blank or
// symbol-only names (such as "*") dropped, names trimmed, repeated names
// collapsed to the entry with the lowest id, sorted alphabetically.
function toPlaces(response: unknown): Place[] {
  const wrapped = (response as { data?: unknown } | null)?.data;
  const rows: unknown[] = Array.isArray(response) ? response : Array.isArray(wrapped) ? wrapped : [];

  const states: Place[] = [];
  for (const row of rows) {
    const { id, name, isDeleted, postalCode } = (row ?? {}) as {
      id?: unknown;
      name?: unknown;
      isDeleted?: unknown;
      postalCode?: unknown;
    };
    if (isDeleted === true) continue;
    if (typeof name !== 'string' || !HAS_LETTER_OR_DIGIT.test(name)) continue;
    if (!Number.isFinite(Number(id))) continue;
    states.push({
      id: Number(id),
      name: name.trim(),
      ...(typeof postalCode === 'string' && postalCode.trim()
        ? { postalCode: postalCode.trim() }
        : null),
    });
  }

  const seen = new Set<string>();
  return states
    .sort((a, b) => a.id - b.id)
    .filter((state) => {
      const key = state.name.toUpperCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

const HAS_LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;

// The lookup answers 204 (no body) for an unknown code; that becomes null.
function toPostalTown(response: unknown): PostalTown | null {
  if (!response || typeof response !== 'object') return null;
  const { id, name, city, state, isDeleted } = response as Record<string, unknown>;
  if (isDeleted === true) return null;
  if (![id, city, state].every((value) => Number.isFinite(Number(value)))) return null;
  return {
    id: Number(id),
    name: typeof name === 'string' && HAS_LETTER_OR_DIGIT.test(name) ? name.trim() : '',
    cityId: Number(city),
    stateId: Number(state),
  };
}

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) headers.set('Authorization', `Bearer ${token}`);
      headers.set('Accept', 'application/json');
      return headers;
    },
  }),
  endpoints: (builder) => ({
    /** Signs in and returns the JWT; authSlice stores it for later requests. */
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (credentials) => ({ url: 'user/login', method: 'POST', body: credentials }),
    }),
    /** The states (prefectures) of a country, e.g. 116 for Japan. */
    getStates: builder.query<Place[], number>({
      query: (countryId) => `states/${countryId}`,
      transformResponse: toPlaces,
    }),
    /** The cities of a state (prefecture). */
    getCities: builder.query<Place[], number>({
      query: (stateId) => `cities/${stateId}`,
      transformResponse: toPlaces,
    }),
    /** Looks up a 7-digit Japanese postal code (digits only, no hyphen). */
    getTownByPostalCode: builder.query<PostalTown | null, string>({
      query: (postalCode) => `towns/postal/${postalCode}`,
      transformResponse: toPostalTown,
    }),
    /** The towns of a city. */
    getTowns: builder.query<Place[], number>({
      query: (cityId) => `towns/${cityId}`,
      transformResponse: toPlaces,
    }),
    /** The Philippine states (provinces). */
    getPhilippineStates: builder.query<Place[], void>({
      query: () => 'statesPH',
      transformResponse: toPlaces,
    }),
    /** The cities of a Philippine state. */
    getPhilippineCities: builder.query<Place[], number>({
      query: (stateId) => `citiesph/${stateId}`,
      transformResponse: toPlaces,
    }),
  }),
});

export const {
  useGetPhilippineStatesQuery,
  useGetPhilippineCitiesQuery,
  useGetStatesQuery,
  useGetCitiesQuery,
  useGetTownsQuery,
  useLazyGetStatesQuery,
  useLazyGetCitiesQuery,
  useLazyGetTownByPostalCodeQuery,
  useLoginMutation,
} = api;
