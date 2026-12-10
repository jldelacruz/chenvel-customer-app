import { router } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import { usePickups } from '../hooks/usePickups';
import PickupsScreen from '../screens/PickupsScreen';

export default function PickupsRoute() {
  // The list is the pickups saved on this device for the logged-in account.
  const { pickups } = usePickups();

  return (
    <RequireLogin>
      <PickupsScreen
        pickups={pickups}
        onBack={() => router.back()}
        // Tapping a pickup shows its boxes, where the items are listed.
        onOpenPickup={(pickup) =>
          router.push({ pathname: '/pickup-boxes', params: { id: pickup.id } })
        }
        onSchedule={() => router.push('/pickup-schedule')}
      />
    </RequireLogin>
  );
}
