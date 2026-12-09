import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { fonts, palette } from '../theme';
import type { StatusTone } from './ListCard';

// The building blocks of the read-only details screens (a pickup, an order).

/** A titled white card. */
export function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

/** One "label ... value" line inside a card. */
export function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

/** Two lines of text for an address: where it is, then the details. */
export function DetailAddress({ title, detail }: { title: string; detail: string }) {
  return (
    <>
      <Text style={styles.addressTitle}>{title}</Text>
      {detail ? <Text style={styles.addressDetail}>{detail}</Text> : null}
    </>
  );
}

/** A paragraph of plain text inside a card, such as a note. */
export function DetailText({ children }: { children: string }) {
  return <Text style={styles.text}>{children}</Text>;
}

const TONE_COLORS: Record<StatusTone, { text: string; background: string }> = {
  warning: { text: palette.warning, background: palette.warningTint },
  info: { text: palette.primary, background: palette.tint },
  success: { text: palette.success, background: palette.successTint },
};

/** The coloured status pill shown at the top of a details screen. */
export function DetailStatus({ label, tone }: { label: string; tone: StatusTone }) {
  const colors = TONE_COLORS[tone];
  return (
    <View style={[styles.status, { backgroundColor: colors.background }]}>
      <Text style={[styles.statusText, { color: colors.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  status: {
    alignSelf: 'flex-start',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusText: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
  },
  section: {
    marginTop: 18,
  },
  sectionTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: palette.muted,
    marginBottom: 8,
  },
  card: {
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  rowLabel: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: palette.muted,
  },
  rowValue: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: palette.ink,
    textAlign: 'right',
  },
  addressTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: palette.ink,
  },
  addressDetail: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: palette.muted,
  },
  text: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: palette.ink,
  },
});
