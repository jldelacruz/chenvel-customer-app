import { router } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import { useProfile } from '../hooks/useProfile';
import CompleteDetailsScreen from '../screens/CompleteDetailsScreen';

export default function CompleteDetailsRoute() {
  const { details, saveDetails } = useProfile();

  return (
    <RequireLogin>
      <CompleteDetailsScreen
        initialValues={details ?? undefined}
        onBack={() => router.back()}
        onNext={(submitted) => {
          saveDetails(submitted);
          router.push('/japan-address');
        }}
      />
    </RequireLogin>
  );
}
