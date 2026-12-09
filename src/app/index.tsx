import { useEffect } from 'react';
import { Redirect, router } from 'expo-router';
import { useStore } from 'react-redux';

import LoginScreen from '../screens/LoginScreen';
import { loadRemoteProfile } from '../services/remoteProfile';
import {
  clearSignUpProgress,
  loadProfile,
  loadSignUpProgress,
  markLoggedIn,
  saveProfile,
  saveSignUpProgress,
} from '../storage/profile';
import { useAppDispatch, useAppSelector, type RootState } from '../store';
import {
  profileRestored,
  selectSignUpStepsDone,
  SIGN_UP_STEPS,
  signUpProgressRestored,
  signUpResumed,
} from '../store/profileSlice';

export default function LoginRoute() {
  const dispatch = useAppDispatch();
  const store = useStore<RootState>();
  // A returning user (their profile was loaded, at app start or just now on
  // logging in) skips sign-up and goes straight to Home.
  const isReturningUser = useAppSelector((state) => state.profile.restored);
  // An unfinished sign-up was loaded, at app start or just now on logging in,
  // and the user has not been taken to it yet.
  const resumePending = useAppSelector((state) => state.profile.resumePending);
  const stepsDone = useAppSelector(selectSignUpStepsDone);

  // Continue an unfinished sign-up at the first form that is not done. The
  // finished forms are opened underneath it, so "back" steps through them
  // (already filled in) instead of leaving the user with nowhere to go.
  useEffect(() => {
    if (!resumePending || isReturningUser) return;
    dispatch(signUpResumed());
    for (const step of SIGN_UP_STEPS.slice(0, stepsDone + 1)) router.push(step);
  }, [resumePending, isReturningUser, stepsDone, dispatch]);

  if (isReturningUser) return <Redirect href="/home" />;

  // Runs after the login call has succeeded. Decides where the user goes:
  // Home when their sign-up is complete, the next unfinished form when it is
  // not, and the first sign-up screen when they are new.
  const handleLogin = async () => {
    await markLoggedIn().catch(() => {});

    // 1. Ask the server what it has saved for the account that logged in.
    //    This is what lets someone who signed up before (on this device or
    //    another) skip the forms. If the server cannot be reached, the copy
    //    on this device is used instead.
    const accountId = store.getState().auth.userId;
    if (accountId !== null) {
      try {
        const remote = await loadRemoteProfile(dispatch, accountId);
        if (remote?.details) {
          const { details, japanAddresses, philippineAddresses } = remote;
          if (japanAddresses.length > 0 && philippineAddresses.length > 0) {
            const profile = { userId: accountId, details, japanAddresses, philippineAddresses };
            await saveProfile(profile).then(clearSignUpProgress).catch(() => {});
            dispatch(profileRestored(profile));
          } else {
            // Details are saved but an address is missing: continue sign-up.
            await saveSignUpProgress(remote).catch(() => {});
            dispatch(signUpProgressRestored(remote));
          }
          return;
        }
      } catch (error) {
        console.warn('Could not load the profile from the server', error);
      }
    }

    // 2. Nothing on the server: fall back to what this device has. Marking
    //    the profile as restored triggers the redirect to Home above.
    const profile = await loadProfile();
    if (profile) {
      dispatch(profileRestored(profile));
      return;
    }
    // Someone who started signing up but did not finish continues where they
    // stopped; the effect above takes them there.
    const progress = await loadSignUpProgress();
    if (progress) {
      dispatch(signUpProgressRestored(progress));
      return;
    }

    // 3. A first-time user starts sign-up: the company screen, then their details.
    router.push('/company');
  };

  return <LoginScreen onLogin={handleLogin} />;
}
