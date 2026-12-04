import { Redirect, router } from 'expo-router';

import LoginScreen from '../screens/LoginScreen';
import { useAppSelector } from '../store';

export default function LoginRoute() {
  // A returning user (their sign-up was found on the device at app start)
  // skips the login and sign-up screens and goes straight to Home.
  const isReturningUser = useAppSelector((state) => state.profile.restored);
  if (isReturningUser) return <Redirect href="/home" />;

  return <LoginScreen onLogin={() => router.push('/complete-details')} />;
}
