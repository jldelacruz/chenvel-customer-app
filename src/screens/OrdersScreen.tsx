import EmptyState from '../components/EmptyState';
import ListCard, { type StatusTone } from '../components/ListCard';
import PrimaryButton from '../components/PrimaryButton';
import ScreenLayout from '../components/ScreenLayout';
import type { Order, OrderStatus } from '../types';
import { formatDate, formatTime } from '../utils/dateTime';

type Props = {
  orders: readonly Order[];
  onBack: () => void;
  onOpenOrder: (order: Order) => void;
  onOrderBox: () => void;
};

const STATUS_TONES: Record<OrderStatus, StatusTone> = {
  'LINED-UP': 'warning',
  Processing: 'info',
  'In Transit': 'info',
  Delivered: 'success',
};

export default function OrdersScreen({ orders, onBack, onOpenOrder, onOrderBox }: Props) {
  return (
    <ScreenLayout
      title="Orders"
      subtitle="Your orders and their delivery."
      onBack={onBack}
      footer={
        <PrimaryButton label="Order a box" icon="package-variant-closed-plus" onPress={onOrderBox} />
      }
    >
      {orders.length === 0 ? (
        <EmptyState icon="package-variant-closed" message="No orders yet. Order your first box below." />
      ) : (
        orders.map((order) => (
          <ListCard
            key={order.id}
            icon="package-variant-closed"
            title={`${formatDate(order.deliveryDate)} · ${formatTime(order.timeFrom)} – ${formatTime(order.timeTo)}`}
            detail={`Regular: ${order.regularQty} · Half: ${order.halfQty}`}
            status={{ label: order.status, tone: STATUS_TONES[order.status] ?? 'warning' }}
            onPress={() => onOpenOrder(order)}
          />
        ))
      )}
    </ScreenLayout>
  );
}
