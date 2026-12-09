import { useEffect } from 'react';
import { router } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import OrdersScreen from '../screens/OrdersScreen';
import { loadOrders } from '../storage/orders';
import { useAppDispatch, useAppSelector } from '../store';
import { ordersLoaded } from '../store/ordersSlice';

export default function OrdersRoute() {
  const dispatch = useAppDispatch();
  const orders = useAppSelector((state) => state.orders.orders);
  const accountId = useAppSelector((state) => state.auth.userId ?? state.profile.userId);

  // The list is the orders saved on this device for the logged-in account.
  useEffect(() => {
    let cancelled = false;
    loadOrders(accountId).then((saved) => {
      if (!cancelled) dispatch(ordersLoaded(saved));
    });
    return () => {
      cancelled = true;
    };
  }, [accountId, dispatch]);

  return (
    <RequireLogin>
      <OrdersScreen
        orders={orders}
        onBack={() => router.back()}
        onOpenOrder={(order) =>
          router.push({ pathname: '/order-details', params: { id: order.id } })
        }
        onOrderBox={() => router.push('/empty-box-order')}
      />
    </RequireLogin>
  );
}
