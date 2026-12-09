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
import { isLoggedOut, loadProfile, loadSignUpProgress } from '../storage/profile';
import { store } from '../store';
import { api } from '../store/api';
import { profileRestored, signUpProgressRestored } from '../store/profileSlice';
import { palette, theme } from '../theme';

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });

  // Look for a sign-up saved on this device by an earlier session. Finding
  // one makes this a returning user, who is taken straight to Home, unless
  // they logged out: then the profile stays on the device, unused, until
  // they log in again (see app/index.tsx).
  const [profileChecked, setProfileChecked] = useState(false);
  useEffect(() => {
    let cancelled = false;
    Promise.all([loadProfile(), loadSignUpProgress(), isLoggedOut()]).then(
      ([profile, progress, loggedOut]) => {
        if (cancelled) return;
        // A finished sign-up goes to Home. An unfinished one continues at
        // its next form (the login route, app/index.tsx, takes the user there).
        if (profile && !loggedOut) store.dispatch(profileRestored(profile));
        else if (!profile && progress) store.dispatch(signUpProgressRestored(progress));
        else {
          setProfileChecked(true);
          return;
        }
        // TEMPORARY, part of the fake login: fetch an API token in the
        // background with the shared test account, so screens that call the
        // API keep working for a returning user.
        store.dispatch(api.endpoints.login.initiate(TEST_LOGIN));
        setProfileChecked(true);
      },
    );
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
