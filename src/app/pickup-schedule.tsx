import { router } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import PickupScheduleScreen from '../screens/PickupScheduleScreen';
import { useAppDispatch, useAppSelector } from '../store';
import { scheduleSubmitted } from '../store/pickupSlice';

export default function PickupScheduleRoute() {
  const dispatch = useAppDispatch();
  const schedule = useAppSelector((state) => state.pickup.schedule);

  return (
    <RequireLogin>
      <PickupScheduleScreen
        initialValues={schedule ?? undefined}
        onBack={() => router.back()}
        onNext={(submitted) => {
          dispatch(scheduleSubmitted(submitted));
          // Next step of scheduling a pickup: list the package items.
          router.push('/items');
        }}
      />
    </RequireLogin>
  );
}
