// App-wide settings in one place.

/** Base URL of the backend API. Override with EXPO_PUBLIC_API_URL. */
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'https://testing.chenvel.com/api';

/** Japan's country id in the backend; its prefectures come from /states/116. */
export const JAPAN_COUNTRY_ID = 116;

/**
 * TEMPORARY: until Facebook login is wired up, the login button signs in with
 * this shared test account so the app has a JWT for its API calls. These ship
 * inside the app, so remove them before any real release.
 */
export const TEST_LOGIN = {
  userName: 'user.test',
  password: 'usertest123',
  latitude: 0,
  longitude: 0,
} as const;
