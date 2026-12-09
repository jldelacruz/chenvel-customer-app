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
import type { Order, OrderStatus } from '../types';
import { japanAddressLines, philippineAddressLines } from '../utils/addressText';
import { formatDate, formatTime } from '../utils/dateTime';

type Props = {
  /** The order to show; undefined when it could not be found. */
  order: Order | undefined;
  /** True while the order is being read from the device. */
  loading?: boolean;
  onBack: () => void;
};

const STATUS_TONES: Record<OrderStatus, StatusTone> = {
  'LINED-UP': 'warning',
  Processing: 'info',
  'In Transit': 'info',
  Delivered: 'success',
};

const yesNo = (value: boolean) => (value ? 'Yes' : 'No');

export default function OrderDetailsScreen({ order, loading = false, onBack }: Props) {
  if (!order) {
    return (
      <ScreenLayout title="Order Details" subtitle="" onBack={onBack}>
        {loading ? (
          <ActivityIndicator style={styles.spinner} color={palette.primary} />
        ) : (
          <EmptyState
            icon="package-variant-closed"
            message="This order could not be found on this device."
          />
        )}
      </ScreenLayout>
    );
  }

  const customerName = [order.customer?.firstName, order.customer?.lastName]
    .filter(Boolean)
    .join(' ');

  return (
    <ScreenLayout
      title="Order Details"
      subtitle={`Delivery on ${formatDate(order.deliveryDate, { weekday: true })}`}
      onBack={onBack}
    >
      <DetailStatus label={order.status} tone={STATUS_TONES[order.status] ?? 'warning'} />

      <DetailSection title="Delivery">
        <DetailRow label="Date" value={formatDate(order.deliveryDate, { weekday: true })} />
        <DetailRow
          label="Time"
          value={`${formatTime(order.timeFrom)} – ${formatTime(order.timeTo)}`}
        />
        <DetailRow label="Regular boxes" value={String(order.regularQty)} />
        <DetailRow label="Half boxes" value={String(order.halfQty)} />
        <DetailRow label="COD" value={yesNo(order.cod)} />
        <DetailRow label="Genkan" value={yesNo(order.genkan)} />
      </DetailSection>

      {order.deliveryAddress ? (
        <DetailSection title="Delivery address (Japan)">
          <DetailAddress {...japanAddressLines(order.deliveryAddress)} />
        </DetailSection>
      ) : null}

      {/* Only a COD order has a Philippine address. */}
      {order.cod && order.codAddress ? (
        <DetailSection title="Philippine address (COD)">
          <DetailAddress {...philippineAddressLines(order.codAddress)} />
        </DetailSection>
      ) : null}

      {customerName || order.customer?.contactNumber ? (
        <DetailSection title="Ordered by">
          {customerName ? <DetailRow label="Name" value={customerName} /> : null}
          {order.customer?.contactNumber ? (
            <DetailRow label="Contact number" value={order.customer.contactNumber} />
          ) : null}
        </DetailSection>
      ) : null}

      {order.note ? (
        <DetailSection title="Note">
          <DetailText>{order.note}</DetailText>
        </DetailSection>
      ) : null}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  spinner: {
    marginTop: 24,
  },
});
