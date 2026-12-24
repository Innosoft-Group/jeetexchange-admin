import {
  AccountStatementResponse,
  AddBankPayload,
  BankAccountsResponse,
  BankerApiResponse,
  BankerDashboardResponse,
  BankerRequestResponse,
  ConversionRateResponse,
  CryptoAccountsResponse,
  CryptoAddPayload,
  UpdateRequestPayload,
  UpiAccountsResponse,
  UpiAddPayload,
  WalletAddPayload,
} from '@/types';
import { apiSlice } from './apiSlice';

export const bankerApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    //All Bankers list
    getBankers: builder.query<
      BankerApiResponse,
      { search?: string; fromDate?: string; toDate?: string; page?: number; limit?: number }
    >({
      query: ({ search, fromDate, toDate, page, limit } = {}) => ({
        url: '/banker/admin',
        method: 'GET',
        params: {
          ...(search ? { search } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ts: Date.now(),
        },
      }),
      providesTags: ['Bankers'],
    }),
    //Bankers Status
    updateBankerStatus: builder.mutation<{ message: string }, { id: string | number }>({
      query: ({ id }) => ({
        url: `/banker/active-banker/${id}`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Bankers'],
    }),

    //All Deposit withdraw request
    getDWRequest: builder.query<
      BankerRequestResponse,
      {
        search?: string;
        fromDate?: string;
        toDate?: string;
        page?: number;
        limit?: number;
        isWalletBank?: boolean;
        isCrypto?: boolean;
        isBank?: boolean;
        isUpi?: boolean;
        type?: string;
        status?: string;
        isAdmin?: boolean;
        isWallet?: boolean;
        bankerId?: string | undefined;
        paymentMode?: string | null;
      }
    >({
      query: ({
        search,
        fromDate,
        toDate,
        page,
        limit,
        isWalletBank,
        isCrypto,
        type,
        isBank,
        status,
        isAdmin,
        isWallet,
        bankerId,
        paymentMode,
        isUpi,
      } = {}) => ({
        url: '/banker/all-deposit-withdraw',
        method: 'GET',
        params: {
          type,
          ...(search ? { search } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(isWalletBank ? { isWalletBank } : {}),
          ...(isCrypto ? { isCrypto } : {}),
          ...(isBank ? { isBank } : {}),
          ...(status ? { status } : {}),
          ...(isAdmin ? { isAdmin } : {}),
          ...(isWallet ? { isWallet } : {}),
          ...(isUpi ? { isUpi } : {}),
          ...(bankerId ? { bankerId } : {}),
          ...(paymentMode ? { paymentMode } : {}),
          ts: Date.now(),
        },
      }),
      providesTags: ['Requests'],
    }),
    //handle Request
    updateRequestStatus: builder.mutation<void, UpdateRequestPayload>({
      query: ({ id, status, remark }) => ({
        url: `/banker/${id}`,
        method: 'PATCH',
        body: { status, remark },
      }),
      invalidatesTags: ['Requests', 'Wallet'],
    }),

    //Get All Accounts List
    getWalletBankAccount: builder.query<any, void>({
      query: () => ({
        url: '/payment',
        method: 'GET',
        params: { ts: Date.now() },
      }),
      providesTags: ['Account'],
    }),
    getBankAccount: builder.query<any, void>({
      query: () => ({
        url: '/bank',
        method: 'GET',
        params: { ts: Date.now() },
      }),
      providesTags: ['Account'],
    }),
    getCryptoAccounts: builder.query<
      CryptoAccountsResponse,
      { page?: number; limit?: number } | void
    >({
      query: ({ page, limit } = {}) => ({
        url: '/crypto',
        method: 'GET',
        params: {
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ts: Date.now(),
        },
      }),
      providesTags: ['Crypto'],
    }),
    getCryptoNetwork: builder.query<any, void>({
      query: () => ({
        url: '/crypto/networks',
        method: 'GET',
        params: { ts: Date.now() },
      }),
      providesTags: ['Network'],
    }),

    //Manage Add  Account
    walletAdd: builder.mutation<void, WalletAddPayload>({
      query: (body) => ({
        url: `/payment/ewallet`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Account'],
    }),
    bankAdd: builder.mutation<void, AddBankPayload>({
      query: (body) => ({
        url: `/bank`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Account'],
    }),
    cryptoAdd: builder.mutation<void, CryptoAddPayload>({
      query: (body) => ({
        url: `/crypto`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Crypto'],
    }),

    //Delete Account

    deleteAccount: builder.mutation<void, string>({
      query: (id) => ({
        url: `/payment/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Account'],
    }),
    deleteBankAccount: builder.mutation<void, string>({
      query: (id) => ({
        url: `/bank/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Account'],
    }),
    deleteUpi: builder.mutation<void, string>({
      query: (id) => ({
        url: `/upi/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Upi'],
    }),
    deleteCrypto: builder.mutation<void, string>({
      query: (id) => ({
        url: `/crypto/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Crypto'],
    }),
    //Banker Delete
    deleteBanker: builder.mutation<void, string>({
      query: (id) => ({
        url: `/banker/bankers/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Bankers'],
    }),

    //Accout Active-inactive
    activeInactiveAccounts: builder.mutation<void, string>({
      query: (id) => ({
        url: `/payment/${id}`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Account'],
    }),
    activeInactiveBankAccounts: builder.mutation<void, string>({
      query: (id) => ({
        url: `/bank/activate/${id}`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Account'],
    }),
    activeInactiveCrypto: builder.mutation<void, string>({
      query: (id) => ({
        url: `/crypto/${id}`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Crypto'],
    }),

    //Dashboard
    bankerDashboard: builder.query<
      BankerDashboardResponse,
      { fromDate?: string; toDate?: string; id?: string }
    >({
      query: ({ fromDate, toDate, id }) => {
        const url = id ? `/banker/dashboard/${id}` : `/banker/dashboard`;
        return {
          url,
          method: 'GET',
          params: {
            ...(fromDate && { fromDate }),
            ...(toDate && { toDate }),
            ts: Date.now(),
          },
        };
      },
    }),
    AllbankerDashboard: builder.query<
      BankerDashboardResponse,
      { fromDate?: string; toDate?: string; id?: string }
    >({
      query: ({ fromDate, toDate }) => {
        const url = `/banker/dashboard-admin`;
        return {
          url,
          method: 'GET',
          params: {
            ...(fromDate && { fromDate }),
            ...(toDate && { toDate }),
            ts: Date.now(),
          },
        };
      },
    }),

    //min-max
    minMaxDepositWithdraw: builder.mutation<
      any,
      {
        id: string;
        body: {
          paymentMode: 'Crypto' | 'EWallet' | 'Bank';
          type: 'Credit' | 'Debit';
          minAmount: number;
          maxAmount: number;
        };
      }
    >({
      query: ({ id, body }) => ({
        url: `/banker/${id}/payment-config`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Bankers'],
    }),

    //account statement
    getBankerAccountStatement: builder.query<
      AccountStatementResponse,
      {
        page?: number;
        limit?: number;
        search?: string;
        context?: string;
        fromDate?: string;
        toDate?: string;
      }
    >({
      query: ({ search, fromDate, toDate, page, limit, context }) => ({
        url: '/users/me/transactions',
        method: 'GET',
        params: {
          ...(search ? { search } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(page ? { page } : {}),
          ...(context ? { context } : {}),
          ...(limit ? { limit } : {}),
          ts: Date.now(),
        },
      }),
    }),
    updateCryptoConversionRateSettings: builder.mutation<
      any,
      { cryptoId: number; conversionRate: string }
    >({
      query: ({ cryptoId, conversionRate }) => ({
        url: `/banker/conversion-rate/${cryptoId}`,
        method: 'PATCH',
        body: { conversionRate },
      }),
      invalidatesTags: ['Network'],
    }),
    getUpiAccount: builder.query<UpiAccountsResponse, { page?: number; limit?: number } | void>({
      query: ({ page, limit } = {}) => ({
        url: '/upi',
        method: 'GET',
        params: {
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ts: Date.now(),
        },
      }),
      providesTags: ['Upi'],
    }),
    getBankAccounts: builder.query<BankAccountsResponse, { page?: number; limit?: number } | void>({
      query: ({ page, limit } = {}) => ({
        url: '/bank',
        method: 'GET',
        params: {
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ts: Date.now(),
        },
      }),
      providesTags: ['Account'],
    }),
    upiAdd: builder.mutation<void, UpiAddPayload>({
      query: (body) => ({
        url: `/upi`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Upi'],
    }),
    activeInactiveUpi: builder.mutation<void, string>({
      query: (id) => ({
        url: `/upi/activate/${id}`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Upi'],
    }),
  }),
});

export const {
  useGetBankersQuery,
  useUpdateBankerStatusMutation,
  useGetDWRequestQuery,
  useUpdateRequestStatusMutation,
  useWalletAddMutation,
  useGetBankAccountQuery,
  useBankAddMutation,
  useCryptoAddMutation,
  useGetCryptoNetworkQuery,
  useGetWalletBankAccountQuery,
  useGetCryptoAccountsQuery,
  useDeleteAccountMutation,
  useDeleteBankAccountMutation,
  useDeleteCryptoMutation,
  useActiveInactiveAccountsMutation,
  useActiveInactiveCryptoMutation,
  useDeleteBankerMutation,
  useBankerDashboardQuery,
  useMinMaxDepositWithdrawMutation,
  useGetBankerAccountStatementQuery,
  useAllbankerDashboardQuery,
  useActiveInactiveBankAccountsMutation,
  useUpdateCryptoConversionRateSettingsMutation,
  useGetUpiAccountQuery,
  useGetBankAccountsQuery,
  useDeleteUpiMutation,
  useUpiAddMutation,
  useActiveInactiveUpiMutation,
} = bankerApi;
