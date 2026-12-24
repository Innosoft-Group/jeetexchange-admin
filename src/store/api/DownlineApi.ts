import {
  AccountSummaryres,
  AccountSummaryResponse,
  CasinoProfitLossResponse,
  EventProfitLossResponse,
  MembersResponse,
  SportPermissionResponse,
  TransactionHistoryResponse,
  UpdateSportPermissionBody,
} from '@/types';
import apiSlice from './apiSlice';

export type OwnerMfaMethodStatus = {
  configured: boolean;
  pending: boolean;
};

export type OwnerMfaStatusResponse = {
  isMfaEnabled: boolean;
  activeMethod: 'GOOGLE' | null;
  totp?: OwnerMfaMethodStatus | boolean;
};

export const downlineApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getMembers: builder.query<
      MembersResponse,
      {
        username?: string;
        page?: number;
        limit?: number;
        rollId?: number;
        level?: number;
        fromDate?: string;
        toDate?: string;
        status?: string;
        settlement?: boolean;
      }
    >({
      query: ({
        username,
        page,
        limit,
        rollId,
        level,
        fromDate,
        toDate,
        status,
        settlement,
      } = {}) => ({
        url: 'users/me/sub-users',
        method: 'GET',
        params: {
          ...(username ? { username } : {}),
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(rollId ? { rollId } : {}),
          ...(level ? { level } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(status ? { status } : {}),
          ...(settlement ? { settlement } : {}),
          ts: Date.now(),
        },
      }),
      providesTags: ['Members'],
    }),
    getSubMembers: builder.query<
      MembersResponse,
      {
        username?: string;
        page?: number;
        limit?: number;
        level?: number;
        fromDate?: string;
        toDate?: string;
        userId?: string | undefined;
        status?: string;
        upline?: string;
        rollId?: number;
      }
    >({
      query: ({
        username,
        page,
        limit,
        level,
        fromDate,
        toDate,
        userId,
        status,
        upline,
        rollId,
      } = {}) => ({
        url: `/users/sub-users/${userId}`,
        method: 'GET',
        params: {
          ...(username ? { username } : {}),
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(level ? { level } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(status ? { status } : {}),
          ...(upline ? { upline } : {}),
          ...(rollId ? { rollId } : {}),
          ts: Date.now(),
        },
      }),
    }),
    getAccountSummary: builder.query<
      AccountSummaryResponse,
      { userId: string | undefined; path: string | undefined }
    >({
      query: ({ userId, path }) => ({
        url: `/users/account/summary/${userId}/${path}`,
        method: 'GET',
        params: { ts: Date.now() },
      }),
      providesTags: ['Account'],
    }),
    updateCommission: builder.mutation<
      { success: boolean; message: string },
      { userId: string; parentCommision: number }
    >({
      query: ({ userId, parentCommision }) => ({
        url: `/users/change-parent-commission/${userId}`,
        method: 'PATCH',
        body: { parentCommision },
      }),
      invalidatesTags: ['Account', 'Members'],
    }),
    getCasinoDetail: builder.query<
      CasinoProfitLossResponse,
      { fromDate?: string; toDate?: string; userId: number }
    >({
      query: ({ userId, fromDate, toDate }) => ({
        url: `/casino/profit/loss/${userId}`,
        method: 'GET',
        params: {
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ts: Date.now(),
        },
      }),
    }),

    addCreditRefrence: builder.mutation<
      any,
      {
        amount: number;
        fromAccount: string;
        toAccount: string;
        userId: string;
      }
    >({
      query: ({ userId, amount, ...body }) => ({
        url: `/users/${userId}/wallets/give/credit-limit`,
        method: 'POST',
        body: {
          creditLimit: amount,
          ...body,
        },
      }),
      invalidatesTags: ['Members', 'Wallet'],
    }),

    changeStatus: builder.mutation<any, { userId: number; status: string }>({
      query: ({ userId, status }) => ({
        // url: `/privileges/change-status/${userId}`,
        url: `/users/change-status/${userId}`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Members'],
    }),
    changeUserAccess: builder.mutation<{ success: boolean }, { userId: string | number }>({
      query: ({ userId }) => ({
        url: `/users/change/${userId}`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Members'],
    }),
    getSportPermission: builder.query<SportPermissionResponse, { userId: string | undefined }>({
      query: ({ userId }) => ({
        url: `/sports-permission/${userId}`,
        method: 'GET',
        params: { ts: Date.now() },
      }),
    }),
    updateSportPermission: builder.mutation<
      any,
      { userId: string; body: UpdateSportPermissionBody }
    >({
      query: ({ userId, body }) => ({
        url: `/sports-permission/${userId}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Members'],
    }),

    updateTransactionCode: builder.mutation<{ success: boolean; message: string }, void>({
      query: () => ({
        url: 'users/transaction-code/viewed',
        method: 'POST',
      }),
    }),

    //transaction history
    getTransactionHistory: builder.query<
      TransactionHistoryResponse,
      {
        page?: number;
        limit?: number;
        search?: string;
        fromDate?: string;
        toDate?: string;
        userId: number;
      }
    >({
      query: ({ search, fromDate, toDate, page, limit, userId }) => ({
        url: `users/transactions/deposit-withdraw/${userId}`,
        method: 'GET',
        params: {
          ...(search ? { search } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(userId ? { userId } : {}),
          ts: Date.now(),
        },
      }),
    }),

    getUserPlbyEvent: builder.query<
      EventProfitLossResponse,
      {
        searchByEvent?: string;
        sport?: string;
        fromDate?: string;
        toDate?: string;
        gameType?: string;
        page?: number;
        limit?: number;
        userId?: number;
      }
    >({
      query: ({ searchByEvent, sport, fromDate, toDate, gameType, userId, page, limit }) => ({
        url: '/reports/event/profitloss',
        method: 'GET',
        params: {
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(searchByEvent ? { searchByEvent } : {}),
          ...(sport ? { sport } : {}),
          ...(gameType ? { gameType } : {}),
          ...(userId ? { userId } : {}),
          ts: Date.now(),
        },
      }),
    }),
    getSummary: builder.query<
      AccountSummaryres,
      {
        username?: string;
        page?: number;
        limit?: number;
        rollId?: number;
        level?: number;
        fromDate?: string;
        toDate?: string;
        status?: string;
      }
    >({
      query: ({ username, page, limit, rollId, level, fromDate, toDate, status }) => ({
        url: '/users/summary',
        method: 'GET',
        params: {
          ...(username ? { username } : {}),
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(rollId ? { rollId } : {}),
          ...(level ? { level } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(status ? { status } : {}),
          ts: Date.now(),
        },
      }),
      providesTags: ['BalanceSummaryDataApi'],
    }),
    settlement: builder.mutation<
      any,
      {
        userId: string;
        type: 'deposit' | 'withdraw';
        amount: number;
        remark: string | undefined;
        transactionCode?: string;
      }
    >({
      query: ({ userId, type, amount, remark, transactionCode }) => ({
        url: `/users/${userId}/wallets/settlement`,
        method: 'POST',
        body: {
          type,
          amount,
          ...(remark ? { remark } : {}),
          ...(transactionCode ? { transactionCode } : {}),
        },
      }),
      invalidatesTags: ['Members', 'Wallet'],
    }),
    bulkSettlement: builder.mutation<
      any,
      {
        userId: string;
        entries: {
          userId: number;
          type: 'deposit' | 'withdraw';
          amount: number;
          remark?: string;
        }[];
        transactionCode?: string;
      }
    >({
      query: ({ userId, entries, transactionCode }) => ({
        url: `/users/${userId}/wallets/bulk-settlement`,
        method: 'POST',
        body: {
          entries,
          ...(transactionCode ? { transactionCode } : {}),
        },
      }),
      invalidatesTags: ['Members', 'Wallet'],
    }),
    getOwnerMfaStatus: builder.query<OwnerMfaStatusResponse, { userId: string; role: string }>({
      query: ({ userId, role }) => ({
        url: '/mfa/owner/status',
        method: 'GET',
        params: { userId, role, ts: Date.now() },
      }),
    }),
    disableOwnerMfa: builder.mutation<{ status: 'INACTIVE' }, { userId: string; role: string }>({
      query: ({ userId, role }) => ({
        url: '/mfa/owner/disable',
        method: 'POST',
        body: { userId, role },
      }),
    }),
  }),
});

export const {
  useGetOwnerMfaStatusQuery,
  useDisableOwnerMfaMutation,
  useGetMembersQuery,
  useGetSubMembersQuery,
  useGetAccountSummaryQuery,
  useGetCasinoDetailQuery,
  useAddCreditRefrenceMutation,
  useChangeStatusMutation,
  useChangeUserAccessMutation,
  useGetSportPermissionQuery,
  useUpdateSportPermissionMutation,
  useGetTransactionHistoryQuery,
  useUpdateTransactionCodeMutation,
  useGetUserPlbyEventQuery,
  useGetSummaryQuery,
  useSettlementMutation,
  useBulkSettlementMutation,
  useUpdateCommissionMutation,
} = downlineApi;
