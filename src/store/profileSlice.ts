import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type {
  CustomerDetails,
  JapanAddress,
  PhilippineAddress,
  SavedJapanAddress,
  SavedPhilippineAddress,
  SavedProfile,
} from '../types';
import { loggedOut } from './actions';

// The user's own details and addresses. Sign-up fills in the details and the
// first address of each kind; Settings can change them and add more addresses.
type ProfileState = {
  /** The backend's id of this customer, known once the details have been sent. */
  userId: number | null;
  details: CustomerDetails | null;
  japanAddresses: SavedJapanAddress[];
  philippineAddresses: SavedPhilippineAddress[];
  /** True when the data above was loaded from the device at app start. */
  restored: boolean;
};

const initialState: ProfileState = {
  userId: null,
  details: null,
  japanAddresses: [],
  philippineAddresses: [],
  restored: false,
};

/** Replaces the entry with the same id, or adds the entry when it is new. */
function upsert<T extends { id: string }>(list: T[], entry: T) {
  const index = list.findIndex((existing) => existing.id === entry.id);
  if (index === -1) list.push(entry);
  else list[index] = entry;
}

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    // A profile saved by an earlier session was found on the device.
    profileRestored: (state, action: PayloadAction<SavedProfile>) => {
      state.userId = action.payload.userId ?? null;
      state.details = action.payload.details;
      state.japanAddresses = action.payload.japanAddresses;
      state.philippineAddresses = action.payload.philippineAddresses;
      state.restored = true;
    },
    detailsSaved: (state, action: PayloadAction<CustomerDetails>) => {
      state.details = action.payload;
    },
    userIdSaved: (state, action: PayloadAction<number>) => {
      state.userId = action.payload;
    },
    japanAddressSaved: (state, action: PayloadAction<{ id: string; address: JapanAddress }>) => {
      upsert(state.japanAddresses, { ...action.payload.address, id: action.payload.id });
    },
    japanAddressRemoved: (state, action: PayloadAction<string>) => {
      state.japanAddresses = state.japanAddresses.filter(({ id }) => id !== action.payload);
    },
    philippineAddressSaved: (
      state,
      action: PayloadAction<{ id: string; address: PhilippineAddress }>,
    ) => {
      upsert(state.philippineAddresses, { ...action.payload.address, id: action.payload.id });
    },
    philippineAddressRemoved: (state, action: PayloadAction<string>) => {
      state.philippineAddresses = state.philippineAddresses.filter(
        ({ id }) => id !== action.payload,
      );
    },
  },
  extraReducers: (builder) => {
    builder.addCase(loggedOut, () => initialState);
  },
});

export const {
  profileRestored,
  detailsSaved,
  userIdSaved,
  japanAddressSaved,
  japanAddressRemoved,
  philippineAddressSaved,
  philippineAddressRemoved,
} = profileSlice.actions;

/** The complete profile, or null while a part of sign-up is still missing. */
export function selectCompleteProfile(state: { profile: ProfileState }): SavedProfile | null {
  const { userId, details, japanAddresses, philippineAddresses } = state.profile;
  if (!details || japanAddresses.length === 0 || philippineAddresses.length === 0) return null;
  return { ...(userId !== null ? { userId } : null), details, japanAddresses, philippineAddresses };
}

/** True once sign-up is complete: details plus at least one address of each kind. */
export const selectHasProfile = (state: { profile: ProfileState }) =>
  state.profile.details !== null &&
  state.profile.japanAddresses.length > 0 &&
  state.profile.philippineAddresses.length > 0;

export default profileSlice.reducer;
