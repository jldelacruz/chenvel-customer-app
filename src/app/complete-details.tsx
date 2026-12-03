import { router } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import CompleteDetailsScreen from '../screens/CompleteDetailsScreen';
import { useAppDispatch, useAppSelector } from '../store';
import { detailsSubmitted } from '../store/signUpSlice';

export default function CompleteDetailsRoute() {
  const dispatch = useAppDispatch();
  const details = useAppSelector((state) => state.signUp.details);

  return (
    <RequireLogin>
      <CompleteDetailsScreen
        initialValues={details ?? undefined}
        onBack={() => router.back()}
        onNext={(submitted) => {
          dispatch(detailsSubmitted(submitted));
          router.push('/japan-address');
        }}
      />
    </RequireLogin>
  );
}
