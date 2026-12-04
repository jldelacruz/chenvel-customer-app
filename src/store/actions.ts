import { createAction } from '@reduxjs/toolkit';

/** The user logged out: every slice that holds their data goes back to empty. */
export const loggedOut = createAction('app/loggedOut');

/** A new API token was fetched after the previous one was rejected. */
export const tokenRefreshed = createAction<string>('app/tokenRefreshed');
