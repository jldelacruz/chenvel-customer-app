import { Redirect, router, useLocalSearchParams } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import ItemsScreen from '../screens/ItemsScreen';
import { useAppDispatch, useAppSelector } from '../store';
import { useGetInvoiceItemsQuery } from '../store/api';
import { itemAdded, itemRemoved } from '../store/pickupSlice';
import type { PickupItem } from '../types';
import { boxSizesOf, ordinal } from '../utils/boxes';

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

// Second step of scheduling a pickup, shown once per box: with 2 regular
// boxes and 1 half box this screen appears three times, as /items?box=1,
// /items?box=2 and /items?box=3, and the user lists what is inside each box.
// Nothing is saved here: the lists are held in the app until the user presses
// Finish on the Delivery Address screen.
export default function ItemsRoute() {
  const { box } = useLocalSearchParams<{ box?: string }>();
  const dispatch = useAppDispatch();
  const schedule = useAppSelector((state) => state.pickup.schedule);
  const boxItems = useAppSelector((state) => state.pickup.boxItems);
  const itemNames = useGetInvoiceItemsQuery();

  // The schedule comes from the screen before this one. Without it (for
  // example when this page is opened directly, or right after a pickup has
  // been saved) there are no boxes to list items for.
  if (!schedule) return <Redirect href="/pickups" />;

  const sizes = boxSizesOf(schedule);
  // The box number in the address starts at 1; anything else counts as the first box.
  const requested = Number(box);
  const boxNumber =
    Number.isInteger(requested) && requested >= 1 && requested <= sizes.length ? requested : 1;
  const index = boxNumber - 1;
  const size = sizes[index];
  if (!size) return <Redirect href="/pickup-schedule" />;

  const isLastBox = boxNumber === sizes.length;

  return (
    <RequireLogin>
      <ItemsScreen
        subtitle={`Please input the items of the ${ordinal(boxNumber)} box (${size}).`}
        progress={`Box ${boxNumber} of ${sizes.length}`}
        items={boxItems[index] ?? NO_BOX_ITEMS}
        itemOptions={itemNames.data ?? NO_ITEMS}
        itemOptionsLoading={itemNames.isFetching}
        itemOptionsError={
          itemNames.isError && !itemNames.isFetching ? itemListError(itemNames.error) : undefined
        }
        onRetryItemOptions={itemNames.refetch}
        onBack={() => router.back()}
        onAddItem={(item) => dispatch(itemAdded({ box: index, item }))}
        onRemoveItem={(name) => dispatch(itemRemoved({ box: index, name }))}
        onContinue={() =>
          isLastBox
            ? router.push('/pickup-address')
            : router.push({ pathname: '/items', params: { box: String(boxNumber + 1) } })
        }
      />
    </RequireLogin>
  );
}
