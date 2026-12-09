import { createAction } from '@reduxjs/toolkit';

/** The user logged out: every slice that holds their data goes back to empty. */
export const loggedOut = createAction('app/loggedOut');

/**
 * A new API token was fetched after the previous one was rejected, by signing
 * in again; userId is the id of the account that signed in.
 */
export const tokenRefreshed = createAction<{ token: string; userId: number | null }>(
  'app/tokenRefreshed',
);
