import { router } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import EmptyBoxOrderScreen from '../screens/EmptyBoxOrderScreen';
import { useAppDispatch } from '../store';
import { orderPlaced } from '../store/ordersSlice';

export default function EmptyBoxOrderRoute() {
  const dispatch = useAppDispatch();

  return (
    <RequireLogin>
      <EmptyBoxOrderScreen
        onBack={() => router.back()}
        onSubmit={(order) => {
          // Sending the order to the backend will be added later. For now it
          // is added to the in-memory list, then the user returns to Orders.
          dispatch(orderPlaced(order));
          router.back();
        }}
      />
    </RequireLogin>
  );
}
