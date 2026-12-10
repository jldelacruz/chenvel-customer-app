import EmptyState from '../components/EmptyState';
import ListCard, { type StatusTone } from '../components/ListCard';
import PrimaryButton from '../components/PrimaryButton';
import ScreenLayout from '../components/ScreenLayout';
import type { Pickup, PickupStatus } from '../types';
import { formatDate, formatTime } from '../utils/dateTime';

type Props = {
  pickups: readonly Pickup[];
  onBack: () => void;
  onOpenPickup: (pickup: Pickup) => void;
  onSchedule: () => void;
};

const STATUS_TONES: Record<PickupStatus, StatusTone> = {
  'NOT READY': 'warning',
  'LINED-UP': 'warning',
  Scheduled: 'info',
  'Picked-up': 'success',
};

/** "Dec 5, 2026 · 9:00 AM – 12:00 PM". */
function formatSchedule(pickup: Pickup): string {
  return `${formatDate(pickup.scheduledDate)} · ${formatTime(pickup.timeFrom)} – ${formatTime(pickup.timeTo)}`;
}

export default function PickupsScreen({ pickups, onBack, onOpenPickup, onSchedule }: Props) {
  return (
    <ScreenLayout
      title="Pickups"
      subtitle="Your scheduled pickups."
      onBack={onBack}
      footer={<PrimaryButton label="Schedule a Pickup" icon="calendar-plus" onPress={onSchedule} />}
    >
      {pickups.length === 0 ? (
        <EmptyState icon="truck-outline" message="No pickups yet. Schedule your first one below." />
      ) : (
        pickups.map((pickup) => (
          <ListCard
            key={pickup.id}
            icon="truck-outline"
            title={formatSchedule(pickup)}
            detail={`Regular: ${pickup.regularQty} · Half: ${pickup.halfQty}`}
            status={{ label: pickup.status.toUpperCase(), tone: STATUS_TONES[pickup.status] ?? 'warning' }}
            onPress={() => onOpenPickup(pickup)}
          />
        ))
      )}
    </ScreenLayout>
  );
}
