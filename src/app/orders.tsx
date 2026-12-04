import { router } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import OrdersScreen from '../screens/OrdersScreen';
import { useAppSelector } from '../store';

export default function OrdersRoute() {
  const orders = useAppSelector((state) => state.orders.orders);

  return (
    <RequireLogin>
      <OrdersScreen
        orders={orders}
        onBack={() => router.back()}
        // An order details screen will be added later.
        onOpenOrder={() => {}}
        onOrderBox={() => router.push('/empty-box-order')}
      />
    </RequireLogin>
  );
}
