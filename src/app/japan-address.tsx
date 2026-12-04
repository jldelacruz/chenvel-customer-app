import { router } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import { useProfile } from '../hooks/useProfile';
import JapanAddressScreen from '../screens/JapanAddressScreen';

// Sign-up step: the user's first address in Japan. More can be added later
// from Settings.
export default function JapanAddressRoute() {
  const { japanAddresses, saveJapanAddress } = useProfile();
  const first = japanAddresses.at(0);

  return (
    <RequireLogin>
      <JapanAddressScreen
        initialValues={first}
        onBack={() => router.back()}
        onNext={(submitted) => {
          // Coming back to this step changes the same address instead of adding one.
          saveJapanAddress(submitted, first?.id);
          router.push('/philippine-address');
        }}
      />
    </RequireLogin>
  );
}
