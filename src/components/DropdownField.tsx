import { useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Menu } from 'react-native-paper';

import { fonts, palette, shadows } from '../theme';
import PickerField from './PickerField';

export type DropdownOption = {
  /** What is stored when this option is chosen. */
  value: string;
  /** What the user sees. */
  label: string;
};

type Props = {
  label: string;
  icon?: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly DropdownOption[];
  /** Whether the list of options is showing. The parent owns this so that it
   *  can keep only one dropdown open at a time. */
  open: boolean;
  onToggle: () => void;
  errorText?: string;
  style?: StyleProp<ViewStyle>;
};

// A pick-only dropdown for a short, fixed list: pressing the field shows the
// options in a menu that floats over the form (it does not push the fields
// below it down), and nothing can be typed. Pressing outside the menu closes
// it. For long or searchable lists use SelectField or FullScreenSelect.
export default function DropdownField({
  label,
  icon,
  value,
  onChange,
  options,
  open,
  onToggle,
  errorText,
  style,
}: Props) {
  // The menu is made as wide as the field it belongs to.
  const [fieldWidth, setFieldWidth] = useState<number>();
  const selected = options.find((option) => option.value === value);

  return (
    <View
      style={[styles.container, style]}
      onLayout={(event) => setFieldWidth(event.nativeEvent.layout.width)}
    >
      <Menu
        visible={open}
        // Only ever called while open, so toggling closes it.
        onDismiss={onToggle}
        anchorPosition="bottom"
        contentStyle={[styles.menu, fieldWidth ? { width: fieldWidth } : null]}
        anchor={
          <PickerField
            label={label}
            icon={icon}
            value={selected?.label ?? ''}
            errorText={errorText}
            onPress={onToggle}
            chevron={open ? 'chevron-up' : 'chevron-down'}
            style={styles.field}
          />
        }
      >
        {options.map((option) => {
          const isSelected = option.value === value;
          return (
            <Menu.Item
              key={option.value}
              title={option.label}
              onPress={() => {
                onChange(option.value);
                onToggle();
              }}
              trailingIcon={isSelected ? 'check' : undefined}
              style={[styles.option, isSelected && styles.optionSelected]}
              titleStyle={[styles.optionText, isSelected && styles.optionTextSelected]}
              accessibilityState={{ selected: isSelected }}
            />
          );
        })}
      </Menu>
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
  menu: {
    marginTop: 6,
    paddingVertical: 0,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 14,
    overflow: 'hidden',
    boxShadow: shadows.dropdown,
  },
  // Menu items are sized for a standalone menu by default; these let them
  // fill the field's width instead.
  option: {
    maxWidth: '100%',
    minWidth: 0,
    height: 44,
  },
  optionSelected: {
    backgroundColor: palette.tint,
  },
  optionText: {
    fontFamily: fonts.medium,
    fontSize: 15,
    color: palette.ink,
  },
  optionTextSelected: {
    fontFamily: fonts.semiBold,
    color: palette.primary,
  },
});
