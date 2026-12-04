import { StyleSheet, View } from 'react-native';
import { Icon, Switch, Text, TouchableRipple } from 'react-native-paper';

import { fonts, palette } from '../theme';

type Props = {
  label: string;
  icon: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
};

// A yes/no form field: a row styled like the text fields, with a switch at
// the end. Pressing anywhere on the row flips the switch.
export default function SwitchField({ label, icon, value, onValueChange }: Props) {
  return (
    <TouchableRipple
      onPress={() => onValueChange(!value)}
      borderless
      style={styles.field}
      rippleColor={palette.ripple}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
    >
      <View style={styles.content}>
        <Icon source={icon} size={24} color={palette.muted} />
        <Text style={styles.label}>{label}</Text>
        {/* The row is the control; the switch itself only shows the state. */}
        <View pointerEvents="none">
          <Switch value={value} color={palette.primary} tabIndex={-1} />
        </View>
      </View>
    </TouchableRipple>
  );
}

const styles = StyleSheet.create({
  field: {
    borderRadius: 14,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.border,
    // The text fields reserve 6px above their box for the floating label.
    marginTop: 6,
    marginBottom: 14,
  },
  content: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 14,
    paddingRight: 12,
    gap: 14,
  },
  label: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 15,
    lineHeight: 22,
    color: palette.ink,
  },
});
