import { StyleSheet, View } from 'react-native';
import { Icon, Text, TouchableRipple } from 'react-native-paper';

import { fonts, palette } from '../theme';

/** The colour family of a status badge. */
export type StatusTone = 'warning' | 'info' | 'success';

const TONE_COLORS: Record<StatusTone, { text: string; background: string }> = {
  warning: { text: palette.warning, background: palette.warningTint },
  info: { text: palette.primary, background: palette.tint },
  success: { text: palette.success, background: palette.successTint },
};

type Props = {
  icon: string;
  title: string;
  /** A quieter second line under the title. */
  detail?: string;
  /** A second quiet text under the detail, on the same line as the status badge. */
  extraDetail?: string;
  /** A small coloured badge under the text. */
  status?: { label: string; tone: StatusTone };
  /**
   * Makes the card one choice in a pick-one list: it shows a radio mark in
   * place of the chevron, and a highlighted border when it is the chosen one.
   */
  selected?: boolean;
  onPress: () => void;
};

// A compact pressable row for lists such as Pickups and Orders: an icon, a
// title with an optional detail line and status badge, and a chevron (or,
// in a pick-one list, a radio mark).
export default function ListCard({
  icon,
  title,
  detail,
  extraDetail,
  status,
  selected,
  onPress,
}: Props) {
  const tone = status ? TONE_COLORS[status.tone] : null;
  const selectable = selected !== undefined;

  return (
    <TouchableRipple
      onPress={onPress}
      borderless
      style={[styles.card, selected && styles.cardSelected]}
      rippleColor={palette.ripple}
      accessibilityRole={selectable ? 'radio' : 'button'}
      accessibilityState={selectable ? { checked: selected } : undefined}
      // The web build reads this form of the same information.
      aria-checked={selectable ? selected : undefined}
      accessibilityLabel={[title, detail, extraDetail, status?.label].filter(Boolean).join(', ')}
    >
      <View style={styles.content}>
        <View style={styles.icon}>
          <Icon source={icon} size={20} color={palette.primary} />
        </View>
        <View style={styles.text}>
          <Text style={styles.title}>{title}</Text>
          {detail ? <Text style={styles.detail}>{detail}</Text> : null}
          {extraDetail || (status && tone) ? (
            <View style={styles.statusRow}>
              {extraDetail ? <Text style={styles.extraDetail}>{extraDetail}</Text> : null}
              {status && tone ? (
                <View style={[styles.status, { backgroundColor: tone.background }]}>
                  <Text style={[styles.statusText, { color: tone.text }]}>{status.label}</Text>
                </View>
              ) : null}
            </View>
          ) : null}
        </View>
        {selectable ? (
          <Icon
            source={selected ? 'radiobox-marked' : 'radiobox-blank'}
            size={22}
            color={selected ? palette.primary : palette.muted}
          />
        ) : (
          <Icon source="chevron-right" size={20} color={palette.muted} />
        )}
      </View>
    </TouchableRipple>
  );
}

const styles = StyleSheet.create({
  // A smaller version of the Home screen cards.
  card: {
    borderRadius: 14,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.border,
    marginBottom: 8,
  },
  cardSelected: {
    borderColor: palette.primary,
    backgroundColor: palette.tint,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  icon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: palette.tint,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  text: {
    flex: 1,
  },
  title: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: palette.ink,
  },
  detail: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: palette.muted,
    marginTop: 2,
  },
  // The extra detail and the status badge side by side, centred on each other.
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    columnGap: 8,
    rowGap: 4,
    marginTop: 6,
  },
  extraDetail: {
    flexShrink: 1,
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: palette.muted,
  },
  status: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  statusText: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    lineHeight: 16,
  },
});
