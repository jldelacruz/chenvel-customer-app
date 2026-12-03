import { router } from 'expo-router';

import RequireLogin from '../components/RequireLogin';
import JapanAddressScreen from '../screens/JapanAddressScreen';
import { useAppDispatch, useAppSelector } from '../store';
import { addressSubmitted } from '../store/signUpSlice';

export default function JapanAddressRoute() {
  const dispatch = useAppDispatch();
  const address = useAppSelector((state) => state.signUp.address);

  return (
    <RequireLogin>
      <JapanAddressScreen
        initialValues={address ?? undefined}
        onBack={() => router.back()}
        onNext={(submitted) => {
          dispatch(addressSubmitted(submitted));
          router.push('/philippine-address');
        }}
      />
    </RequireLogin>
  );
}
