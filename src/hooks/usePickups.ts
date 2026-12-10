import { useEffect, useState } from 'react';
import { useStore } from 'react-redux';

import { loadPickupBoxes, loadPickups, savePickupBoxes, savePickups } from '../storage/pickups';
import { useAppDispatch, useAppSelector, type RootState } from '../store';
import {
  boxDeliveryAddressChosen,
  boxItemAdded,
  boxItemRemoved,
  boxMarkedDone,
  boxMarkedPreparing,
  pickupLinedUp,
  pickupsLoaded,
} from '../store/pickupSlice';
import type { PickupItem, SavedPhilippineAddress } from '../types';

/**
 * The user's saved pickups and their boxes. Reads them from the device when
 * the calling screen opens, and offers the changes a box can have; each
 * change is written back to the device straight away.
 */
export function usePickups() {
  const dispatch = useAppDispatch();
  const store = useStore<RootState>();
  const accountId = useAppSelector((state) => state.auth.userId ?? state.profile.userId);
  const pickups = useAppSelector((state) => state.pickup.saved);
  const boxes = useAppSelector((state) => state.pickup.boxes);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([loadPickups(accountId), loadPickupBoxes(accountId)]).then(
      ([savedPickups, savedBoxes]) => {
        if (cancelled) return;
        dispatch(pickupsLoaded({ pickups: savedPickups, boxes: savedBoxes }));
        setLoading(false);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [accountId, dispatch]);

  // Called after a change to a box has been dispatched, so the store holds it.
  const persistBoxes = () => {
    savePickupBoxes(accountId, store.getState().pickup.boxes).catch((error) =>
      console.warn('Could not save the box on this device', error),
    );
  };

  return {
    pickups,
    boxes,
    /** True until the pickups and boxes have been read from the device. */
    loading,
    addBoxItem: (boxId: string, item: PickupItem) => {
      dispatch(boxItemAdded({ boxId, item }));
      persistBoxes();
    },
    removeBoxItem: (boxId: string, name: string) => {
      dispatch(boxItemRemoved({ boxId, name }));
      persistBoxes();
    },
    markBoxPreparing: (boxId: string) => {
      dispatch(boxMarkedPreparing(boxId));
      persistBoxes();
    },
    /** Marks a pickup as LINED-UP, once the server has accepted it. */
    markPickupLinedUp: (pickupId: string) => {
      dispatch(pickupLinedUp(pickupId));
      savePickups(accountId, store.getState().pickup.saved).catch((error) =>
        console.warn('Could not save the pickup on this device', error),
      );
    },
    setBoxDeliveryAddress: (boxId: string, address: SavedPhilippineAddress) => {
      dispatch(boxDeliveryAddressChosen({ boxId, address }));
      persistBoxes();
    },
    markBoxDone: (boxId: string) => {
      dispatch(boxMarkedDone(boxId));
      persistBoxes();
    },
  };
}
