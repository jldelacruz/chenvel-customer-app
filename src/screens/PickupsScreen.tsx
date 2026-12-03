import { ScrollView, StyleSheet, View } from 'react-native';
import { Icon, IconButton, Text, TouchableRipple } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import PrimaryButton from '../components/PrimaryButton';
import type { Pickup } from '../data/pickups';
import { fonts, palette } from '../theme';

type Props = {
  pickups: readonly Pickup[];
  onBack: () => void;
  onOpenPickup: (pickup: Pickup) => void;
  onSchedule: () => void;
};

/** "2026-12-05" -> "Dec 5, 2026". */
function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/** "14:30" -> "2:30 PM". */
function formatTime(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours < 12 ? 'AM' : 'PM';
  return `${hours % 12 === 0 ? 12 : hours % 12}:${String(minutes).padStart(2, '0')} ${period}`;
}

/** "Dec 5, 2026 · 9:00 AM – 12:00 PM". */
function formatSchedule(pickup: Pickup): string {
  return `${formatDate(pickup.scheduledDate)} · ${formatTime(pickup.timeFrom)} – ${formatTime(pickup.timeTo)}`;
}

export default function PickupsScreen({ pickups, onBack, onOpenPickup, onSchedule }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <View style={styles.inner}>
          <IconButton
            icon="arrow-left"
            size={22}
            iconColor={palette.ink}
            onPress={onBack}
            accessibilityLabel="Back"
            style={styles.backButton}
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.inner}>
          <Text style={styles.title}>Pickups</Text>
          <Text style={styles.subtitle}>Your scheduled pickups.</Text>

          {pickups.length === 0 ? (
            <View style={styles.empty}>
              <Icon source="truck-outline" size={40} color={palette.border} />
              <Text style={styles.emptyText}>No pickups yet. Schedule your first one below.</Text>
            </View>
          ) : (
            pickups.map((pickup) => (
              <TouchableRipple
                key={pickup.id}
                onPress={() => onOpenPickup(pickup)}
                borderless
                style={styles.card}
                rippleColor="rgba(26, 86, 219, 0.12)"
                accessibilityRole="button"
                accessibilityLabel={`${formatSchedule(pickup)}, Regular ${pickup.regularQty}, Half ${pickup.halfQty}`}
              >
                <View style={styles.cardContent}>
                  <View style={styles.cardIcon}>
                    <Icon source="calendar-clock-outline" size={20} color={palette.primary} />
                  </View>
                  <View style={styles.cardText}>
                    <Text style={styles.cardSchedule}>{formatSchedule(pickup)}</Text>
                    <Text style={styles.cardQuantities}>
                      Regular: {pickup.regularQty} · Half: {pickup.halfQty}
                    </Text>
                  </View>
                  <Icon source="chevron-right" size={20} color={palette.muted} />
                </View>
              </TouchableRipple>
            ))
          )}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View style={styles.inner}>
          <PrimaryButton label="Schedule" icon="calendar-plus" onPress={onSchedule} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background,
  },
  topBar: {
    paddingHorizontal: 24,
    paddingBottom: 4,
    alignItems: 'center',
  },
  backButton: {
    alignSelf: 'flex-start',
    margin: 0,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 14,
  },
  scroll: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    maxWidth: 480,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 28,
    lineHeight: 36,
    letterSpacing: -0.5,
    color: palette.ink,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: palette.muted,
    marginTop: 8,
    marginBottom: 24,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 28,
    gap: 12,
  },
  emptyText: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: palette.muted,
    textAlign: 'center',
  },
  // A smaller version of the Home screen cards.
  card: {
    borderRadius: 14,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.border,
    marginBottom: 8,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  cardIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: palette.tint,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cardText: {
    flex: 1,
  },
  cardSchedule: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: palette.ink,
  },
  cardQuantities: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: palette.muted,
    marginTop: 2,
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 12,
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderTopWidth: 1,
    borderTopColor: palette.border,
  },
});
