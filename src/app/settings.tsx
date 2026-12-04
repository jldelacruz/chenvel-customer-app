import { router } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import { useProfile } from '../hooks/useProfile';
import SettingsScreen from '../screens/SettingsScreen';
import { clearProfile } from '../storage/profile';
import { useAppDispatch } from '../store';
import { loggedOut } from '../store/actions';

export default function SettingsRoute() {
  const dispatch = useAppDispatch();
  const { details, japanAddresses, philippineAddresses } = useProfile();

  const handleLogOut = async () => {
    // Forget the saved profile first, so a restart does not log back in.
    await clearProfile().catch((error) =>
      console.warn('Could not clear the profile on this device', error),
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
