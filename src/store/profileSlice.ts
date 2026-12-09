import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type {
  AgentInfo,
  CustomerDetails,
  JapanAddress,
  PhilippineAddress,
  SavedJapanAddress,
  SavedPhilippineAddress,
  SavedProfile,
  SignUpProgress,
} from '../types';
import { loggedOut } from './actions';

// The user's own details and addresses. Sign-up fills in the details and the
// first address of each kind; Settings can change them and add more addresses.
type ProfileState = {
  /** The backend's id of this customer, known once the details have been sent. */
  userId: number | null;
  /**
   * The company chosen on the first sign-up screen. Held here until the
   * details form is submitted, which copies it into the details.
   */
  agent: AgentInfo | null;
  details: CustomerDetails | null;
  japanAddresses: SavedJapanAddress[];
  philippineAddresses: SavedPhilippineAddress[];
  /** True when the data above was loaded from the device at app start. */
  restored: boolean;
  /** True when an unfinished sign-up was loaded from the device. */
  signUpRestored: boolean;
  /**
   * True from the moment an unfinished sign-up is loaded until the login
   * screen has taken the user to the form they still have to fill in.
   */
  resumePending: boolean;
};

const initialState: ProfileState = {
  userId: null,
  agent: null,
  details: null,
  japanAddresses: [],
  philippineAddresses: [],
  restored: false,
  signUpRestored: false,
  resumePending: false,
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
    // An unfinished sign-up saved by an earlier session was found on the device.
    signUpProgressRestored: (state, action: PayloadAction<SignUpProgress>) => {
      state.agent = action.payload.agent;
      state.userId = action.payload.userId;
      state.details = action.payload.details;
      state.japanAddresses = action.payload.japanAddresses;
      state.philippineAddresses = action.payload.philippineAddresses;
      state.signUpRestored = true;
      state.resumePending = true;
    },
    // The user has been taken to the form they still have to fill in.
    signUpResumed: (state) => {
      state.resumePending = false;
    },
    agentChosen: (state, action: PayloadAction<AgentInfo>) => {
      state.agent = action.payload;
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
  signUpProgressRestored,
  signUpResumed,
  agentChosen,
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

/** What has been entered so far, for saving an unfinished sign-up on the device. */
export function selectSignUpProgress(state: { profile: ProfileState }): SignUpProgress {
  const { agent, userId, details, japanAddresses, philippineAddresses } = state.profile;
  return { agent, userId, details, japanAddresses, philippineAddresses };
}

/** The sign-up screens in order, as routes. */
export const SIGN_UP_STEPS = [
  '/company',
  '/complete-details',
  '/japan-address',
  '/philippine-address',
] as const;

/**
 * How many sign-up steps are already done, which is also the index in
 * SIGN_UP_STEPS of the first form the user still has to fill in.
 */
export function selectSignUpStepsDone(state: { profile: ProfileState }): number {
  const { agent, userId, details, japanAddresses } = state.profile;
  const hasCompany = agent !== null || details?.agentId != null;
  if (!hasCompany) return 0;
  // The details count as done only once the server has given the user an id.
  if (!details || userId === null) return 1;
  if (japanAddresses.length === 0) return 2;
  return 3;
}

/** True once sign-up is complete: details plus at least one address of each kind. */
export const selectHasProfile = (state: { profile: ProfileState }) =>
  state.profile.details !== null &&
  state.profile.japanAddresses.length > 0 &&
  state.profile.philippineAddresses.length > 0;

export default profileSlice.reducer;
