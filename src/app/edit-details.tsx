import { router } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import { useProfile } from '../hooks/useProfile';
import CompleteDetailsScreen from '../screens/CompleteDetailsScreen';

export default function EditDetailsRoute() {
  const { details, saveDetails } = useProfile();

  return (
    <RequireLogin>
      <CompleteDetailsScreen
        editing
        initialValues={details ?? undefined}
        onBack={() => router.back()}
        onNext={(submitted) => {
          saveDetails(submitted);
          router.back();
        }}
      />
    </RequireLogin>
  );
}
