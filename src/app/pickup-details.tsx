import { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import PickupDetailsScreen from '../screens/PickupDetailsScreen';
import { loadPickupBoxes, loadPickups } from '../storage/pickups';
import { useAppDispatch, useAppSelector } from '../store';
import { pickupsLoaded } from '../store/pickupSlice';
import type { PickupBox } from '../types';

// Opened from the Pickups list as /pickup-details?id=... Everything shown
// comes from the device: the pickup record, and the separate box records
// that belong to it.
export default function PickupDetailsRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const dispatch = useAppDispatch();
  const accountId = useAppSelector((state) => state.auth.userId ?? state.profile.userId);
  const pickup = useAppSelector((state) => state.pickup.saved.find((saved) => saved.id === id));
  const [boxes, setBoxes] = useState<PickupBox[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    // The pickups are normally in the app already (the list loaded them);
    // reading them again covers opening this page directly.
    Promise.all([loadPickups(accountId), loadPickupBoxes(accountId)]).then(([saved, allBoxes]) => {
      if (cancelled) return;
      dispatch(pickupsLoaded(saved));
      setBoxes(
        allBoxes
          .filter((box) => box.pickupId === id)
          .sort((a, b) => a.boxNumber - b.boxNumber),
      );
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [accountId, id, dispatch]);

  return (
    <RequireLogin>
      <PickupDetailsScreen
        pickup={pickup}
        boxes={boxes}
        loading={loading}
        onBack={() => router.back()}
      />
    </RequireLogin>
  );
}
