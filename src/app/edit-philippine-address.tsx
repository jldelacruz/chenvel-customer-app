import { router, useLocalSearchParams } from 'expo-router';
import { Alert } from 'react-native';

import RequireLogin from '../components/RequireLogin';
import { useProfile } from '../hooks/useProfile';
import PhilippineAddressScreen from '../screens/PhilippineAddressScreen';
import { useAppSelector } from '../store';
import { useAddCustomerAddressMutation } from '../store/api';
import type { PhilippineAddress } from '../types';

// Opened from Settings. With ?id=... it edits that saved address; without an
// id (or with one that no longer exists) it adds a new one.
export default function EditPhilippineAddressRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { userId: savedUserId, philippineAddresses, savePhilippineAddress, removePhilippineAddress } =
    useProfile();
  const accountId = useAppSelector((state) => state.auth.userId);
  const userId = accountId ?? savedUserId;
  const [addCustomerAddress, { isLoading }] = useAddCustomerAddressMutation();
  const existing = id ? philippineAddresses.find((address) => address.id === id) : undefined;

  const handleSave = async (submitted: PhilippineAddress) => {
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
          state: submitted.stateId ?? 0,
          city: submitted.cityId ?? 0,
          // A Philippine address has no town or apartment.
          town: 0,
          streetAddress: submitted.streetAddress,
          apartment: '',
          postalCode: submitted.postalCode,
        }).unwrap();
      } catch (error) {
        console.warn('Could not save the Philippine address', error);
        Alert.alert('Could not save your address', 'Please check your connection and try again.');
        return;
      }
    }
    savePhilippineAddress(submitted, existing?.id);
    router.back();
  };

  return (
    <RequireLogin>
      <PhilippineAddressScreen
        editing
        initialValues={existing}
        saving={isLoading}
        onBack={() => router.back()}
        onNext={handleSave}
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
