import { router, useLocalSearchParams } from 'expo-router';
import { Alert } from 'react-native';

import RequireLogin from '../components/RequireLogin';
import { useProfile } from '../hooks/useProfile';
import JapanAddressScreen from '../screens/JapanAddressScreen';
import { useAppSelector } from '../store';
import { useAddCustomerAddressMutation } from '../store/api';
import type { JapanAddress } from '../types';

// Opened from Settings. With ?id=... it edits that saved address; without an
// id (or with one that no longer exists) it adds a new one.
export default function EditJapanAddressRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { userId: savedUserId, japanAddresses, saveJapanAddress, removeJapanAddress } =
    useProfile();
  const accountId = useAppSelector((state) => state.auth.userId);
  const userId = accountId ?? savedUserId;
  const [addCustomerAddress, { isLoading }] = useAddCustomerAddressMutation();
  const existing = id ? japanAddresses.find((address) => address.id === id) : undefined;

  const handleSave = async (submitted: JapanAddress) => {
    // A NEW address is sent to the server, the same way as during sign-up.
    // Settings shows the server's addresses each time it opens, so an address
    // kept only on the device would disappear from the list.
    // Changing an existing address stays on the device for now: the server
    // has no way to update one yet.
    if (!existing) {
      if (userId === null) {
        Alert.alert('Could not save your address', 'Please log in again and retry.');
        return;
      }
      try {
        await addCustomerAddress({
          userId,
          state: submitted.prefectureId ?? 0,
          city: submitted.cityId ?? 0,
          // 0 when the name was typed because the list had no entries.
          town: submitted.townId ?? 0,
          streetAddress: submitted.streetAddress,
          apartment: submitted.apartment,
          postalCode: submitted.postalCode.replace(/\D/g, ''),
        }).unwrap();
      } catch (error) {
        console.warn('Could not save the Japan address', error);
        Alert.alert('Could not save your address', 'Please check your connection and try again.');
        return;
      }
    }
    saveJapanAddress(submitted, existing?.id);
    router.back();
  };

  return (
    <RequireLogin>
      <JapanAddressScreen
        editing
        initialValues={existing}
        saving={isLoading}
        onBack={() => router.back()}
        onNext={handleSave}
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
