import { StyleSheet } from 'react-native';
import { ActivityIndicator, Button, Text } from 'react-native-paper';

import EmptyState from '../components/EmptyState';
import ListCard from '../components/ListCard';
import PrimaryButton from '../components/PrimaryButton';
import ScreenLayout from '../components/ScreenLayout';
import { fonts, palette } from '../theme';
import type { BoxSize, Pickup, PickupBox } from '../types';
import { formatDate, formatTime } from '../utils/dateTime';

type Props = {
  /** The pickup whose boxes are shown; undefined when it could not be found. */
  pickup: Pickup | undefined;
  /** The boxes of this pickup, in box order. */
  boxes: readonly PickupBox[];
  /** True while the pickup and its boxes are being read from the device. */
  loading?: boolean;
  onBack: () => void;
  /** Opens the Package Items form of a box. */
  onOpenBox: (box: PickupBox) => void;
  /** Opens the read-only details of the whole pickup. */
  onViewDetails: () => void;
  /**
   * Called by the Ready for Pickup button. The button can only be pressed
   * while the pickup is still NOT READY; after that it is disabled and
   * shows the pickup's status.
   */
  onReady: () => void;
  /** True while the pickup is being sent to the server. */
  submitting?: boolean;
  /** Shown in red above the button. */
  errorText?: string;
};

/** How a box size is written on the cards. */
const SIZE_LABELS: Record<BoxSize, string> = { Regular: 'REG', Half: 'HALF' };

/** City names come with their province: "ALCANTARA (CEBU)" -> "ALCANTARA". */
const cityOnly = (city: string) => city.replace(/\s*\([^)]*\)\s*$/, '') || city;

const itemCount = (count: number) => (count === 1 ? '1 item' : `${count} items`);

// Shown when the user taps a pickup they scheduled: one card per box, saying
// which size it is, whether its items are done, and how many are listed.
// Tapping a card opens that box's Package Items form.
export default function PickupBoxesScreen({
  pickup,
  boxes,
  loading = false,
  onBack,
  onOpenBox,
  onViewDetails,
  onReady,
  submitting = false,
  errorText,
}: Props) {
  if (!pickup) {
    return (
      <ScreenLayout title="Pickup Boxes" subtitle="" onBack={onBack}>
        {loading ? (
          <ActivityIndicator style={styles.spinner} color={palette.primary} />
        ) : (
          <EmptyState icon="truck-outline" message="This pickup could not be found on this device." />
        )}
      </ScreenLayout>
    );
  }

  return (
    <ScreenLayout
      title="Pickup Boxes"
      subtitle={`${formatDate(pickup.scheduledDate, { weekday: true })} · ${formatTime(pickup.timeFrom)} – ${formatTime(pickup.timeTo)}. Tap a box to list its items.`}
      onBack={onBack}
      footer={
        pickup.status === 'NOT READY' ? (
          <>
            {errorText ? <Text style={styles.error}>{errorText}</Text> : null}
            <PrimaryButton
              label="Ready for Pickup"
              icon="truck-check-outline"
              iconPosition="right"
              loading={submitting}
              onPress={onReady}
            />
          </>
        ) : (
          // Once the pickup has been sent the button stays, greyed out, and
          // says where the pickup is now (LINED-UP right after sending).
          <PrimaryButton
            label={pickup.status.toUpperCase()}
            icon="truck-check-outline"
            iconPosition="right"
            disabled
            onPress={() => {}}
          />
        )
      }
    >
      <Button
        mode="text"
        icon="information-outline"
        onPress={onViewDetails}
        style={styles.details}
        labelStyle={styles.detailsLabel}
      >
        View pickup details
      </Button>

      {boxes.length === 0 && !loading ? (
        <EmptyState icon="package-variant-closed" message="This pickup has no boxes." />
      ) : (
        boxes.map((box) => (
          <ListCard
            key={box.id}
            icon={box.size === 'Half' ? 'package-variant' : 'package-variant-closed'}
            title={`Box ${box.boxNumber} · ${SIZE_LABELS[box.size] ?? box.size}`}
            detail={itemCount(box.items.length)}
            // Where the box is delivered: the city of its destination.
            extraDetail={box.deliveryAddress ? cityOnly(box.deliveryAddress.city) : undefined}
            status={
              box.status === 'DONE'
                ? { label: 'DONE', tone: 'success' }
                : { label: 'PREPARING', tone: 'warning' }
            }
            onPress={() => onOpenBox(box)}
          />
        ))
      )}

      {loading ? <ActivityIndicator style={styles.spinner} color={palette.primary} /> : null}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  spinner: {
    marginTop: 24,
  },
  error: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: palette.error,
    textAlign: 'center',
    marginBottom: 10,
  },
  details: {
    alignSelf: 'flex-start',
    marginLeft: -8,
    marginBottom: 12,
  },
  detailsLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
  },
});
