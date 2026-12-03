import { useContext, useEffect, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { ActivityIndicator, Icon, Text, TextInput } from 'react-native-paper';

import { fonts, palette } from '../theme';
import { ScrollToFieldContext, type ViewHandle } from './FormScreen';
import TextField, { STAY_FOCUSED_ON_SUBMIT, type FocusHandle } from './TextField';

type Props = {
  label: string;
  icon?: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  /**
   * true: a combobox. The user can type to filter the options, and may also
   * keep a value that is not in the list.
   * false: a plain dropdown. The user can only pick one of the options.
   */
  searchable?: boolean;
  placeholder?: string;
  errorText?: string;
  /** Shows a spinner in the field while the options are being fetched. */
  loading?: boolean;
  /** When set, shows a refresh icon in the field that calls this (for a failed fetch). */
  onRetry?: () => void;
  /** Red outline without an error message under the field. */
  invalid?: boolean;
  /** Where the options open; "above" suits a field at the bottom of the screen. */
  listPlacement?: 'below' | 'above';
  /** Called when the keyboard's enter/done key is pressed. */
  onSubmitEditing?: () => void;
  /** Lets a parent move focus into the field. */
  inputRef?: React.RefObject<FocusHandle | null>;
  style?: StyleProp<ViewStyle>;
};

// On web, pressing the mouse on the list would normally take focus away from
// the input, which closes the list before a slower click has finished and so
// loses the selection. Cancelling the mousedown keeps focus in the input.
const KEEP_INPUT_FOCUSED =
  Platform.OS === 'web'
    ? ({ onMouseDown: (event: { preventDefault: () => void }) => event.preventDefault() } as object)
    : null;

export default function SelectField({
  label,
  icon,
  value,
  onChange,
  options,
  searchable = true,
  placeholder,
  errorText,
  loading = false,
  onRetry,
  invalid = false,
  listPlacement = 'below',
  onSubmitEditing,
  inputRef: parentInputRef,
  style,
}: Props) {
  const [open, setOpen] = useState(false);
  const ownInputRef = useRef<FocusHandle | null>(null);
  const inputRef = parentInputRef ?? ownInputRef;
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelClose = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  useEffect(() => cancelClose, []);

  // When the list opens, bring this field to the top so its options are not
  // hidden behind the keyboard.
  const scrollToField = useContext(ScrollToFieldContext);
  const containerRef = useRef<ViewHandle>(null);
  useEffect(() => {
    if (open) scrollToField(containerRef.current);
  }, [open, scrollToField]);

  // Show everything until the user types something that isn't already an exact option.
  const query = value.trim().toLowerCase();
  const isExactOption = options.some((option) => option.toLowerCase() === query);
  const visibleOptions =
    !searchable || !query || isExactOption
      ? options
      : options.filter((option) => option.toLowerCase().includes(query));
  const showList = open && visibleOptions.length > 0;

  const select = (option: string) => {
    cancelClose();
    onChange(option);
    setOpen(false);
  };

  const toggle = () => {
    cancelClose();
    if (open) {
      setOpen(false);
    } else if (searchable) {
      inputRef.current?.focus();
      setOpen(true);
    } else {
      setOpen(true);
    }
  };

  // On web the input blurs before a click on an option registers, so closing
  // is delayed briefly to let that click land.
  const handleBlur = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpen(false), 200);
  };

  const list = showList ? (
    <View
      style={[styles.list, listPlacement === 'above' ? styles.listAbove : styles.listBelow]}
      {...KEEP_INPUT_FOCUSED}
    >
      {/* Browsers make scrollable areas a Tab stop; tabIndex -1 opts this one out. */}
      <ScrollView nestedScrollEnabled keyboardShouldPersistTaps="handled" tabIndex={-1}>
        {visibleOptions.map((option) => {
          const selected = option === value;
          return (
            <Pressable
              key={option}
              // Kept out of the Tab order so Tab moves to the next field
              // instead of stepping through every option.
              tabIndex={-1}
              onPress={() => select(option)}
              style={({ pressed }) => [styles.option, (pressed || selected) && styles.optionActive]}
            >
              <Text style={[styles.optionText, selected && styles.optionTextSelected]}>
                {option}
              </Text>
              {selected ? <Icon source="check" size={18} color={palette.primary} /> : null}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  ) : null;

  return (
    <View ref={containerRef} style={[styles.container, style]} collapsable={false}>
      {listPlacement === 'above' ? list : null}
      <View>
        <TextField
          inputRef={inputRef}
          label={label}
          icon={icon}
          value={value}
          placeholder={placeholder}
          errorText={errorText}
          invalid={invalid}
          onSubmitEditing={onSubmitEditing}
          {...(onSubmitEditing ? STAY_FOCUSED_ON_SUBMIT : null)}
          containerStyle={styles.fieldContainer}
          editable={searchable}
          onChangeText={(text) => {
            onChange(text);
            setOpen(true);
          }}
          onFocus={() => {
            cancelClose();
            setOpen(true);
          }}
          onBlur={handleBlur}
          autoCorrect={false}
          right={
            loading ? (
              <TextInput.Icon
                icon={() => <ActivityIndicator size={18} color={palette.primary} />}
                forceTextInputFocus={false}
                tabIndex={-1}
                accessibilityLabel="Loading options"
              />
            ) : onRetry ? (
              <TextInput.Icon
                icon="refresh"
                color={palette.muted}
                onPress={onRetry}
                forceTextInputFocus={false}
                accessibilityLabel="Try again"
              />
            ) : options.length > 0 ? (
              <TextInput.Icon
                icon={showList ? 'chevron-up' : 'chevron-down'}
                color={palette.muted}
                onPress={toggle}
                forceTextInputFocus={false}
                tabIndex={-1}
              />
            ) : undefined
          }
        />
        {!searchable ? (
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={toggle}
            accessibilityRole="button"
            accessibilityLabel={label}
          />
        ) : null}
      </View>

      {listPlacement === 'below' ? list : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 14,
  },
  fieldContainer: {
    marginBottom: 0,
  },
  listBelow: {
    marginTop: 6,
  },
  listAbove: {
    marginBottom: 6,
  },
  list: {
    maxHeight: 228,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 14,
    overflow: 'hidden',
    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.08)',
  },
  option: {
    minHeight: 46,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionActive: {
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
