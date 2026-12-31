import { configureStore, Middleware } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { authSlice, setToken } from './slices/authSlice';
import { apiSlice } from './api/apiSlice';
import { clearUser, userReducer } from './slices/userSlice';
import { clearAvailableRoles, roleReducer } from './slices/availableRolesSlice';

// Every login goes through setToken. Drop the previous account's data first, so
// it can't show up under the new account.
const clearPreviousAccount: Middleware =
  ({ dispatch }) =>
  (next) =>
  (action) => {
    if (setToken.match(action)) {
      dispatch(clearUser());
      dispatch(clearAvailableRoles());
      dispatch(apiSlice.util.resetApiState());
    }
    return next(action);
  };

export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    api: apiSlice.reducer,
    user: userReducer,
    roles: roleReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }).concat(apiSlice.middleware, clearPreviousAccount),
  devTools: import.meta.env.DEV,
});

setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Export action creators
export const { logout } = authSlice.actions;
