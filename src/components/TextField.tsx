import { useContext, useEffect, useRef } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { HelperText, TextInput } from 'react-native-paper';

import { fonts, palette } from '../theme';
import { RegisterFieldContext } from './FormScreen';
import type { ViewHandle } from './ScreenLayout';

export type FocusHandle = { focus: () => void };

/**
 * Spread onto a field whose enter key submits something but should leave the
 * cursor where it is. Native reads submitBehavior; the web build still reads
 * the older blurOnSubmit.
 */
export const STAY_FOCUSED_ON_SUBMIT: object = { submitBehavior: 'submit', blurOnSubmit: false };

type Props = Omit<React.ComponentProps<typeof TextInput>, 'error' | 'left' | 'mode' | 'ref'> & {
  /** Small icon at the start of the input; none when left out. */
  icon?: string;
  /** Red outline without an error message under the field. */
  invalid?: boolean;
  /** Lets a parent move focus into the input. */
  inputRef?: React.RefObject<FocusHandle | null>;
  /** Shown in red under the input; also turns the outline red. */
  errorText?: string;
  /** A grey note under the input; hidden while there is an error. */
  helperText?: string;
  containerStyle?: StyleProp<ViewStyle>;
};

// The rounded, outlined text input used on every form screen.
export default function TextField({
  icon,
  invalid = false,
  inputRef,
  errorText,
  helperText,
  containerStyle,
  style,
  onChangeText,
  ...inputProps
}: Props) {
  // Tell the surrounding form about this field, so that pressing Next can
  // jump to it when it is the first one with an error.
  const registerField = useContext(RegisterFieldContext);
  const containerRef = useRef<ViewHandle>(null);
  const ownInputRef = useRef<FocusHandle | null>(null);
  const hasError = useRef(false);
  useEffect(() => {
    hasError.current = !!errorText;
  }, [errorText]);
  useEffect(
    () =>
      registerField?.({
        hasError: () => hasError.current,
        focus: () => ownInputRef.current?.focus(),
        view: () => containerRef.current,
      }),
    [registerField],
  );

  return (
    <View ref={containerRef} style={[styles.container, containerStyle]} collapsable={false}>
      <TextInput
        // Paper's ref type doesn't describe focus() correctly with this React
        // Native version, so the instance is narrowed by hand.
        ref={(instance: unknown) => {
          ownInputRef.current = instance as FocusHandle | null;
          if (inputRef) inputRef.current = ownInputRef.current;
        }}
        mode="outlined"
        error={!!errorText || invalid}
        // The icon is decoration only, so the Tab key skips it and goes
        // straight from one field to the next.
        left={
          icon ? <TextInput.Icon icon={icon} color={palette.muted} tabIndex={-1} /> : undefined
        }
        style={[styles.input, inputProps.multiline && styles.multiline, style]}
        outlineStyle={styles.outline}
        placeholderTextColor={palette.placeholder}
        outlineColor={palette.border}
        activeOutlineColor={palette.primary}
        {...inputProps}
        // The backend stores everything in capitals, so every field is typed
        // in capitals: the keyboard starts in caps, and whatever still comes
        // in lower case (such as pasted text) is converted. Email fields are
        // the exception and are left as typed.
        {...(inputProps.keyboardType === 'email-address'
          ? { onChangeText }
          : {
              autoCapitalize: 'characters',
              onChangeText: onChangeText && ((text: string) => onChangeText(text.toUpperCase())),
            })}
      />
      {errorText ? (
        <HelperText type="error" style={styles.error}>
          {errorText}
        </HelperText>
      ) : helperText ? (
        <HelperText type="info" style={styles.error}>
          {helperText}
        </HelperText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 14,
  },
  input: {
    backgroundColor: palette.surface,
    fontFamily: fonts.medium,
    fontSize: 15,
  },
  // Room for about three lines; the box grows if more is typed.
  multiline: {
    minHeight: 96,
  },
  outline: {
    borderRadius: 14,
    borderWidth: 1,
  },
  error: {
    paddingHorizontal: 4,
  },
});
