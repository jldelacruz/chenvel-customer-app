import {
	createApi,
	fetchBaseQuery,
	type BaseQueryFn,
	type FetchArgs,
	type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";

import { API_BASE_URL, TEST_LOGIN } from "../config";
import type { CustomerDetails, Place, PostalTown } from "../types";
import type { PickupRequest } from "../utils/pickupRequest";
import { tokenRefreshed } from "./actions";
import type { RootState } from "./index";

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
	/** The account that logged in; its id is the userId sent with the customer's details and addresses. */
	credential?: { id?: number } | null;
};

/** The logged-in account's id from a login response, or null when it is missing. */
export function accountIdOf(login: LoginResponse | undefined): number | null {
	const id = Number(login?.credential?.id);
	return Number.isInteger(id) && id > 0 ? id : null;
}

/**
 * The customer's details as the server returns them: the fields that were
 * sent when saving. Every field is optional because the response is read
 * defensively.
 */
export type RemoteCustomerDetails = {
	firstName?: string | null;
	lastName?: string | null;
	middleName?: string | null;
	email?: string | null;
	contactNumber?: string | null;
	/** Ids of the company and agent the customer books through. */
	company?: number | null;
	agent?: number | null;
	isDeleted?: boolean | null;
};

/** One saved address as the server returns it: ids, not names, and no country. */
export type RemoteCustomerAddress = {
	id?: number | null;
	state?: number | null;
	city?: number | null;
	town?: number | null;
	streetAddress?: string | null;
	apartment?: string | null;
	postalCode?: string | null;
	isDeleted?: boolean | null;
};

/** Matches the backend's CustomerUserAddressForm. */
export type CustomerAddressRequest = {
	userId: number;
	/** Ids of the selected state (prefecture), city and town; town is 0 when there is none. */
	state: number;
	city: number;
	town: number;
	streetAddress: string;
	apartment: string;
	/** Digits only: 7 for Japan, 4 for the Philippines (may be empty). */
	postalCode: string;
};

// Turns the raw response into a clean option list: deleted rows and blank or
// symbol-only names (such as "*") dropped, names trimmed, repeated names
// collapsed to the entry with the lowest id, sorted alphabetically.
function toPlaces(response: unknown): Place[] {
	const wrapped = (response as { data?: unknown } | null)?.data;
	const rows: unknown[] = Array.isArray(response)
		? response
		: Array.isArray(wrapped)
			? wrapped
			: [];

	const states: Place[] = [];
	for (const row of rows) {
		const { id, name, isDeleted, postalCode } = (row ?? {}) as {
			id?: unknown;
			name?: unknown;
			isDeleted?: unknown;
			postalCode?: unknown;
		};
		if (isDeleted === true) continue;
		if (typeof name !== "string" || !HAS_LETTER_OR_DIGIT.test(name))
			continue;
		if (!Number.isFinite(Number(id))) continue;
		states.push({
			id: Number(id),
			name: name.trim(),
			...(typeof postalCode === "string" && postalCode.trim()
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
	if (!response || typeof response !== "object") return null;
	const { id, name, city, state, isDeleted } = response as Record<
		string,
		unknown
	>;
	if (isDeleted === true) return null;
	if (![id, city, state].every((value) => Number.isFinite(Number(value))))
		return null;
	return {
		id: Number(id),
		name:
			typeof name === "string" && HAS_LETTER_OR_DIGIT.test(name)
				? name.trim()
				: "",
		cityId: Number(city),
		stateId: Number(state),
	};
}

// Reduces the item list to its names: deleted and blank entries dropped,
// repeats removed (ignoring letter case), sorted alphabetically.
function toItemNames(response: unknown): string[] {
	const wrapped = (response as { data?: unknown } | null)?.data;
	const rows: unknown[] = Array.isArray(response)
		? response
		: Array.isArray(wrapped)
			? wrapped
			: [];

	const names = new Map<string, string>();
	for (const row of rows) {
		// Tolerates both a list of names and a list of item records.
		const record = (
			typeof row === "string" ? { name: row } : (row ?? {})
		) as {
			name?: unknown;
			isDeleted?: unknown;
		};
		if (record.isDeleted === true || typeof record.name !== "string")
			continue;
		const name = record.name.trim();
		if (name && !names.has(name.toLowerCase()))
			names.set(name.toLowerCase(), name);
	}
	return [...names.values()].sort((a, b) => a.localeCompare(b));
}

const LOGIN_URL = "user/login";

const rawBaseQuery = fetchBaseQuery({
	baseUrl: API_BASE_URL,
	prepareHeaders: (headers, { getState }) => {
		const token = (getState() as RootState).auth.token;
		if (token) headers.set("Authorization", `Bearer ${token}`);
		headers.set("Accept", "application/json");
		return headers;
	},
});

// One sign-in shared by every request that is waiting for a new token, so
// several rejected requests at once do not each sign in separately.
let signingIn: Promise<{ token: string; userId: number | null } | null> | null =
	null;

// Wraps every request: when the server answers 401 (no token yet, or the
// token has expired; they last about 8 hours), sign in again and repeat the
// request once with the new token.
// TEMPORARY, part of the fake login: this signs in with the shared test
// account. With real login it should use the refresh token instead.
const baseQueryWithSignIn: BaseQueryFn<
	string | FetchArgs,
	unknown,
	FetchBaseQueryError
> = async (args, queryApi, extraOptions) => {
	const result = await rawBaseQuery(args, queryApi, extraOptions);
	const url = typeof args === "string" ? args : args.url;
	if (result.error?.status !== 401 || url === LOGIN_URL) return result;

	signingIn ??= (async () => {
		const login = await rawBaseQuery(
			{ url: LOGIN_URL, method: "POST", body: TEST_LOGIN },
			queryApi,
			extraOptions,
		);
		const data = login.data as LoginResponse | undefined;
		return data?.token
			? { token: data.token, userId: accountIdOf(data) }
			: null;
	})().finally(() => {
		signingIn = null;
	});

	const session = await signingIn;
	if (!session) return result;
	queryApi.dispatch(tokenRefreshed(session));
	return rawBaseQuery(args, queryApi, extraOptions);
};

export const api = createApi({
	reducerPath: "api",
	baseQuery: baseQueryWithSignIn,
	endpoints: (builder) => ({
		/** Signs in and returns the JWT; authSlice stores it for later requests. */
		login: builder.mutation<LoginResponse, LoginRequest>({
			query: (credentials) => ({
				url: LOGIN_URL,
				method: "POST",
				body: credentials,
			}),
		}),
		/**
		 * Saves the customer's details from the Complete Details screen under
		 * the logged-in account's id (userId).
		 */
		addCustomerUser: builder.mutation<
			unknown,
			CustomerDetails & { userId: number }
		>({
			query: ({ agentName, agentId, companyId, ...details }) => ({
				url: "customer/details",
				method: "POST",
				body: { ...details, agent: agentId ?? 0, company: companyId ?? 0 },
			}),
		}),
		/** Saves a Japan or Philippine address for the customer with this user id. */
		addCustomerAddress: builder.mutation<unknown, CustomerAddressRequest>({
			query: (address) => ({
				url: "customer/address",
				method: "POST",
				body: address,
			}),
		}),
		/**
		 * Finds an agent by name (letter case ignored) and returns its id and
		 * its company's id. Fails with status 404 when there is no such agent.
		 */
		getAgentByName: builder.query<
			{ agentId: number; companyId: number },
			string
		>({
			query: (name) => ({ url: "agent/name", params: { name } }),
			transformResponse: (response: unknown) => {
				const { agent, company } = (response ?? {}) as {
					agent?: unknown;
					company?: unknown;
				};
				const agentId = Number(agent);
				const companyId = Number(company);
				if (!Number.isInteger(agentId) || !Number.isInteger(companyId))
					throw new Error("The server did not return the agent's ids");
				return { agentId, companyId };
			},
		}),
		/** Schedules a pickup; the body matches the backend's PickupFormModel. */
		addPickup: builder.mutation<unknown, PickupRequest>({
			query: (pickup) => ({
				url: "pickup",
				method: "POST",
				body: pickup,
			}),
		}),
		/**
		 * The details saved for the customer with this user id, or null when
		 * none have been saved (the server then answers with no content).
		 */
		getCustomerDetails: builder.query<RemoteCustomerDetails | null, number>({
			query: (userId) => ({ url: "customer/details", params: { id: userId } }),
			transformResponse: (response: unknown) =>
				response && typeof response === "object" && !Array.isArray(response)
					? (response as RemoteCustomerDetails)
					: null,
		}),
		/** Every address saved for the customer with this user id. */
		getCustomerAddresses: builder.query<RemoteCustomerAddress[], number>({
			query: (userId) => ({ url: "customer/address", params: { id: userId } }),
			transformResponse: (response: unknown) =>
				Array.isArray(response)
					? (response.filter(
							(row) => row && typeof row === "object",
						) as RemoteCustomerAddress[])
					: [],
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
		/** Names of the items a package can contain, for the Package Items screen. */
		getInvoiceItems: builder.query<string[], void>({
			query: () => "invoice/items",
			transformResponse: toItemNames,
		}),
		/** The Philippine states (provinces). */
		getPhilippineStates: builder.query<Place[], void>({
			query: () => "statesPH",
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
	useAddPickupMutation,
	useAddCustomerAddressMutation,
	useAddCustomerUserMutation,
	useGetInvoiceItemsQuery,
	useGetPhilippineStatesQuery,
	useGetPhilippineCitiesQuery,
	useGetStatesQuery,
	useGetCitiesQuery,
	useGetTownsQuery,
	useLazyGetAgentByNameQuery,
	useLazyGetStatesQuery,
	useLazyGetCitiesQuery,
	useLazyGetTownByPostalCodeQuery,
	useLoginMutation,
} = api;
