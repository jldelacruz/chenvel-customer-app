import { router } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import ItemsScreen from '../screens/ItemsScreen';
import { useAppDispatch, useAppSelector } from '../store';
import { useGetInvoiceItemsQuery } from '../store/api';
import { itemAdded, itemRemoved } from '../store/pickupSlice';

const NO_ITEMS: readonly string[] = [];

/** Why the item names could not be fetched, in words for the user. */
function itemListError(error: unknown): string {
  const status = (error as { status?: unknown } | undefined)?.status;
  // 403: signed in, but this account has no permission for the item list.
  return status === 403
    ? 'Your account does not have access to the item list. You can still type an item.'
    : 'Could not load the item list. You can still type an item.';
}

export default function ItemsRoute() {
  const dispatch = useAppDispatch();
  const items = useAppSelector((state) => state.pickup.items);
  const itemNames = useGetInvoiceItemsQuery();

  return (
    <RequireLogin>
      <ItemsScreen
        items={items}
        itemOptions={itemNames.data ?? NO_ITEMS}
        itemOptionsLoading={itemNames.isFetching}
        itemOptionsError={
          itemNames.isError && !itemNames.isFetching ? itemListError(itemNames.error) : undefined
        }
        onRetryItemOptions={itemNames.refetch}
        onBack={() => router.back()}
        onAddItem={(item) => dispatch(itemAdded(item))}
        onRemoveItem={(name) => dispatch(itemRemoved(name))}
        // The screen after Items will be added later.
        onContinue={() => {}}
      />
    </RequireLogin>
  );
}
