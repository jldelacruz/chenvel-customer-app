import { router } from 'expo-router';
import { useStore } from 'react-redux';

import RequireLogin from '../components/RequireLogin';
import { useProfile } from '../hooks/useProfile';
import { useServerProfile } from '../hooks/useServerProfile';
import EmptyBoxOrderScreen from '../screens/EmptyBoxOrderScreen';
import { saveOrders } from '../storage/orders';
import { useAppDispatch, useAppSelector, type RootState } from '../store';
import { orderPlaced } from '../store/ordersSlice';
import type { EmptyBoxOrder, Order } from '../types';
import { newId } from '../utils/id';

export default function EmptyBoxOrderRoute() {
  const dispatch = useAppDispatch();
  const store = useStore<RootState>();
  const accountId = useAppSelector((state) => state.auth.userId ?? state.profile.userId);
  const { details, japanAddresses, philippineAddresses } = useProfile();
  // Opening the form loads the user's addresses from the server, so the
  // Philippine addresses offered for a COD order are the ones saved there.
  const loadingAddresses = useServerProfile();

  const handleSubmit = (form: EmptyBoxOrder) => {
    // The form only asks for what the app does not already know. Who is
    // ordering, their agent and company, and where in Japan the boxes go all
    // come from the logged-in user's saved profile.
    const order: Order = {
      ...form,
      id: newId(),
      status: 'LINED-UP',
      createdAt: new Date().toISOString(),
      customer: details
        ? {
            firstName: details.firstName,
            lastName: details.lastName,
            contactNumber: details.contactNumber,
          }
        : undefined,
      agentId: details?.agentId ?? null,
      companyId: details?.companyId ?? null,
      deliveryAddress: japanAddresses.at(0),
    };
    // Kept on the device only for now; sending it to the backend comes later.
    dispatch(orderPlaced(order));
    saveOrders(accountId, store.getState().orders.orders).catch((error) =>
      console.warn('Could not save the order on this device', error),
    );
    router.back();
  };

  return (
    <RequireLogin>
      <EmptyBoxOrderScreen
        philippineAddresses={philippineAddresses}
        loadingAddresses={loadingAddresses}
        onBack={() => router.back()}
        onSubmit={handleSubmit}
      />
    </RequireLogin>
  );
}
