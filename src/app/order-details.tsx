import { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import OrderDetailsScreen from '../screens/OrderDetailsScreen';
import { loadOrders } from '../storage/orders';
import { useAppDispatch, useAppSelector } from '../store';
import { ordersLoaded } from '../store/ordersSlice';

// Opened from the Orders list as /order-details?id=... Everything shown
// comes from the order record saved on the device.
export default function OrderDetailsRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const dispatch = useAppDispatch();
  const accountId = useAppSelector((state) => state.auth.userId ?? state.profile.userId);
  const order = useAppSelector((state) => state.orders.orders.find((saved) => saved.id === id));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    // The orders are normally in the app already (the list loaded them);
    // reading them again covers opening this page directly.
    loadOrders(accountId).then((saved) => {
      if (cancelled) return;
      dispatch(ordersLoaded(saved));
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [accountId, dispatch]);

  return (
    <RequireLogin>
      <OrderDetailsScreen order={order} loading={loading} onBack={() => router.back()} />
    </RequireLogin>
  );
}
