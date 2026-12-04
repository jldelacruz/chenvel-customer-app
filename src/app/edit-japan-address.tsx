import { router, useLocalSearchParams } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import { useProfile } from '../hooks/useProfile';
import JapanAddressScreen from '../screens/JapanAddressScreen';

// Opened from Settings. With ?id=... it edits that saved address; without an
// id (or with one that no longer exists) it adds a new one.
export default function EditJapanAddressRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { japanAddresses, saveJapanAddress, removeJapanAddress } = useProfile();
  const existing = id ? japanAddresses.find((address) => address.id === id) : undefined;

  return (
    <RequireLogin>
      <JapanAddressScreen
        editing
        initialValues={existing}
        onBack={() => router.back()}
        onNext={(submitted) => {
          saveJapanAddress(submitted, existing?.id);
          router.back();
        }}
        // The last remaining address cannot be removed.
        onRemove={
          existing && japanAddresses.length > 1
            ? () => {
                router.back();
                removeJapanAddress(existing.id);
              }
            : undefined
        }
      />
    </RequireLogin>
  );
}
