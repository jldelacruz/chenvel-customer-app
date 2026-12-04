import { router, useLocalSearchParams } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import { useProfile } from '../hooks/useProfile';
import PhilippineAddressScreen from '../screens/PhilippineAddressScreen';

// Opened from Settings. With ?id=... it edits that saved address; without an
// id (or with one that no longer exists) it adds a new one.
export default function EditPhilippineAddressRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { philippineAddresses, savePhilippineAddress, removePhilippineAddress } = useProfile();
  const existing = id ? philippineAddresses.find((address) => address.id === id) : undefined;

  return (
    <RequireLogin>
      <PhilippineAddressScreen
        editing
        initialValues={existing}
        onBack={() => router.back()}
        onNext={(submitted) => {
          savePhilippineAddress(submitted, existing?.id);
          router.back();
        }}
        // The last remaining address cannot be removed.
        onRemove={
          existing && philippineAddresses.length > 1
            ? () => {
                router.back();
                removePhilippineAddress(existing.id);
              }
            : undefined
        }
      />
    </RequireLogin>
  );
}
