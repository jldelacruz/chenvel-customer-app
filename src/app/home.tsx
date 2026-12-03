import { router } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import HomeScreen from '../screens/HomeScreen';
import { useAppSelector } from '../store';

export default function HomeRoute() {
  const firstName = useAppSelector((state) => state.signUp.details?.firstName);

  return (
    <RequireLogin>
      <HomeScreen
        firstName={firstName}
        // The Orders screen will be added later.
        onOpenOrders={() => {}}
        onOpenPickups={() => router.push('/pickups')}
      />
    </RequireLogin>
  );
}
