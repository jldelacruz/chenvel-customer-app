import { createSlice } from '@reduxjs/toolkit';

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
  reducers: {
    loggedOut: (state) => {
      state.token = null;
    },
  },
  extraReducers: (builder) => {
    // A successful login call stores its JWT here automatically.
    builder.addMatcher(api.endpoints.login.matchFulfilled, (state, action) => {
      state.token = action.payload.token;
    });
  },
});

export const { loggedOut } = authSlice.actions;
export default authSlice.reducer;
