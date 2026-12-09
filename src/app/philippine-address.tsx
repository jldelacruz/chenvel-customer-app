import { router } from 'expo-router';
import { Alert } from 'react-native';

import RequireLogin from '../components/RequireLogin';
import { useProfile } from '../hooks/useProfile';
import PhilippineAddressScreen from '../screens/PhilippineAddressScreen';
import { useAppSelector } from '../store';
import { useAddCustomerAddressMutation } from '../store/api';
import type { PhilippineAddress } from '../types';

const FIELDS: (keyof PhilippineAddress)[] = ['postalCode', 'stateId', 'cityId', 'streetAddress'];

// Last sign-up step: the user's first address in the Philippines. More can be
// added later from Settings.
export default function PhilippineAddressRoute() {
  const { userId: savedUserId, philippineAddresses, savePhilippineAddress } = useProfile();
  // The address is saved under the id of the account that logged in. The copy
  // kept with the profile is the same id, used while the login is still loading.
  const accountId = useAppSelector((state) => state.auth.userId);
  const userId = accountId ?? savedUserId;
  const [addCustomerAddress, { isLoading }] = useAddCustomerAddressMutation();
  const first = philippineAddresses.at(0);

  const handleNext = async (submitted: PhilippineAddress) => {
    // Pressing Finish again without changing anything must not save the
    // address a second time.
    const alreadySent = first !== undefined && FIELDS.every((f) => first[f] === submitted[f]);
    if (!alreadySent) {
      if (userId === null) {
        Alert.alert('Could not save your address', 'Please go back and enter your details first.');
        return;
      }
      try {
        // Same endpoint as the Japan address. A Philippine address has no
        // town or apartment, so those are sent empty.
        await addCustomerAddress({
          userId,
          state: submitted.stateId ?? 0,
          city: submitted.cityId ?? 0,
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
    // This completes the profile, so it is also saved on the device and the
    // next app start goes straight to Home.
    savePhilippineAddress(submitted, first?.id);
    // Sign-up is done: drop the form screens from the history so that "back"
    // from Home does not return to them.
    router.dismissAll();
    router.replace('/home');
  };

  return (
    <RequireLogin>
      <PhilippineAddressScreen
        initialValues={first}
        saving={isLoading}
        onBack={() => router.back()}
        onNext={handleNext}
      />
    </RequireLogin>
  );
}
