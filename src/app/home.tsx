import { router } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import HomeScreen from '../screens/HomeScreen';
import { useAppSelector } from '../store';

export default function HomeRoute() {
  const firstName = useAppSelector((state) => state.profile.details?.firstName);

  return (
    <RequireLogin>
      <HomeScreen
        firstName={firstName}
        onOpenOrders={() => router.push('/orders')}
        onOpenPickups={() => router.push('/pickups')}
        onOpenSettings={() => router.push('/settings')}
      />
    </RequireLogin>
  );
}
