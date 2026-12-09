import { router } from 'expo-router';
import { Alert } from 'react-native';

import RequireLogin from '../components/RequireLogin';
import { useProfile } from '../hooks/useProfile';
import JapanAddressScreen from '../screens/JapanAddressScreen';
import { useAppSelector } from '../store';
import { useAddCustomerAddressMutation } from '../store/api';
import type { JapanAddress } from '../types';

const FIELDS: (keyof JapanAddress)[] = [
  'postalCode',
  'prefectureId',
  'cityId',
  'townId',
  'streetAddress',
  'apartment',
];

// Sign-up step: the user's first address in Japan. More can be added later
// from Settings.
export default function JapanAddressRoute() {
  const { userId: savedUserId, japanAddresses, saveJapanAddress } = useProfile();
  // The address is saved under the id of the account that logged in. The copy
  // kept with the profile is the same id, used while the login is still loading.
  const accountId = useAppSelector((state) => state.auth.userId);
  const userId = accountId ?? savedUserId;
  const [addCustomerAddress, { isLoading }] = useAddCustomerAddressMutation();
  const first = japanAddresses.at(0);

  const handleNext = async (submitted: JapanAddress) => {
    // Coming back to this step and pressing Next without changing anything
    // must not save the address a second time.
    const alreadySent = first !== undefined && FIELDS.every((f) => first[f] === submitted[f]);
    if (!alreadySent) {
      if (userId === null) {
        Alert.alert('Could not save your address', 'Please go back and enter your details first.');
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
    // Coming back to this step changes the same address instead of adding one.
    saveJapanAddress(submitted, first?.id);
    router.push('/philippine-address');
  };

  return (
    <RequireLogin>
      <JapanAddressScreen
        initialValues={first}
        saving={isLoading}
        onBack={() => router.back()}
        onNext={handleNext}
      />
    </RequireLogin>
  );
}
