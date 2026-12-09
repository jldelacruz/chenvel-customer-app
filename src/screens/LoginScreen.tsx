import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import PrimaryButton from '../components/PrimaryButton';
import { TEST_LOGIN } from '../config';
import { useLoginMutation } from '../store/api';
import { fonts, palette, shadows } from '../theme';

type Props = {
  /** Called once login has succeeded; may take a while to finish. */
  onLogin: () => void | Promise<void>;
};

export default function LoginScreen({ onLogin }: Props) {
  const insets = useSafeAreaInsets();
  const [login, { isLoading, isError }] = useLoginMutation();
  const [finishing, setFinishing] = useState(false);

  // TEMPORARY: signs in with the shared test account from config.ts until
  // real Facebook login is wired up.
  const handleFacebookLogin = async () => {
    try {
      // authSlice picks the JWT out of the response and stores it.
      await login(TEST_LOGIN).unwrap();
    } catch {
      // The error message below is driven by isError.
      return;
    }
    // The caller may now load the user's saved profile, which takes a
    // moment; the button keeps its spinner until that is done.
    setFinishing(true);
    try {
      await onLogin();
    } finally {
      setFinishing(false);
    }
  };

  return (
    <LinearGradient
      colors={[palette.tint, palette.background, palette.surface]}
      style={[styles.container, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}
    >
      <View style={[styles.glow, styles.glowTop]} />
      <View style={[styles.glow, styles.glowBottom]} />

      <View style={styles.content}>
        <LinearGradient
          colors={[palette.primaryLight, palette.primary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.mark}
        >
          <Icon source="hand-wave-outline" size={34} color={palette.onPrimary} />
        </LinearGradient>

        <Text style={styles.title}>Welcome</Text>
        <Text style={styles.subtitle}>
          Sign in with your Facebook account to continue. It only takes a moment.
        </Text>

        <PrimaryButton
          label="Login with facebook"
          icon="facebook"
          loading={isLoading || finishing}
          onPress={handleFacebookLogin}
        />

        {isError && !isLoading ? (
          <Text style={styles.error}>{"We couldn't sign you in. Please try again."}</Text>
        ) : null}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    overflow: 'hidden',
  },
  glow: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: palette.primaryLight,
  },
  glowTop: {
    width: 320,
    height: 320,
    top: -140,
    right: -120,
    opacity: 0.1,
  },
  glowBottom: {
    width: 260,
    height: 260,
    bottom: -120,
    left: -110,
    opacity: 0.07,
  },
  content: {
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
  },
  mark: {
    width: 76,
    height: 76,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
    boxShadow: shadows.brandMark,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 36,
    lineHeight: 44,
    letterSpacing: -0.8,
    color: palette.ink,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 24,
    color: palette.muted,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 36,
  },
  error: {
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: palette.error,
    textAlign: 'center',
    marginTop: 16,
  },
});
