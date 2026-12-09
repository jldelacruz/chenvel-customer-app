import { Redirect, router } from 'expo-router';
import { Alert } from 'react-native';

import RequireLogin from '../components/RequireLogin';
import { useProfile } from '../hooks/useProfile';
import CompleteDetailsScreen from '../screens/CompleteDetailsScreen';
import { useAppSelector } from '../store';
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
  const { userId, agent, details, saveDetails, saveUserId } = useProfile();
  const [addCustomerUser, { isLoading }] = useAddCustomerUserMutation();
  const accountId = useAppSelector((state) => state.auth.userId);

  // The company is chosen on the screen before this one, and the details are
  // saved under it. Without one (for example when this page is opened
  // directly) the user is sent there first.
  if (!agent) return <Redirect href="/company" />;

  const handleNext = async (submitted: CustomerDetails) => {
    // Coming back to this step and pressing Next without changing anything
    // must not create the customer a second time.
    const alreadySent =
      userId !== null && details !== null && FIELDS.every((f) => details[f] === submitted[f]);
    if (!alreadySent) {
      // The details are saved under the id of the account that logged in.
      if (accountId === null) {
        Alert.alert('Could not save your details', 'Please log in again and retry.');
        return;
      }
      try {
        await addCustomerUser({ ...submitted, userId: accountId }).unwrap();
        // Kept with the profile; it also marks this step as saved.
        saveUserId(accountId);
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
        // The chosen company rides along with the details; the form itself
        // does not show it.
        initialValues={{ ...details, ...agent }}
        saving={isLoading}
        onBack={() => router.back()}
        onNext={handleNext}
      />
    </RequireLogin>
  );
}
