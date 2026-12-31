import { createApi, fetchBaseQuery, type FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import { type RootState } from '@/store';
import { getStoredToken, removeStoredToken } from '@/utils/authToken';
import { DW_AUTO_REFRESH_STORAGE_KEY } from '@/utils/storageKeys';

const baseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_BASE_URL || '/api',
  prepareHeaders: (headers, { getState, endpoint }) => {
    // "Login as" token exchange must be anonymous - a stale/foreign session
    // token already sitting in cookies on the agent panel must not be sent here,
    // otherwise the backend can short-circuit before it verifies the code.
    if (endpoint === 'verifyLoginToken') {
      return headers;
    }
    const token = (getState() as RootState).auth.accessToken;
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

// Some API errors are plain text, not JSON. Show that text to the user instead
// of the JSON parsing error. HTML error pages get a general message.
const readPlainTextError = (error: FetchBaseQueryError): FetchBaseQueryError => {
  if (error.status !== 'PARSING_ERROR' || error.originalStatus < 400) return error;
  const text = error.data.trim();
  const message = text && !text.startsWith('<') ? text : 'Something went wrong. Please try again.';
  return { status: error.originalStatus, data: { message } };
};

const baseQueryWithReauth = async (args: any, api: any, extraOptions: any) => {
  const getToken = () => (api.getState() as RootState).auth.accessToken;
  const requestToken = getToken();
  const result = await baseQuery(args, api, extraOptions);
  // A late 401 for a previous account must not end the account now logged in.
  if (result.error && result.error.status === 401 && getToken() === requestToken) {
    console.warn('Unauthorized! Logging out user...');
    removeStoredToken();
    localStorage.removeItem(DW_AUTO_REFRESH_STORAGE_KEY);
    setTimeout(() => {
      if (window.location.pathname === '/login' || getStoredToken()) return;
      window.location.href = '/login';
    }, 2000);
  }
  // After the 401 check, so a wrong MFA code sent as plain text doesn't log the user out.
  return result.error ? { ...result, error: readPlainTextError(result.error) } : result;
};

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  refetchOnMountOrArgChange: true,
  keepUnusedDataFor: 0,
  tagTypes: [
    'User',
    'MfaStatus',
    'Auth',
    'FeatureFlags',
    'Common',
    'Bankers',
    'Account',
    'Crypto',
    'Requests',
    'GetNotification',
    'AdminNotification',
    'Members',
    'GetBanner',
    'Casino',
    'Getsupport',
    'Event',
    'Market',
    'Fixture',
    'BetConfig',
    'getBonus',
    'Affiliates',
    'AffiliateSlabs',
    'AffiliateSlabHistory',
    'SystemSettings',
    'Wallet',
    'Provider',
    'ConversionRate',
    'Network',
    'Bonus',
    'BonusApplicants',
    'BalanceSummary',
    'UserManagement',
    'GameAnalytics',
    'CasinoAnalytics',
    'BusinessAnalytics',
    'TopUsers',
    'TopCategories',
    'DeviceBreakdown',
    'BonusAnalytics',
    'LoginSummary',
    'LiveGames',
    'BalanceSummaryDataApi',
    'Upi',
    'GeneralSettings',
    'accessMember',
    'UserSummary',
    'MatchOddsCommission',
    'MatchOddsCommissionReport',
    'BetVoid',
  ],
  endpoints: () => ({}),
});

// Export hooks for usage in functional components
export const {
  util: { getRunningQueriesThunk },
} = apiSlice;

// Export the api slice for use in store
export default apiSlice;
