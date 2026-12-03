import { MD3LightTheme, configureFonts, type MD3Theme } from 'react-native-paper';

// Each weight is loaded as its own font family (see App.tsx), so styles pick a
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
    onPrimary: '#FFFFFF',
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
    onSecondary: '#FFFFFF',
    secondaryContainer: palette.tint,
    onSecondaryContainer: palette.primaryDark,
    tertiary: palette.primary,
    tertiaryContainer: palette.tint,
    onTertiaryContainer: palette.primaryDark,
    elevation: {
      level0: 'transparent',
      level1: '#FFFFFF',
      level2: '#FFFFFF',
      level3: '#FFFFFF',
      level4: '#FFFFFF',
      level5: '#FFFFFF',
    },
    error: palette.error,
  },
};
