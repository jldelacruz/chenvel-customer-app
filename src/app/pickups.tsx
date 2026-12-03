import { router } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import { DUMMY_PICKUPS } from '../data/pickups';
import PickupsScreen from '../screens/PickupsScreen';

export default function PickupsRoute() {
  return (
    <RequireLogin>
      <PickupsScreen
        pickups={DUMMY_PICKUPS}
        onBack={() => router.back()}
        // A pickup details screen will be added later.
        onOpenPickup={() => {}}
        onSchedule={() => router.push('/pickup-schedule')}
      />
    </RequireLogin>
  );
}
