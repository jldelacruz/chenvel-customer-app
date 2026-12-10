import { router, useLocalSearchParams } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import { usePickups } from '../hooks/usePickups';
import { useProfile } from '../hooks/useProfile';
import { useServerProfile } from '../hooks/useServerProfile';
import ItemsScreen from '../screens/ItemsScreen';
import { useGetInvoiceItemsQuery } from '../store/api';
import type { PickupItem } from '../types';
import { philippineAddressLabel, philippineAddressLines } from '../utils/addressText';
import { ordinal } from '../utils/boxes';

const NO_ITEMS: readonly string[] = [];
const NO_BOX_ITEMS: readonly PickupItem[] = [];

/** Why the item names could not be fetched, in words for the user. */
function itemListError(error: unknown): string {
  const status = (error as { status?: unknown } | undefined)?.status;
  // 403: signed in, but this account has no permission for the item list.
  return status === 403
    ? 'Your account does not have access to the item list. You can still type an item.'
    : 'Could not load the item list. You can still type an item.';
}

// The Package Items form of ONE box of a saved pickup, opened from the Pickup
// Boxes screen as /items?boxId=... Every item added or removed is saved on
// the device straight away, and so is the delivery destination chosen for
// the box; pressing Done marks the box as DONE.
export default function ItemsRoute() {
  const { boxId } = useLocalSearchParams<{ boxId?: string }>();
  const {
    boxes,
    loading,
    addBoxItem,
    removeBoxItem,
    setBoxDeliveryAddress,
    markBoxDone,
    markBoxPreparing,
  } = usePickups();
  const { philippineAddresses } = useProfile();
  // Opening this screen loads the user's addresses from the server, so the
  // choices are the addresses actually saved there.
  const addressesLoading = useServerProfile();
  const itemNames = useGetInvoiceItemsQuery();

  const box = boxes.find((candidate) => candidate.id === boxId);

  // Which of the user's addresses is the box's destination. The box keeps a
  // copy of the address, and reloading the addresses from the server can
  // give them new ids, so the text is compared when the id is not found.
  const saved = box?.deliveryAddress;
  const chosen = saved
    ? (philippineAddresses.find((address) => address.id === saved.id) ??
      philippineAddresses.find(
        (address) => philippineAddressLabel(address) === philippineAddressLabel(saved),
      ))
    : undefined;

  return (
    <RequireLogin>
      <ItemsScreen
        subtitle={
          box
            ? `Please input the items of the ${ordinal(box.boxNumber)} box (${box.size}).`
            : loading
              ? ''
              : 'This box could not be found on this device.'
        }
        canEdit={box !== undefined}
        destinationChoices={philippineAddresses.map((address) => ({
          id: address.id,
          ...philippineAddressLines(address),
        }))}
        selectedDestinationId={chosen?.id}
        destinationsLoading={addressesLoading && philippineAddresses.length === 0}
        onSelectDestination={(id) => {
          const address = philippineAddresses.find((candidate) => candidate.id === id);
          if (box && address) setBoxDeliveryAddress(box.id, address);
        }}
        // The same form Settings uses; a new address is also saved on the server.
        onAddDestination={() => router.push('/edit-philippine-address')}
        items={box?.items ?? NO_BOX_ITEMS}
        itemOptions={itemNames.data ?? NO_ITEMS}
        itemOptionsLoading={itemNames.isFetching}
        itemOptionsError={
          itemNames.isError && !itemNames.isFetching ? itemListError(itemNames.error) : undefined
        }
        onRetryItemOptions={itemNames.refetch}
        onBack={() => router.back()}
        onAddItem={(item) => box && addBoxItem(box.id, item)}
        onRemoveItem={(name) => box && removeBoxItem(box.id, name)}
        done={box?.status === 'DONE'}
        // Stays on the form, so the user can change the box and press Done again.
        onSetPreparing={() => box && markBoxPreparing(box.id)}
        onDone={() => {
          if (!box) return;
          markBoxDone(box.id);
          router.back();
        }}
      />
    </RequireLogin>
  );
}
