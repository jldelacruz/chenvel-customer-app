import { useEffect, useState } from 'react';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { PlusJakartaSans_400Regular } from '@expo-google-fonts/plus-jakarta-sans/400Regular';
import { PlusJakartaSans_500Medium } from '@expo-google-fonts/plus-jakarta-sans/500Medium';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { PaperProvider } from 'react-native-paper';
import { Provider as StoreProvider } from 'react-redux';

import { TEST_LOGIN } from '../config';
import { loadProfile } from '../storage/profile';
import { store } from '../store';
import { api } from '../store/api';
import { profileRestored } from '../store/profileSlice';
import { palette, theme } from '../theme';

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });

  // Look for a sign-up saved on this device by an earlier session. Finding
  // one makes this a returning user, who is taken straight to Home.
  const [profileChecked, setProfileChecked] = useState(false);
  useEffect(() => {
    let cancelled = false;
    loadProfile().then((profile) => {
      if (cancelled) return;
      if (profile) {
        store.dispatch(profileRestored(profile));
        // TEMPORARY, part of the fake login: fetch an API token in the
        // background with the shared test account, so screens that call the
        // API keep working for a returning user.
        store.dispatch(api.endpoints.login.initiate(TEST_LOGIN));
      }
      setProfileChecked(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Show nothing until the saved profile has been checked (so the login
  // screen does not flash for a returning user) and the fonts are ready; if
  // the fonts fail to load, carry on with the system font.
  if (!profileChecked || (!fontsLoaded && !fontError)) {
    return null;
  }

  return (
    <StoreProvider store={store}>
      <PaperProvider theme={theme}>
        {/* index is the login screen. Every other screen wraps itself in
            RequireLogin, which sends anyone who is not logged in back here. */}
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: palette.background },
          }}
        />
        <StatusBar style="dark" />
      </PaperProvider>
    </StoreProvider>
  );
}
