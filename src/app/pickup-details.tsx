import { router, useLocalSearchParams } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import { usePickups } from '../hooks/usePickups';
import PickupDetailsScreen from '../screens/PickupDetailsScreen';

// Opened from the Pickup Boxes screen as /pickup-details?id=... Everything
// shown comes from the pickup record on the device. The boxes and their
// items are shown on the Pickup Boxes screen instead.
export default function PickupDetailsRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { pickups, loading } = usePickups();
  const pickup = pickups.find((saved) => saved.id === id);

  return (
    <RequireLogin>
      <PickupDetailsScreen
        pickup={pickup}
        loading={loading}
        onBack={() => router.back()}
      />
    </RequireLogin>
  );
}
