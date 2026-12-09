import { useState } from 'react';
import { Redirect, router } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import { useProfile } from '../hooks/useProfile';
import { useServerProfile } from '../hooks/useServerProfile';
import AddressChoiceScreen from '../screens/AddressChoiceScreen';
import { useAppDispatch, useAppSelector } from '../store';
import { pickupAddressChosen } from '../store/pickupSlice';
import { japanAddressLines } from '../utils/addressText';

// Third step of scheduling a pickup: choosing which address in Japan the
// package is picked up from. Nothing is saved here; the pickup is saved on
// the next screen, where the delivery address is chosen.
export default function PickupAddressRoute() {
  const dispatch = useAppDispatch();
  const schedule = useAppSelector((state) => state.pickup.schedule);
  const earlierChoice = useAppSelector((state) => state.pickup.pickupAddressId);
  const { japanAddresses } = useProfile();
  // Opening this screen loads the user's addresses from the server, so the
  // choices are the addresses actually saved there.
  const loading = useServerProfile();
  const [chosenId, setChosenId] = useState<string | undefined>(earlierChoice ?? undefined);
  const [errorText, setErrorText] = useState<string>();

  // The schedule comes from the first screen. Without it (for example when
  // this page is opened directly, or right after a pickup has been saved)
  // there is nothing to choose an address for.
  if (!schedule) return <Redirect href="/pickups" />;

  // The first address is chosen until the user picks another. The choice is
  // looked up again on every render because loading from the server can
  // replace the list.
  const selected = japanAddresses.find((address) => address.id === chosenId) ?? japanAddresses.at(0);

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
        nextLabel="Continue"
        nextIcon="arrow-right"
        errorText={errorText}
        onBack={() => router.back()}
        onNext={() => {
          if (!selected) {
            setErrorText('Add an address in Japan from Settings first.');
            return;
          }
          dispatch(pickupAddressChosen(selected.id));
          router.push('/delivery-address');
        }}
      />
    </RequireLogin>
  );
}
