import { router } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import ItemsScreen from '../screens/ItemsScreen';
import { useAppDispatch, useAppSelector } from '../store';
import { itemAdded, itemRemoved } from '../store/pickupSlice';

// No item list has been wired up from the backend yet, so the combobox has no
// suggestions and accepts typed names. Pass the fetched names here once an
// endpoint is chosen.
const ITEM_OPTIONS: readonly string[] = [];

export default function ItemsRoute() {
  const dispatch = useAppDispatch();
  const items = useAppSelector((state) => state.pickup.items);

  return (
    <RequireLogin>
      <ItemsScreen
        items={items}
        itemOptions={ITEM_OPTIONS}
        onBack={() => router.back()}
        onAddItem={(item) => dispatch(itemAdded(item))}
        onRemoveItem={(name) => dispatch(itemRemoved(name))}
        // The screen after Items will be added later.
        onContinue={() => {}}
      />
    </RequireLogin>
  );
}
