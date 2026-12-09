import { createSlice } from '@reduxjs/toolkit';

import { loggedOut, tokenRefreshed } from './actions';
import { accountIdOf, api } from './api';

type AuthState = {
  /** Sent as "Authorization: Bearer <token>" on every API request. */
  token: string | null;
  /**
   * The id of the account that logged in, from the login response. It is the
   * userId sent with the customer's details and addresses.
   */
  userId: number | null;
};

const initialState: AuthState = {
  token: null,
  userId: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(loggedOut, () => initialState);
    builder.addCase(tokenRefreshed, (state, action) => {
      state.token = action.payload.token;
      state.userId = action.payload.userId ?? state.userId;
    });
    // A successful login call stores its JWT and the account's id here automatically.
    builder.addMatcher(api.endpoints.login.matchFulfilled, (state, action) => {
      state.token = action.payload.token;
      state.userId = accountIdOf(action.payload) ?? state.userId;
    });
  },
});

export default authSlice.reducer;
