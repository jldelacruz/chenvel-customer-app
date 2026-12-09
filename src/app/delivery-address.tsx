import { useState } from 'react';
import { Redirect, router } from 'expo-router';
import { useStore } from 'react-redux';

import RequireLogin from '../components/RequireLogin';
import { useProfile } from '../hooks/useProfile';
import { useServerProfile } from '../hooks/useServerProfile';
import AddressChoiceScreen from '../screens/AddressChoiceScreen';
import { addPickupBoxes, savePickups } from '../storage/pickups';
import { useAppDispatch, useAppSelector, type RootState } from '../store';
import { useAddPickupMutation } from '../store/api';
import { pickupSaved } from '../store/pickupSlice';
import type { Pickup, PickupBox } from '../types';
import { philippineAddressLines } from '../utils/addressText';
import { boxSizesOf } from '../utils/boxes';
import { newId } from '../utils/id';
import { toPickupRequest } from '../utils/pickupRequest';

// Fourth and last step of scheduling a pickup: choosing the address in the
// Philippines the package is delivered to. Pressing Finish here is what saves
// the pickup: it is sent to the server and also kept on the device.
export default function DeliveryAddressRoute() {
  const dispatch = useAppDispatch();
  const store = useStore<RootState>();
  const schedule = useAppSelector((state) => state.pickup.schedule);
  const boxItems = useAppSelector((state) => state.pickup.boxItems);
  const pickupAddressId = useAppSelector((state) => state.pickup.pickupAddressId);
  const accountId = useAppSelector((state) => state.auth.userId ?? state.profile.userId);
  const { details, japanAddresses, philippineAddresses } = useProfile();
  // Opening this screen loads the user's addresses from the server, so the
  // choices are the addresses actually saved there.
  const loading = useServerProfile();
  const [addPickup, { isLoading: saving }] = useAddPickupMutation();
  const [chosenId, setChosenId] = useState<string>();
  const [errorText, setErrorText] = useState<string>();

  // The schedule, items and pickup address come from the screens before this
  // one. Without a schedule (for example when this page is opened directly,
  // or right after a pickup has been saved) there is nothing to save.
  if (!schedule) return <Redirect href="/pickups" />;

  // The first address is chosen until the user picks another; see the same
  // note in pickup-address.tsx.
  const delivery =
    philippineAddresses.find((address) => address.id === chosenId) ?? philippineAddresses.at(0);
  // The address in Japan chosen on the screen before this one.
  const pickupAddress =
    japanAddresses.find((address) => address.id === pickupAddressId) ?? japanAddresses.at(0);

  const handleFinish = async () => {
    if (!pickupAddress) {
      setErrorText('Go back and choose a pickup address first.');
      return;
    }
    if (!delivery) {
      setErrorText('Add an address in the Philippines from Settings first.');
      return;
    }
    setErrorText(undefined);

    // 1. Send the pickup to the server: the schedule, the customer's details
    //    and the pickup address in Japan. The delivery address and the items
    //    are NOT sent; the server's pickup has no fields for them.
    try {
      await addPickup(toPickupRequest(schedule, details, pickupAddress)).unwrap();
    } catch (error) {
      console.warn('Could not schedule the pickup', error);
      setErrorText('Could not schedule your pickup. Please check your connection and try again.');
      return;
    }

    // 2. Keep it on the device too: the pickup as ONE record, and each box
    //    with its items as its own record, linked to the pickup by its id.
    //    These copies are the only place the delivery address and the items
    //    are recorded.
    const pickup: Pickup = {
      id: newId(),
      status: 'LINED-UP',
      createdAt: new Date().toISOString(),
      scheduledDate: schedule.date,
      timeFrom: schedule.timeFrom,
      timeTo: schedule.timeTo,
      regularQty: schedule.regularQty,
      halfQty: schedule.halfQty,
      note: schedule.note,
      address: pickupAddress,
      deliveryAddress: delivery,
    };
    const boxes: PickupBox[] = boxSizesOf(schedule).map((size, index) => ({
      id: newId(),
      pickupId: pickup.id,
      boxNumber: index + 1,
      size,
      items: boxItems[index] ?? [],
    }));
    // Back to the Pickups list first, then empty the forms these screens show.
    router.dismissTo('/pickups');
    dispatch(pickupSaved(pickup));
    Promise.all([
      savePickups(accountId, store.getState().pickup.saved),
      addPickupBoxes(accountId, boxes),
    ]).catch((error) => console.warn('Could not save the pickup on this device', error));
  };

  return (
    <RequireLogin>
      <AddressChoiceScreen
        title="Delivery Address"
        subtitle="Where in the Philippines should we deliver it?"
        icon="map-marker-outline"
        choices={philippineAddresses.map((address) => ({
          id: address.id,
          ...philippineAddressLines(address),
        }))}
        selectedId={delivery?.id}
        onSelect={(id) => {
          setChosenId(id);
          setErrorText(undefined);
        }}
        emptyMessage="You have no saved address in the Philippines yet."
        loading={loading}
        nextLabel="Finish"
        nextIcon="check"
        saving={saving}
        errorText={errorText}
        onBack={() => router.back()}
        onNext={handleFinish}
      />
    </RequireLogin>
  );
}
