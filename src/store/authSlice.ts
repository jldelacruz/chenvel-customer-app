import { createSlice } from '@reduxjs/toolkit';

import { loggedOut, tokenRefreshed } from './actions';
import { api } from './api';

type AuthState = {
  /** Sent as "Authorization: Bearer <token>" on every API request. */
  token: string | null;
};

const initialState: AuthState = {
  token: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(loggedOut, () => initialState);
    builder.addCase(tokenRefreshed, (state, action) => {
      state.token = action.payload;
    });
    // A successful login call stores its JWT here automatically.
    builder.addMatcher(api.endpoints.login.matchFulfilled, (state, action) => {
      state.token = action.payload.token;
    });
  },
});

export default authSlice.reducer;
