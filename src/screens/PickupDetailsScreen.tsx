import { StyleSheet } from 'react-native';
import { ActivityIndicator } from 'react-native-paper';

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
import { palette } from '../theme';
import type { Pickup, PickupStatus } from '../types';
import { japanAddressLines, philippineAddressLines } from '../utils/addressText';
import { formatDate, formatTime } from '../utils/dateTime';

type Props = {
  /** The pickup to show; undefined when it could not be found. */
  pickup: Pickup | undefined;
  /** True while the pickup is being read from the device. */
  loading?: boolean;
  onBack: () => void;
};

const STATUS_TONES: Record<PickupStatus, StatusTone> = {
  'NOT READY': 'warning',
  'LINED-UP': 'warning',
  Scheduled: 'info',
  'Picked-up': 'success',
};

export default function PickupDetailsScreen({ pickup, loading = false, onBack }: Props) {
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
      <DetailStatus label={pickup.status.toUpperCase()} tone={STATUS_TONES[pickup.status] ?? 'warning'} />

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

      {loading ? <ActivityIndicator style={styles.spinner} color={palette.primary} /> : null}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  spinner: {
    marginTop: 24,
  },
});
