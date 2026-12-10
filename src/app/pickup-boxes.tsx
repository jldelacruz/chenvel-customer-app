import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import { usePickups } from '../hooks/usePickups';
import { useProfile } from '../hooks/useProfile';
import PickupBoxesScreen from '../screens/PickupBoxesScreen';
import { useAddPickupMutation } from '../store/api';
import { toPickupRequest } from '../utils/pickupRequest';

// Opened from the Pickups list as /pickup-boxes?id=..., where id is the
// pickup's id. Everything shown comes from the device.
export default function PickupBoxesRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { pickups, boxes, loading, markPickupLinedUp } = usePickups();
  const { details } = useProfile();
  const [addPickup, { isLoading: submitting }] = useAddPickupMutation();
  const [errorText, setErrorText] = useState<string>();

  const pickup = pickups.find((saved) => saved.id === id);
  const pickupBoxes = boxes
    .filter((box) => box.pickupId === id)
    .sort((a, b) => a.boxNumber - b.boxNumber);

  // Ready for Pickup: this is when the pickup is sent to the server. Only
  // after the server accepts it does the pickup become LINED-UP on the
  // device. The items of the boxes are not sent; the server's pickup has no
  // fields for them.
  const handleReady = async () => {
    if (!pickup || submitting) return;
    const notDone = pickupBoxes.filter((box) => box.status !== 'DONE').length;
    if (notDone > 0) {
      setErrorText(
        notDone === 1
          ? '1 box is still PREPARING. Add its items and press Done first.'
          : `${notDone} boxes are still PREPARING. Add their items and press Done first.`,
      );
      return;
    }
    setErrorText(undefined);
    try {
      await addPickup(
        toPickupRequest(
          {
            date: pickup.scheduledDate,
            timeFrom: pickup.timeFrom,
            timeTo: pickup.timeTo,
            regularQty: pickup.regularQty,
            halfQty: pickup.halfQty,
            note: pickup.note,
          },
          details,
          pickup.address,
        ),
      ).unwrap();
    } catch (error) {
      console.warn('Could not send the pickup', error);
      setErrorText('Could not send your pickup. Please check your connection and try again.');
      return;
    }
    markPickupLinedUp(pickup.id);
  };

  return (
    <RequireLogin>
      <PickupBoxesScreen
        pickup={pickup}
        boxes={pickupBoxes}
        loading={loading}
        onBack={() => router.back()}
        onOpenBox={(box) => router.push({ pathname: '/items', params: { boxId: box.id } })}
        onViewDetails={() =>
          router.push({ pathname: '/pickup-details', params: { id: String(id ?? '') } })
        }
        onReady={handleReady}
        submitting={submitting}
        errorText={errorText}
      />
    </RequireLogin>
  );
}
