import { useStore } from 'react-redux';

import { saveProfile } from '../storage/profile';
import { useAppDispatch, useAppSelector, type RootState } from '../store';
import {
  detailsSaved,
  japanAddressRemoved,
  japanAddressSaved,
  philippineAddressRemoved,
  philippineAddressSaved,
  selectCompleteProfile,
  userIdSaved,
} from '../store/profileSlice';
import type { CustomerDetails, JapanAddress, PhilippineAddress } from '../types';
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
  const japanAddresses = useAppSelector((state) => state.profile.japanAddresses);
  const philippineAddresses = useAppSelector((state) => state.profile.philippineAddresses);

  // Called after a change has been dispatched, so the store already holds it.
  const persist = () => {
    const profile = selectCompleteProfile(store.getState());
    if (!profile) return;
    saveProfile(profile).catch((error) =>
      console.warn('Could not save the profile on this device', error),
    );
  };

  return {
    userId,
    details,
    japanAddresses,
    philippineAddresses,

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
