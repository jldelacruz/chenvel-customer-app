import { router } from 'expo-router';
import { Alert } from 'react-native';

import RequireLogin from '../components/RequireLogin';
import { useProfile } from '../hooks/useProfile';
import PickupScheduleScreen from '../screens/PickupScheduleScreen';
import { useAppDispatch, useAppSelector } from '../store';
import { useAddPickupMutation } from '../store/api';
import { scheduleSubmitted } from '../store/pickupSlice';
import type { PickupSchedule } from '../types';
import { toPickupRequest } from '../utils/pickupRequest';

export default function PickupScheduleRoute() {
  const dispatch = useAppDispatch();
  const schedule = useAppSelector((state) => state.pickup.schedule);
  const { details, japanAddresses } = useProfile();
  const [addPickup, { isLoading }] = useAddPickupMutation();

  const handleNext = async (submitted: PickupSchedule) => {
    const request = toPickupRequest(submitted, details, japanAddresses.at(0));
    console.log('Pickup request', JSON.stringify(request, null, 2));
    try {
      await addPickup(request).unwrap();
    } catch (error) {
      console.warn('Could not schedule the pickup', error);
      Alert.alert('Could not schedule your pickup', 'Please check your connection and try again.');
      return;
    }
    dispatch(scheduleSubmitted(submitted));
    // Next step of scheduling a pickup: list the package items.
    router.push('/items');
  };

  return (
    <RequireLogin>
      <PickupScheduleScreen
        initialValues={schedule ?? undefined}
        saving={isLoading}
        onBack={() => router.back()}
        onNext={handleNext}
      />
    </RequireLogin>
  );
}
