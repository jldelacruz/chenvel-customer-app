import { useState } from 'react';
import { Redirect, router } from 'expo-router';
import { useStore } from 'react-redux';

import RequireLogin from '../components/RequireLogin';
import { useProfile } from '../hooks/useProfile';
import { useServerProfile } from '../hooks/useServerProfile';
import AddressChoiceScreen from '../screens/AddressChoiceScreen';
import { savePickupBoxes, savePickups } from '../storage/pickups';
import { useAppDispatch, useAppSelector, type RootState } from '../store';
import { pickupSaved } from '../store/pickupSlice';
import type { Pickup, PickupBox } from '../types';
import { japanAddressLines } from '../utils/addressText';
import { boxSizesOf } from '../utils/boxes';
import { newId } from '../utils/id';

// Second and last step of scheduling a pickup: choosing which address in
// Japan the package is picked up from. Pressing Finish here is what saves
// the pickup on the device, with the status "NOT READY". (A delivery address
// in the Philippines is not asked for at the moment.)
export default function PickupAddressRoute() {
  const dispatch = useAppDispatch();
  const store = useStore<RootState>();
  const schedule = useAppSelector((state) => state.pickup.schedule);
  const accountId = useAppSelector((state) => state.auth.userId ?? state.profile.userId);
  const { japanAddresses } = useProfile();
  // Opening this screen loads the user's addresses from the server, so the
  // choices are the addresses actually saved there.
  const loading = useServerProfile();
  const [chosenId, setChosenId] = useState<string>();
  const [errorText, setErrorText] = useState<string>();

  // The schedule comes from the first screen. Without it (for example when
  // this page is opened directly, or right after a pickup has been saved)
  // there is nothing to save.
  if (!schedule) return <Redirect href="/pickups" />;

  // The first address is chosen until the user picks another. The choice is
  // looked up again on every render because loading from the server can
  // replace the list.
  const selected = japanAddresses.find((address) => address.id === chosenId) ?? japanAddresses.at(0);

  const handleFinish = () => {
    if (!selected) {
      setErrorText('Add an address in Japan from Settings first.');
      return;
    }
    setErrorText(undefined);

    // The pickup is kept on the device only for now; it is NOT sent to the
    // server. It is saved as ONE record, plus one record per box, linked to
    // the pickup by its id. The boxes start empty and PREPARING: the user
    // lists each box's items from the Pickup Boxes screen.
    const pickup: Pickup = {
      id: newId(),
      status: 'NOT READY',
      createdAt: new Date().toISOString(),
      scheduledDate: schedule.date,
      timeFrom: schedule.timeFrom,
      timeTo: schedule.timeTo,
      regularQty: schedule.regularQty,
      halfQty: schedule.halfQty,
      note: schedule.note,
      address: selected,
    };
    const boxes: PickupBox[] = boxSizesOf(schedule).map((size, index) => ({
      id: newId(),
      pickupId: pickup.id,
      boxNumber: index + 1,
      size,
      status: 'PREPARING',
      items: [],
    }));
    // Back to the Pickups list first, then empty the forms these screens show.
    router.dismissTo('/pickups');
    dispatch(pickupSaved({ pickup, boxes }));
    Promise.all([
      savePickups(accountId, store.getState().pickup.saved),
      savePickupBoxes(accountId, store.getState().pickup.boxes),
    ]).catch((error) => console.warn('Could not save the pickup on this device', error));
  };

  return (
    <RequireLogin>
      <AddressChoiceScreen
        title="Pickup Address"
        subtitle="Where should we pick up your package?"
        icon="home-outline"
        choices={japanAddresses.map((address) => ({
          id: address.id,
          ...japanAddressLines(address),
        }))}
        selectedId={selected?.id}
        onSelect={(id) => {
          setChosenId(id);
          setErrorText(undefined);
        }}
        emptyMessage="You have no saved address in Japan yet."
        loading={loading}
        nextLabel="Finish"
        nextIcon="check"
        errorText={errorText}
        onBack={() => router.back()}
        onNext={handleFinish}
      />
    </RequireLogin>
  );
}
