import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { getStoredToken, removeStoredToken, storeToken } from '@/utils/authToken';

interface AuthState {
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  user?: string;
}

// 👇 Get this tab's token, so a refresh keeps its own account
const initialToken = getStoredToken();

const initialState: AuthState = {
  accessToken: initialToken,
  isAuthenticated: Boolean(initialToken),
  isLoading: false,
  error: null,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },

    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.isLoading = false;
    },

    // ✅ Set token after successful login
    setToken: (state, action: PayloadAction<string>) => {
      const token = action.payload;
      state.accessToken = token;
      state.isAuthenticated = true;
      state.error = null;
      state.isLoading = false;

      storeToken(token);
    },

    // ✅ Remove token on logout
    logout: (state) => {
      state.accessToken = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.error = null;

      removeStoredToken();
    },
  },
});

export const { setLoading, setError, setToken, logout } = authSlice.actions;
export default authSlice.reducer;
