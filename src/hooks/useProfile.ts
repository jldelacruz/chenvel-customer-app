import { useStore } from 'react-redux';

import { clearSignUpProgress, saveProfile, saveSignUpProgress } from '../storage/profile';
import { useAppDispatch, useAppSelector, type RootState } from '../store';
import {
  agentChosen,
  detailsSaved,
  japanAddressRemoved,
  japanAddressSaved,
  philippineAddressRemoved,
  philippineAddressSaved,
  selectCompleteProfile,
  selectSignUpProgress,
  userIdSaved,
} from '../store/profileSlice';
import type { AgentInfo, CustomerDetails, JapanAddress, PhilippineAddress } from '../types';
import { newId } from '../utils/id';

/**
 * The user's details and addresses, with ways to change them. Every change
 * updates the app's state and, once sign-up is complete, the copy saved on
 * the device.
 */
export function useProfile() {
  const dispatch = useAppDispatch();
  const store = useStore<RootState>();
  const userId = useAppSelector((state) => state.profile.userId);
  const details = useAppSelector((state) => state.profile.details);
  const chosenAgent = useAppSelector((state) => state.profile.agent);
  // The company picked on the company screen; once the details are saved it
  // lives inside them, which is also where a restored profile keeps it.
  const agent: AgentInfo | null =
    chosenAgent ??
    (details?.agentId != null
      ? { agentName: details.agentName, agentId: details.agentId, companyId: details.companyId }
      : null);
  const japanAddresses = useAppSelector((state) => state.profile.japanAddresses);
  const philippineAddresses = useAppSelector((state) => state.profile.philippineAddresses);

  // Called after a change has been dispatched, so the store already holds it.
  // A finished sign-up is saved as the profile. An unfinished one is saved as
  // progress, so reopening the app continues at the next unfinished form.
  const persist = () => {
    const state = store.getState();
    const profile = selectCompleteProfile(state);
    const saving = profile
      ? saveProfile(profile).then(clearSignUpProgress)
      : saveSignUpProgress(selectSignUpProgress(state));
    saving.catch((error) => console.warn('Could not save the profile on this device', error));
  };

  return {
    userId,
    agent,
    details,
    japanAddresses,
    philippineAddresses,

    /** Remembers the company chosen on the first sign-up screen. */
    saveAgent: (next: AgentInfo) => {
      dispatch(agentChosen(next));
      persist();
    },

    saveDetails: (next: CustomerDetails) => {
      dispatch(detailsSaved(next));
      persist();
    },
    /** Remembers the id the backend gave this customer. */
    saveUserId: (id: number) => {
      dispatch(userIdSaved(id));
      persist();
    },
    /** Updates the address with this id, or adds a new one when no id is given. */
    saveJapanAddress: (address: JapanAddress, id?: string) => {
      dispatch(japanAddressSaved({ id: id ?? newId(), address }));
      persist();
    },
    removeJapanAddress: (id: string) => {
      dispatch(japanAddressRemoved(id));
      persist();
    },
    /** Updates the address with this id, or adds a new one when no id is given. */
    savePhilippineAddress: (address: PhilippineAddress, id?: string) => {
      dispatch(philippineAddressSaved({ id: id ?? newId(), address }));
      persist();
    },
    removePhilippineAddress: (id: string) => {
      dispatch(philippineAddressRemoved(id));
      persist();
    },
  };
}
