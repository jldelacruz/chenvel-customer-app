import { router } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import PickupScheduleScreen from '../screens/PickupScheduleScreen';
import { useAppDispatch, useAppSelector } from '../store';
import { scheduleSubmitted } from '../store/pickupSlice';

// First step of scheduling a pickup. Nothing is saved here: the schedule is
// only held in the app until the user presses Finish on the Pickup Address
// screen, which saves the pickup. The items of each box are listed later,
// from the Pickup Boxes screen.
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
          router.push('/pickup-address');
        }}
      />
    </RequireLogin>
  );
}
