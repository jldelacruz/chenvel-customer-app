import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { CustomerDetails } from '../screens/CompleteDetailsScreen';
import type { Address } from '../screens/JapanAddressScreen';
import type { PhilippineAddress } from '../screens/PhilippineAddressScreen';

// What the user has entered so far in the sign-up steps. Kept in the store so
// the forms stay filled in when the user moves back and forth.
type SignUpState = {
  details: CustomerDetails | null;
  /** The address in Japan. */
  address: Address | null;
  philippineAddress: PhilippineAddress | null;
};

const initialState: SignUpState = {
  details: null,
  address: null,
  philippineAddress: null,
};

const signUpSlice = createSlice({
  name: 'signUp',
  initialState,
  reducers: {
    detailsSubmitted: (state, action: PayloadAction<CustomerDetails>) => {
      state.details = action.payload;
    },
    addressSubmitted: (state, action: PayloadAction<Address>) => {
      state.address = action.payload;
    },
    philippineAddressSubmitted: (state, action: PayloadAction<PhilippineAddress>) => {
      state.philippineAddress = action.payload;
    },
    signUpReset: () => initialState,
  },
});

export const { detailsSubmitted, addressSubmitted, philippineAddressSubmitted, signUpReset } =
  signUpSlice.actions;
export default signUpSlice.reducer;
