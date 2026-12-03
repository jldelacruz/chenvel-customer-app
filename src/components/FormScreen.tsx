import { createContext, useCallback, useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { IconButton, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fonts, palette } from '../theme';
import PrimaryButton from './PrimaryButton';

type Props = {
  title: string;
  subtitle: string;
  onBack: () => void;
  onNext: () => void;
  /** Text and icon of the bottom button; "Next" with an arrow unless set. */
  nextLabel?: string;
  nextIcon?: string;
  children: React.ReactNode;
};

/**
 * Lets a field ask the form to scroll it to the top of the visible area, so
 * that a dropdown list opening under it is not hidden behind the keyboard.
 */
export type ViewHandle = React.ComponentRef<typeof View>;

export const ScrollToFieldContext = createContext<(field: ViewHandle | null) => void>(() => {});

/** What a field tells the form about itself, so the form can jump to it. */
export type FormField = {
  hasError: () => boolean;
  focus: () => void;
  view: () => ViewHandle | null;
};

/**
 * Fields register here as they mount (top to bottom), which lets the form
 * find the first one with an error after the bottom button is pressed.
 * Returns the function that removes the registration.
 */
export const RegisterFieldContext = createContext<((field: FormField) => () => void) | null>(null);

// Extra room under the last field while the keyboard is up, so that even the
// bottom fields can be scrolled to the top.
const KEYBOARD_SCROLL_ROOM = 280;

// Shared layout for the sign-up steps: back button, title, scrolling fields,
// and a "Next" (or "Finish") button pinned to the bottom.
export default function FormScreen({
  title,
  subtitle,
  onBack,
  onNext,
  nextLabel = 'Next',
  nextIcon = 'arrow-right',
  children,
}: Props) {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const contentRef = useRef<ViewHandle>(null);
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  useEffect(() => {
    const shown = Keyboard.addListener('keyboardDidShow', () => setKeyboardOpen(true));
    const hidden = Keyboard.addListener('keyboardDidHide', () => setKeyboardOpen(false));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);

  const scrollToField = useCallback((field: ViewHandle | null) => {
    // Wait for the keyboard to finish opening, otherwise there is not yet
    // enough room to scroll.
    setTimeout(
      () => {
        if (!field || !contentRef.current) return;
        field.measureLayout(
          contentRef.current,
          (_x: number, y: number) => scrollRef.current?.scrollTo({ y: Math.max(0, y + 4), animated: true }),
          () => {},
        );
      },
      Platform.OS === 'web' ? 0 : 300,
    );
  }, []);

  const fields = useRef<FormField[]>([]);
  const registerField = useCallback((field: FormField) => {
    fields.current.push(field);
    return () => {
      fields.current = fields.current.filter((other) => other !== field);
    };
  }, []);

  // After the bottom button is pressed and the screen has re-rendered with
  // its validation errors, move to the first field that has one: scroll it
  // into view and put the cursor in it.
  const [submitCount, setSubmitCount] = useState(0);
  const handleNext = () => {
    onNext();
    setSubmitCount((count) => count + 1);
  };
  useEffect(() => {
    if (submitCount === 0) return;
    const firstInvalid = fields.current.find((field) => field.hasError());
    if (!firstInvalid) return;
    firstInvalid.focus();
    scrollToField(firstInvalid.view());
  }, [submitCount, scrollToField]);

  return (
    // Shrinks the screen to the space above the keyboard on both iOS and
    // Android, which keeps the focused field and the Next button visible.
    <KeyboardAvoidingView style={styles.container} behavior="padding">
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

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[
          styles.scroll,
          keyboardOpen && { paddingBottom: KEYBOARD_SCROLL_ROOM },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View ref={contentRef} style={styles.inner} collapsable={false}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
          <ScrollToFieldContext.Provider value={scrollToField}>
            <RegisterFieldContext.Provider value={registerField}>
              {children}
            </RegisterFieldContext.Provider>
          </ScrollToFieldContext.Provider>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View style={styles.inner}>
          <PrimaryButton label={nextLabel} icon={nextIcon} iconPosition="right" onPress={handleNext} />
        </View>
      </View>
    </KeyboardAvoidingView>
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
    marginBottom: 28,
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
