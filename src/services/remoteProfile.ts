import { JAPAN_COUNTRY_ID } from '../config';
import type { AppDispatch } from '../store';
import { api, type RemoteCustomerAddress, type RemoteCustomerDetails } from '../store/api';
import type {
  CustomerDetails,
  Place,
  SavedJapanAddress,
  SavedPhilippineAddress,
  SignUpProgress,
} from '../types';
import { newId } from '../utils/id';

// Loads what the backend has saved for a customer and turns it into the shape
// the app keeps. The server stores addresses as ids with no country, so each
// one is matched against the Japan and Philippine place lists to find out
// which kind it is and what its prefecture, city and town are called.

type Endpoints = typeof api.endpoints;

/** A started request to one of the API's read endpoints. */
type Running<Result> = { unwrap: () => Promise<Result>; unsubscribe: () => void };

/** Waits for a started request, returns its data, and releases it. */
async function fetchOnce<Result>(request: Running<Result>): Promise<Result> {
  try {
    return await request.unwrap();
  } finally {
    request.unsubscribe();
  }
}

const read = {
  details: (dispatch: AppDispatch, userId: number) =>
    fetchOnce<RemoteCustomerDetails | null>(
      dispatch(api.endpoints.getCustomerDetails.initiate(userId, { forceRefetch: true })),
    ),
  addresses: (dispatch: AppDispatch, userId: number) =>
    fetchOnce<RemoteCustomerAddress[]>(
      dispatch(api.endpoints.getCustomerAddresses.initiate(userId, { forceRefetch: true })),
    ),
  places: (
    dispatch: AppDispatch,
    endpoint: 'getStates' | 'getCities' | 'getTowns' | 'getPhilippineCities',
    id: number,
  ) =>
    fetchOnce<Place[]>(
      dispatch((api.endpoints[endpoint] as Endpoints['getStates']).initiate(id)),
    ),
  philippineStates: (dispatch: AppDispatch) =>
    fetchOnce<Place[]>(dispatch(api.endpoints.getPhilippineStates.initiate())),
  townByPostalCode: (dispatch: AppDispatch, digits: string) =>
    fetchOnce(dispatch(api.endpoints.getTownByPostalCode.initiate(digits))),
};

const text = (value: unknown) => (typeof value === 'string' ? value : '');
const positiveId = (value: unknown) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};
const byId = (places: readonly Place[], id: number | null) =>
  id === null ? undefined : places.find((place) => place.id === id);

function toDetails(remote: RemoteCustomerDetails): CustomerDetails {
  return {
    firstName: text(remote.firstName),
    lastName: text(remote.lastName),
    middleName: text(remote.middleName),
    email: text(remote.email),
    contactNumber: text(remote.contactNumber),
    // The server returns the agent's id but not its name.
    agentName: '',
    agentId: positiveId(remote.agent),
    companyId: positiveId(remote.company),
  };
}

async function toJapanAddress(
  dispatch: AppDispatch,
  remote: RemoteCustomerAddress,
  prefecture: Place,
): Promise<SavedJapanAddress> {
  const digits = text(remote.postalCode).replace(/\D/g, '');
  const cityId = positiveId(remote.city);
  const townId = positiveId(remote.town);
  const cities = await read.places(dispatch, 'getCities', prefecture.id);
  const city = byId(cities, cityId);

  let townName = '';
  if (city && townId !== null) {
    const towns = await read.places(dispatch, 'getTowns', city.id);
    townName = byId(towns, townId)?.name ?? '';
    // The town list shows one entry per name, so a town that shares its name
    // with another may not be in it; the postal code finds it instead.
    if (!townName && digits.length === 7) {
      const found = await read.townByPostalCode(dispatch, digits).catch(() => null);
      if (found?.id === townId) townName = found.name;
    }
  }

  return {
    id: remote.id != null ? String(remote.id) : newId(),
    postalCode: digits.length === 7 ? `${digits.slice(0, 3)}-${digits.slice(3)}` : digits,
    prefecture: prefecture.name,
    prefectureId: prefecture.id,
    city: city?.name ?? '',
    cityId: city ? city.id : null,
    town: townName,
    townId: townName ? townId : null,
    streetAddress: text(remote.streetAddress),
    apartment: text(remote.apartment),
  };
}

async function toPhilippineAddress(
  dispatch: AppDispatch,
  remote: RemoteCustomerAddress,
  state: Place,
): Promise<SavedPhilippineAddress> {
  const cities = await read.places(dispatch, 'getPhilippineCities', state.id);
  const city = byId(cities, positiveId(remote.city));
  return {
    id: remote.id != null ? String(remote.id) : newId(),
    postalCode: text(remote.postalCode).replace(/\D/g, ''),
    state: state.name,
    stateId: state.id,
    city: city?.name ?? '',
    cityId: city ? city.id : null,
    streetAddress: text(remote.streetAddress),
  };
}

/**
 * Everything the backend has for the customer with this user id, in the same
 * shape as an unfinished sign-up (it may well be complete). Returns null when
 * the server has no details for them. Throws when the server cannot be reached.
 */
export async function loadRemoteProfile(
  dispatch: AppDispatch,
  userId: number,
): Promise<SignUpProgress | null> {
  const remoteDetails = await read.details(dispatch, userId);
  if (!remoteDetails || remoteDetails.isDeleted === true) return null;

  const details = toDetails(remoteDetails);
  const remoteAddresses = (await read.addresses(dispatch, userId)).filter(
    (address) => address.isDeleted !== true,
  );

  const japanAddresses: SavedJapanAddress[] = [];
  const philippineAddresses: SavedPhilippineAddress[] = [];
  if (remoteAddresses.length > 0) {
    const [prefectures, philippineStates] = await Promise.all([
      read.places(dispatch, 'getStates', JAPAN_COUNTRY_ID),
      read.philippineStates(dispatch),
    ]);
    for (const remote of remoteAddresses) {
      const stateId = positiveId(remote.state);
      const prefecture = byId(prefectures, stateId);
      const philippineState = prefecture ? undefined : byId(philippineStates, stateId);
      // An address whose state is in neither list cannot be shown and is left out.
      if (prefecture) japanAddresses.push(await toJapanAddress(dispatch, remote, prefecture));
      else if (philippineState) {
        philippineAddresses.push(await toPhilippineAddress(dispatch, remote, philippineState));
      }
    }
  }

  return {
    agent:
      details.agentId !== null
        ? { agentName: details.agentName, agentId: details.agentId, companyId: details.companyId }
        : null,
    userId,
    details,
    japanAddresses,
    philippineAddresses,
  };
}
