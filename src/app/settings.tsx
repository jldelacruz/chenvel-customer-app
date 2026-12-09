import { router } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import { useProfile } from '../hooks/useProfile';
import { useServerProfile } from '../hooks/useServerProfile';
import SettingsScreen from '../screens/SettingsScreen';
import { markLoggedOut } from '../storage/profile';
import { useAppDispatch } from '../store';
import { loggedOut } from '../store/actions';

export default function SettingsRoute() {
  const dispatch = useAppDispatch();
  const { details, japanAddresses, philippineAddresses } = useProfile();
  // Opening Settings loads the user's details and addresses from the server,
  // so what is shown is what is actually saved there.
  const refreshing = useServerProfile();

  const handleLogOut = async () => {
    // Record the logout first, so a restart does not log straight back in.
    // The profile itself stays on the device: logging in again restores it.
    await markLoggedOut().catch((error) =>
      console.warn('Could not record the logout on this device', error),
    );
    // Leave the logged-in screens before emptying the state they show.
    router.dismissAll();
    router.replace('/');
    dispatch(loggedOut());
  };

  return (
    <RequireLogin>
      <SettingsScreen
        details={details}
        japanAddresses={japanAddresses}
        philippineAddresses={philippineAddresses}
        refreshing={refreshing}
        onBack={() => router.back()}
        onEditDetails={() => router.push('/edit-details')}
        // The same screens add and edit: with an id they edit that address,
        // without one they add a new address.
        onEditJapanAddress={(id) => router.push({ pathname: '/edit-japan-address', params: { id } })}
        onAddJapanAddress={() => router.push('/edit-japan-address')}
        onEditPhilippineAddress={(id) =>
          router.push({ pathname: '/edit-philippine-address', params: { id } })
        }
        onAddPhilippineAddress={() => router.push('/edit-philippine-address')}
        onLogOut={handleLogOut}
      />
    </RequireLogin>
  );
}
