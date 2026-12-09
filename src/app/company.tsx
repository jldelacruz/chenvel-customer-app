import { router } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import { useProfile } from '../hooks/useProfile';
import CompanyScreen from '../screens/CompanyScreen';

// First sign-up step, right after logging in.
export default function CompanyRoute() {
  const { agent, saveAgent } = useProfile();

  return (
    <RequireLogin>
      <CompanyScreen
        initialName={agent?.agentName}
        onBack={() => router.back()}
        onContinue={(chosen) => {
          saveAgent(chosen);
          router.push('/complete-details');
        }}
      />
    </RequireLogin>
  );
}
