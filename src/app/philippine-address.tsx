import { router } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import { useProfile } from '../hooks/useProfile';
import PhilippineAddressScreen from '../screens/PhilippineAddressScreen';

// Last sign-up step: the user's first address in the Philippines. More can be
// added later from Settings.
export default function PhilippineAddressRoute() {
  const { philippineAddresses, savePhilippineAddress } = useProfile();
  const first = philippineAddresses.at(0);

  return (
    <RequireLogin>
      <PhilippineAddressScreen
        initialValues={first}
        onBack={() => router.back()}
        onNext={(submitted) => {
          // This completes the profile, so it is also saved on the device and
          // the next app start goes straight to Home. Saving it to the
          // backend comes later.
          savePhilippineAddress(submitted, first?.id);
          // Sign-up is done: drop the form screens from the history so that
          // "back" from Home does not return to them.
          router.dismissAll();
          router.replace('/home');
        }}
      />
    </RequireLogin>
  );
}
