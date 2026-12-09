import { createContext, useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

import PrimaryButton from './PrimaryButton';
import ScreenLayout, { type ScrollViewHandle, type ViewHandle } from './ScreenLayout';

type Props = {
  title: string;
  subtitle: string;
  onBack: () => void;
  onNext: () => void;
  /** Text and icon of the bottom button; "Next" with an arrow unless set. */
  nextLabel?: string;
  nextIcon?: string;
  /** Shows a spinner on the bottom button and ignores presses. */
  loading?: boolean;
  children: React.ReactNode;
};

/**
 * Lets a field ask the form to scroll it to the top of the visible area, so
 * that a dropdown list opening under it is not hidden behind the keyboard.
 */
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

// A screen that is one step of a form: the shared screen frame plus a "Next"
// (or "Finish") button, scrolling to fields, and jumping to the first error.
export default function FormScreen({
  title,
  subtitle,
  onBack,
  onNext,
  nextLabel = 'Next',
  nextIcon = 'arrow-right',
  loading = false,
  children,
}: Props) {
  const scrollRef = useRef<ScrollViewHandle>(null);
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
          (_x: number, y: number) =>
            scrollRef.current?.scrollTo({ y: Math.max(0, y + 4), animated: true }),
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
    <ScreenLayout
      title={title}
      subtitle={subtitle}
      onBack={onBack}
      scrollRef={scrollRef}
      contentRef={contentRef}
      scrollContentStyle={keyboardOpen && { paddingBottom: KEYBOARD_SCROLL_ROOM }}
      footer={
        <PrimaryButton
          label={nextLabel}
          icon={nextIcon}
          iconPosition="right"
          loading={loading}
          onPress={handleNext}
        />
      }
    >
      <ScrollToFieldContext.Provider value={scrollToField}>
        <RegisterFieldContext.Provider value={registerField}>
          {children}
        </RegisterFieldContext.Provider>
      </ScrollToFieldContext.Provider>
    </ScreenLayout>
  );
}
