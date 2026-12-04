import { MD3LightTheme, configureFonts, type MD3Theme } from 'react-native-paper';

// Each weight is loaded as its own font family (see app/_layout.tsx), so styles pick a
// family instead of setting fontWeight.
export const fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semiBold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
} as const;

export const palette = {
  primary: '#1A56DB',
  primaryLight: '#3B82F6',
  primaryDark: '#143FA6',
  tint: '#EAF1FF',
  background: '#F7F9FC',
  surface: '#FFFFFF',
  ink: '#0F172A',
  muted: '#64748B',
  border: '#E2E8F0',
  error: '#DC2626',
  success: '#15803D',
  successTint: '#DCFCE7',
  warning: '#B45309',
  warningTint: '#FEF3C7',
  /** Text and icons on top of the primary colour. */
  onPrimary: '#FFFFFF',
  placeholder: '#94A3B8',
  /** Press feedback on cards. */
  ripple: 'rgba(26, 86, 219, 0.12)',
} as const;

/** Soft drop shadows, as CSS box-shadow values. */
export const shadows = {
  card: '0 8px 20px rgba(15, 23, 42, 0.06)',
  dropdown: '0 8px 20px rgba(15, 23, 42, 0.08)',
  button: '0 10px 24px rgba(26, 86, 219, 0.28)',
  brandMark: '0 12px 28px rgba(26, 86, 219, 0.3)',
} as const;

const paperFonts = Object.fromEntries(
  Object.entries(MD3LightTheme.fonts).map(([variant, style]) => [
    variant,
    {
      ...style,
      fontFamily: 'fontWeight' in style && style.fontWeight === '500' ? fonts.medium : fonts.regular,
      fontWeight: 'normal' as const,
    },
  ]),
);

export const theme: MD3Theme = {
  ...MD3LightTheme,
  roundness: 4,
  fonts: configureFonts({ config: paperFonts }),
  colors: {
    ...MD3LightTheme.colors,
    primary: palette.primary,
    onPrimary: palette.onPrimary,
    primaryContainer: palette.tint,
    onPrimaryContainer: palette.primaryDark,
    background: palette.background,
    surface: palette.surface,
    onBackground: palette.ink,
    onSurface: palette.ink,
    onSurfaceVariant: palette.muted,
    outline: palette.border,
    // Paper's defaults for these are purple-tinted. They colour dialogs and
    // the date and time pickers, so they are replaced with the app's neutrals
    // and blues.
    surfaceVariant: '#EEF2F7',
    outlineVariant: palette.border,
    secondary: palette.primary,
    onSecondary: palette.onPrimary,
    secondaryContainer: palette.tint,
    onSecondaryContainer: palette.primaryDark,
    tertiary: palette.primary,
    tertiaryContainer: palette.tint,
    onTertiaryContainer: palette.primaryDark,
    elevation: {
      level0: 'transparent',
      level1: palette.surface,
      level2: palette.surface,
      level3: palette.surface,
      level4: palette.surface,
      level5: palette.surface,
    },
    error: palette.error,
  },
};
