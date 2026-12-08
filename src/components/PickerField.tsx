import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { TextInput } from 'react-native-paper';

import { palette } from '../theme';
import TextField from './TextField';

type Props = {
  label: string;
  icon?: string;
  /** The chosen value as shown to the user; empty when nothing is chosen. */
  value: string;
  placeholder?: string;
  errorText?: string;
  /** Red outline without an error message under the field. */
  invalid?: boolean;
  /** Hides the small arrow on the right; useful when the field is narrow. */
  hideChevron?: boolean;
  /** The icon used for that arrow; a down arrow unless set. */
  chevron?: string;
  /** Opens the picker (calendar, clock, ...). */
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
};

// Looks like the other form fields but cannot be typed in: pressing it opens
// a picker, and the chosen value is shown in the field.
export default function PickerField({
  label,
  icon,
  value,
  placeholder,
  errorText,
  invalid = false,
  hideChevron = false,
  chevron = 'chevron-down',
  onPress,
  style,
}: Props) {
  return (
    <View style={[styles.container, style]}>
      <TextField
        label={label}
        icon={icon}
        value={value}
        placeholder={placeholder}
        errorText={errorText}
        invalid={invalid}
        editable={false}
        // The press target below is the control; keep the read-only input
        // itself out of the Tab order.
        tabIndex={-1}
        containerStyle={styles.field}
        right={
          hideChevron ? undefined : (
            <TextInput.Icon icon={chevron} color={palette.muted} tabIndex={-1} />
          )
        }
      />
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={value ? `${label}: ${value}` : label}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 14,
  },
  field: {
    marginBottom: 0,
  },
});
