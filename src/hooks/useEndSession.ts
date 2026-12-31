import { useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout as clearAuth } from '@/store';
import apiSlice from '@/store/api/apiSlice';
import { useLogoutMutation } from '@/store/api/authApi';
import { clearUser } from '@/store/slices/userSlice';

/** Logs out and opens the login page, even when the logout request fails. */
export const useEndSession = () => {
  const [logout, { isLoading }] = useLogoutMutation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const endSession = useCallback(async () => {
    try {
      await logout().unwrap();
    } catch {
      // The local session must still end, otherwise the user is stuck on this account.
    } finally {
      dispatch(clearAuth());
      dispatch(clearUser());
      dispatch(apiSlice.util.resetApiState());
      navigate('/login', { replace: true });
    }
  }, [logout, dispatch, navigate]);

  return { endSession, isEnding: isLoading };
};
