import { Redirect } from 'expo-router';

import { useAppSelector } from '../store';

// Wraps every screen that needs the API token. Without a token (for example
// after a page reload, which clears it) the user is sent back to the login
// screen instead of seeing a screen whose requests would all fail.
export default function RequireLogin({ children }: { children: React.ReactNode }) {
  const isLoggedIn = useAppSelector((state) => state.auth.token !== null);
  if (!isLoggedIn) return <Redirect href="/" />;
  return children;
}
