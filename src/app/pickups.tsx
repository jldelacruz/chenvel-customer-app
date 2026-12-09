import { useEffect } from 'react';
import { router } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import PickupsScreen from '../screens/PickupsScreen';
import { loadPickups } from '../storage/pickups';
import { useAppDispatch, useAppSelector } from '../store';
import { pickupsLoaded } from '../store/pickupSlice';

export default function PickupsRoute() {
  const dispatch = useAppDispatch();
  const pickups = useAppSelector((state) => state.pickup.saved);
  const accountId = useAppSelector((state) => state.auth.userId ?? state.profile.userId);

  // The list is the pickups saved on this device for the logged-in account.
  // The server cannot list a user's pickups yet (they carry no user id).
  useEffect(() => {
    let cancelled = false;
    loadPickups(accountId).then((saved) => {
      if (!cancelled) dispatch(pickupsLoaded(saved));
    });
    return () => {
      cancelled = true;
    };
  }, [accountId, dispatch]);

  return (
    <RequireLogin>
      <PickupsScreen
        pickups={pickups}
        onBack={() => router.back()}
        onOpenPickup={(pickup) =>
          router.push({ pathname: '/pickup-details', params: { id: pickup.id } })
        }
        onSchedule={() => router.push('/pickup-schedule')}
      />
    </RequireLogin>
  );
}
