import { Redirect } from 'expo-router';

import { useAppSelector } from '../store';
import { selectHasProfile } from '../store/profileSlice';

// Wraps every screen after the login screen. For now login is faked: the user
// counts as logged in when they have just pressed the login button (which
// gives the app its API token) or when a completed sign-up is saved on the
// device. Anyone else is sent back to the login screen.
export default function RequireLogin({ children }: { children: React.ReactNode }) {
  const hasToken = useAppSelector((state) => state.auth.token !== null);
  const hasProfile = useAppSelector(selectHasProfile);
  if (!hasToken && !hasProfile) return <Redirect href="/" />;
  return children;
}
