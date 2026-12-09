import { router } from 'expo-router';
import { Alert } from 'react-native';

import RequireLogin from '../components/RequireLogin';
import { useProfile } from '../hooks/useProfile';
import CompleteDetailsScreen from '../screens/CompleteDetailsScreen';
import { useAddCustomerUserMutation } from '../store/api';
import type { CustomerDetails } from '../types';

const FIELDS: (keyof CustomerDetails)[] = [
  'firstName',
  'lastName',
  'middleName',
  'email',
  'contactNumber',
  'agentId',
  'companyId',
];

export default function CompleteDetailsRoute() {
  const { userId, details, saveDetails, saveUserId } = useProfile();
  const [addCustomerUser, { isLoading }] = useAddCustomerUserMutation();

  const handleNext = async (submitted: CustomerDetails) => {
    // Coming back to this step and pressing Next without changing anything
    // must not create the customer a second time.
    const alreadySent =
      userId !== null && details !== null && FIELDS.every((f) => details[f] === submitted[f]);
    if (!alreadySent) {
      try {
        // The id is kept: the address step sends it as its userId.
        const { id } = await addCustomerUser(submitted).unwrap();
        saveUserId(id);
      } catch (error) {
        console.warn('Could not save the customer details', error);
        Alert.alert('Could not save your details', 'Please check your connection and try again.');
        return;
      }
    }
    saveDetails(submitted);
    router.push('/japan-address');
  };

  return (
    <RequireLogin>
      <CompleteDetailsScreen
        initialValues={details ?? undefined}
        saving={isLoading}
        onBack={() => router.back()}
        onNext={handleNext}
      />
    </RequireLogin>
  );
}
