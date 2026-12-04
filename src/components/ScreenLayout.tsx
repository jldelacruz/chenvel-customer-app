import {
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { IconButton, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fonts, palette } from '../theme';

export type ViewHandle = React.ComponentRef<typeof View>;
export type ScrollViewHandle = React.ComponentRef<typeof ScrollView>;

type Props = {
  title: string;
  subtitle: string;
  onBack: () => void;
  /** Pinned to the bottom of the screen, under the scrolling content. */
  footer?: React.ReactNode;
  /** For callers that need to scroll the content themselves. */
  scrollRef?: React.RefObject<ScrollViewHandle | null>;
  /** The view that holds the title and children, for measuring positions inside it. */
  contentRef?: React.RefObject<ViewHandle | null>;
  /** Extra style for the scrolling content, such as more bottom padding. */
  scrollContentStyle?: StyleProp<ViewStyle>;
  children: React.ReactNode;
};

// The frame shared by every screen after login: a back button, a large title
// with a subtitle, scrolling content, and an optional footer pinned to the
// bottom. Content is capped at a readable width on wide (web) screens.
export default function ScreenLayout({
  title,
  subtitle,
  onBack,
  footer,
  scrollRef,
  contentRef,
  scrollContentStyle,
  children,
}: Props) {
  const insets = useSafeAreaInsets();

  return (
    // Shrinks the screen to the space above the keyboard on both iOS and
    // Android, which keeps the focused field and the footer visible.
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
        contentContainerStyle={[styles.scroll, scrollContentStyle]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View ref={contentRef} style={styles.inner} collapsable={false}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
          {children}
        </View>
      </ScrollView>

      {footer ? (
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <View style={styles.inner}>{footer}</View>
        </View>
      ) : null}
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
    marginBottom: 24,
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
