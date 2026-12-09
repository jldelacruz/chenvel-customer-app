import { useEffect, useState } from 'react';
import { useStore } from 'react-redux';

import { loadRemoteProfile } from '../services/remoteProfile';
import { clearSignUpProgress, saveProfile } from '../storage/profile';
import { useAppDispatch, type RootState } from '../store';
import { profileRestored } from '../store/profileSlice';

/**
 * Loads the user's details and addresses from the server when the calling
 * screen opens, and replaces the copy in the app (and on the device) with
 * them. Returns true while that is in progress.
 *
 * The server's copy is only taken when it is complete: details plus at least
 * one address of each kind. If the server has less, or cannot be reached, the
 * copy already in the app is left as it is.
 */
export function useServerProfile(): boolean {
  const dispatch = useAppDispatch();
  const store = useStore<RootState>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const refresh = async () => {
      const { auth, profile: current } = store.getState();
      // The account id arrives with the login; a returning user's background
      // sign-in may not have finished yet, in which case the id saved with
      // the profile (the same id) is used.
      const accountId = auth.userId ?? current.userId;
      if (accountId === null) return;

      const remote = await loadRemoteProfile(dispatch, accountId);
      if (cancelled || !remote?.details) return;
      if (remote.japanAddresses.length === 0 || remote.philippineAddresses.length === 0) return;

      // The server returns the agent's id but not its name, so the name the
      // app already has is kept when it is still the same agent.
      const sameAgent = current.details?.agentId === remote.details.agentId;
      const profile = {
        userId: accountId,
        details: {
          ...remote.details,
          agentName: sameAgent ? (current.details?.agentName ?? '') : remote.details.agentName,
        },
        japanAddresses: remote.japanAddresses,
        philippineAddresses: remote.philippineAddresses,
      };
      dispatch(profileRestored(profile));
      await saveProfile(profile).then(clearSignUpProgress);
    };

    refresh()
      .catch((error) => console.warn('Could not load the profile from the server', error))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [dispatch, store]);

  return loading;
}
