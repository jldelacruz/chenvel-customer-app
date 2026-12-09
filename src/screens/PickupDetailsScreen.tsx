import { StyleSheet, View } from 'react-native';
import { ActivityIndicator, Text } from 'react-native-paper';

import {
  DetailAddress,
  DetailRow,
  DetailSection,
  DetailStatus,
  DetailText,
} from '../components/Details';
import EmptyState from '../components/EmptyState';
import type { StatusTone } from '../components/ListCard';
import ScreenLayout from '../components/ScreenLayout';
import { fonts, palette } from '../theme';
import type { Pickup, PickupBox, PickupItem, PickupStatus } from '../types';
import { japanAddressLines, philippineAddressLines } from '../utils/addressText';
import { formatDate, formatTime } from '../utils/dateTime';

type Props = {
  /** The pickup to show; undefined when it could not be found. */
  pickup: Pickup | undefined;
  /** The boxes of this pickup with their items, in box order. */
  boxes: readonly PickupBox[];
  /** True while the pickup and its boxes are being read from the device. */
  loading?: boolean;
  onBack: () => void;
};

const STATUS_TONES: Record<PickupStatus, StatusTone> = {
  'LINED-UP': 'warning',
  Scheduled: 'info',
  'Picked-up': 'success',
};

function ItemRows({ items }: { items: readonly PickupItem[] }) {
  if (items.length === 0) return <Text style={styles.muted}>No items listed.</Text>;
  return (
    <>
      {items.map((item) => (
        <View key={item.name} style={styles.itemRow}>
          <Text style={styles.itemName}>{item.name}</Text>
          <Text style={styles.itemQuantity}>× {item.quantity}</Text>
        </View>
      ))}
    </>
  );
}

export default function PickupDetailsScreen({ pickup, boxes, loading = false, onBack }: Props) {
  if (!pickup) {
    return (
      <ScreenLayout title="Pickup Details" subtitle="" onBack={onBack}>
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
      title="Pickup Details"
      subtitle={`Scheduled for ${formatDate(pickup.scheduledDate, { weekday: true })}`}
      onBack={onBack}
    >
      <DetailStatus label={pickup.status} tone={STATUS_TONES[pickup.status] ?? 'warning'} />

      <DetailSection title="Schedule">
        <DetailRow label="Date" value={formatDate(pickup.scheduledDate, { weekday: true })} />
        <DetailRow
          label="Time"
          value={`${formatTime(pickup.timeFrom)} – ${formatTime(pickup.timeTo)}`}
        />
        <DetailRow label="Regular boxes" value={String(pickup.regularQty)} />
        <DetailRow label="Half boxes" value={String(pickup.halfQty)} />
      </DetailSection>

      {pickup.address ? (
        <DetailSection title="Pickup address (Japan)">
          <DetailAddress {...japanAddressLines(pickup.address)} />
        </DetailSection>
      ) : null}

      {pickup.deliveryAddress ? (
        <DetailSection title="Delivery address (Philippines)">
          <DetailAddress {...philippineAddressLines(pickup.deliveryAddress)} />
        </DetailSection>
      ) : null}

      {pickup.note ? (
        <DetailSection title="Note">
          <DetailText>{pickup.note}</DetailText>
        </DetailSection>
      ) : null}

      {boxes.map((box) => (
        <DetailSection key={box.id} title={`Box ${box.boxNumber} · ${box.size}`}>
          <ItemRows items={box.items} />
        </DetailSection>
      ))}

      {/* Pickups saved before items were listed per box keep one list. */}
      {boxes.length === 0 && pickup.items?.length ? (
        <DetailSection title="Items">
          <ItemRows items={pickup.items} />
        </DetailSection>
      ) : null}

      {loading ? <ActivityIndicator style={styles.spinner} color={palette.primary} /> : null}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  itemName: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: palette.ink,
  },
  itemQuantity: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: palette.primary,
  },
  muted: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: palette.muted,
  },
  spinner: {
    marginTop: 24,
  },
});
