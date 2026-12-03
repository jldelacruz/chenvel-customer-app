import { router } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import PhilippineAddressScreen from '../screens/PhilippineAddressScreen';
import { useAppDispatch, useAppSelector } from '../store';
import { philippineAddressSubmitted } from '../store/signUpSlice';

export default function PhilippineAddressRoute() {
  const dispatch = useAppDispatch();
  const philippineAddress = useAppSelector((state) => state.signUp.philippineAddress);

  return (
    <RequireLogin>
      <PhilippineAddressScreen
        initialValues={philippineAddress ?? undefined}
        onBack={() => router.back()}
        onNext={(submitted) => {
          dispatch(philippineAddressSubmitted(submitted));
          // Saving the sign-up data to the backend will be added later.
          // Sign-up is done: drop the form screens from the history so that
          // "back" from Home does not return to them.
          router.dismissAll();
          router.replace('/home');
        }}
      />
    </RequireLogin>
  );
}
