import { BetReportsResponse, ExportResponse, ExportsParams } from '@/types';
import apiSlice from './apiSlice';
import { TransactionsParams } from '@/types/accountStatement';

const exportsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAllExports: builder.query<BetReportsResponse, ExportsParams>({
      query: ({ page, limit, status, exportFormat, search, fromDate, toDate }) => ({
        url: '/exports/report/me',
        method: 'GET',
        params: {
          page,
          limit,
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(status ? { status } : {}),
          ...(search ? { search } : {}),
          ...(exportFormat ? { exportFormat } : {}),
          ts: Date.now(),
        },
      }),
    }),

    //Bet list Export
    exportBetList: builder.mutation<
      ExportResponse,
      {
        page?: number;
        limit?: number;
        searchByUserName?: string;
        searchByUserId?: number;
        fromDate?: string;
        toDate?: string;
        sport?: string;
        competitionId?: number;
        eventId?: string;
        market?: string;
        marketId?: string | number;
        reportType?: string;
        status?: string;
        timezone?: string;
        exportFormat: string;
      }
    >({
      query: ({
        page,
        limit,
        searchByUserName,
        fromDate,
        toDate,
        sport,
        market,
        competitionId,
        eventId,
        marketId,
        reportType,
        status,
        timezone,
        exportFormat,
        searchByUserId,
      }) => ({
        url: 'reports/export-bet/report',
        method: 'POST',
        params: {
          ...(timezone ? { timezone } : {}),
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(searchByUserName ? { searchByUserName } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(sport ? { sport } : {}),
          ...(market ? { market } : {}),
          ...(eventId ? { eventId } : {}),
          ...(competitionId ? { competitionId } : {}),
          ...(marketId ? { marketId } : {}),
          ...(reportType ? { reportType } : {}),
          ...(status ? { status } : {}),
          ...(exportFormat ? { exportFormat } : {}),
          ...(searchByUserId ? { searchByUserId } : {}),
        },
      }),
    }),

    //export Casino bet list
    exportCasinoBetList: builder.mutation<
      ExportResponse,
      {
        searchByUserName?: string;
        fromDate?: string;
        toDate?: string;
        page?: number;
        limit?: number;
        reportType?: string;
        gameId?: number | string | undefined;
        status?: string;
        timezone: string;
        exportFormat: string;
        searchByUserId?: number;
      }
    >({
      query: ({
        searchByUserName,
        fromDate,
        toDate,
        reportType,
        page,
        limit,
        gameId,
        status,
        timezone,
        exportFormat,
        searchByUserId,
      }) => ({
        url: '/reports/export-casino/bet-report',
        method: 'POST',
        params: {
          ...(searchByUserName ? { searchByUserName } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(reportType ? { reportType } : {}),
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(gameId ? { gameId } : {}),
          ...(status ? { status } : {}),
          ...(timezone ? { timezone } : {}),
          ...(exportFormat ? { exportFormat } : {}),
          ...(searchByUserId ? { searchByUserId } : {}),
        },
      }),
    }),

    //export pl downline
    exportPlDownline: builder.mutation<
      ExportResponse,
      {
        page?: number;
        limit?: number;
        searchByUserName?: string;
        fromDate?: string;
        toDate?: string;
        timezone: string;
        exportFormat: string;
      }
    >({
      query: ({ page, limit, searchByUserName, fromDate, toDate, exportFormat, timezone }) => ({
        url: '/reports/export-downline/profit-loss',
        method: 'POST',
        params: {
          ...(page && { page }),
          ...(limit && { limit }),
          ...(searchByUserName && { searchByUserName }),
          ...(fromDate && { fromDate }),
          ...(toDate && { toDate }),
          ...(exportFormat && { exportFormat }),
          ...(timezone ? { timezone } : {}),
        },
      }),
    }),

    //export pl by event
    exportPlbyEvent: builder.mutation<
      ExportResponse,
      {
        page?: number;
        limit?: number;
        searchByEvent?: string;
        sport?: string;
        fromDate?: string;
        toDate?: string;
        gameType?: string;
        exportFormat?: string;
        userId?: number;
        timezone?: string;
      }
    >({
      query: ({
        searchByEvent,
        sport,
        fromDate,
        toDate,
        gameType,
        page,
        limit,
        exportFormat,
        userId,
        timezone,
      }) => ({
        url: '/reports/export-event/profit-loss',
        method: 'POST',
        params: {
          ...(searchByEvent ? { searchByEvent } : {}),
          ...(sport ? { sport } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(gameType ? { gameType } : {}),
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(exportFormat && { exportFormat }),
          ...(userId && { userId }),
          ...(timezone ? { timezone } : {}),
        },
      }),
    }),

    //export pl by player
    exportPlbyPlayer: builder.mutation<
      ExportResponse,
      {
        searchByUsername?: string;
        page?: number;
        limit?: number;
        fromDate?: string;
        toDate?: string;
        reportType?: string;
        exportFormat: string;
        timezone: string;
      }
    >({
      query: ({
        searchByUsername,
        page,
        limit,
        fromDate,
        toDate,
        reportType,
        exportFormat,
        timezone,
      }) => ({
        url: 'reports/export-player/profit-loss',
        method: 'POST',
        params: {
          ...(searchByUsername ? { searchByUsername } : {}),
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(reportType ? { reportType } : {}),
          ...(exportFormat ? { exportFormat } : {}),
          ...(timezone ? { timezone } : {}),
        },
      }),
    }),

    //export casino player
    exportPlCasinoDownline: builder.mutation<
      ExportResponse,
      {
        page?: number;
        limit?: number;
        fromDate?: string;
        toDate?: string;
        searchByUserName?: string;
        transactionLimit?: number;
        exportFormat?: string;
        timezone: string;
      }
    >({
      query: ({ page, limit, searchByUserName, fromDate, toDate, exportFormat, timezone }) => ({
        url: '/reports/export-casino/downline',
        method: 'POST',
        params: {
          ...(searchByUserName ? { searchByUserName } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(exportFormat ? { exportFormat } : {}),
          ...(timezone ? { timezone } : {}),
        },
      }),
    }),

    exportPlCasinoPlayer: builder.mutation<
      ExportResponse,
      {
        searchByUserName?: string;
        page?: number;
        limit?: number;
        fromDate?: string;
        toDate?: string;
        reportType?: string;
        exportFormat: string;
        timezone: string;
        searchByUserId?: number;
      }
    >({
      query: ({
        searchByUserName,
        page,
        limit,
        fromDate,
        toDate,
        reportType,
        exportFormat,
        timezone,
        searchByUserId,
      }) => ({
        url: '/reports/export-casino/player/profit-loss',
        method: 'POST',
        params: {
          ...(searchByUserName ? { searchByUserName } : {}),
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(reportType ? { reportType } : {}),
          ...(exportFormat ? { exportFormat } : {}),
          ...(timezone ? { timezone } : {}),
          ...(searchByUserId ? { searchByUserId } : {}),
        },
      }),
    }),

    //Bussiness Report
    //Export Deposit
    exportDeposit: builder.mutation<
      ExportResponse,
      {
        page?: number;
        limit?: number;
        category?: string;
        fromDate?: string;
        toDate?: string;
        search?: string;
        reportType?: string;
        exportFormat: string;
        timezone: string;
      }
    >({
      query: ({
        page,
        limit,
        category,
        fromDate,
        toDate,
        search,
        reportType,
        exportFormat,
        timezone,
      }) => ({
        url: '/bussiness-report/export-deposit',
        method: 'POST',
        params: {
          page,
          limit,
          category,
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(search ? { search } : {}),
          ...(reportType ? { reportType } : {}),
          ...(exportFormat ? { exportFormat } : {}),
          ...(timezone ? { timezone } : {}),
        },
      }),
    }),

    //Export Deposit
    exportWithdraw: builder.mutation<
      ExportResponse,
      {
        page?: number;
        limit?: number;
        fromDate?: string;
        toDate?: string;
        search?: string;
        reportType?: string;
        exportFormat: string;
        timezone: string;
      }
    >({
      query: ({ page, limit, fromDate, toDate, search, reportType, exportFormat, timezone }) => ({
        url: '/bussiness-report/export-withdrawal',
        method: 'POST',
        params: {
          page,
          limit,
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(search ? { search } : {}),
          ...(reportType ? { reportType } : {}),
          ...(exportFormat ? { exportFormat } : {}),
          ...(timezone ? { timezone } : {}),
        },
      }),
    }),

    //Export Login
    exportLogin: builder.mutation<
      ExportResponse,
      {
        page?: number;
        limit?: number;
        fromDate?: string;
        toDate?: string;
        search?: string;
        reportType?: string;
        exportFormat: string;
        timezone: string;
      }
    >({
      query: ({ page, limit, fromDate, toDate, search, reportType, exportFormat, timezone }) => ({
        url: '/bussiness-report/export-logins',
        method: 'POST',
        params: {
          page,
          limit,
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(search ? { search } : {}),
          ...(reportType ? { reportType } : {}),
          ...(exportFormat ? { exportFormat } : {}),
          ...(timezone ? { timezone } : {}),
        },
      }),
    }),

    //Export SignUp
    exportSignUp: builder.mutation<
      ExportResponse,
      {
        page?: number;
        limit?: number;
        fromDate?: string;
        toDate?: string;
        search?: string;
        reportType?: string;
        exportFormat: string;
        timezone: string;
      }
    >({
      query: ({ page, limit, fromDate, toDate, search, reportType, exportFormat, timezone }) => ({
        url: '/bussiness-report/export-signups',
        method: 'POST',
        params: {
          page,
          limit,
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(search ? { search } : {}),
          ...(reportType ? { reportType } : {}),
          ...(exportFormat ? { exportFormat } : {}),
          ...(timezone ? { timezone } : {}),
        },
      }),
    }),

    //Export Active User
    exportActiveUser: builder.mutation<
      ExportResponse,
      {
        page?: number;
        limit?: number;
        fromDate?: string;
        toDate?: string;
        search?: string;
        reportType?: string;
        exportFormat: string;
        timezone: string;
      }
    >({
      query: ({ page, limit, fromDate, toDate, search, reportType, exportFormat, timezone }) => ({
        url: '/bussiness-report/export-active-users',
        method: 'POST',
        params: {
          page,
          limit,
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(search ? { search } : {}),
          ...(reportType ? { reportType } : {}),
          ...(exportFormat ? { exportFormat } : {}),
          ...(timezone ? { timezone } : {}),
        },
      }),
    }),

    //Export Idle User
    exportIdleUser: builder.mutation<
      ExportResponse,
      {
        page?: number;
        limit?: number;
        fromDate?: string;
        toDate?: string;
        search?: string;
        reportType?: string;
        exportFormat: string;
        timezone: string;
      }
    >({
      query: ({ page, limit, fromDate, toDate, search, reportType, exportFormat, timezone }) => ({
        url: '/bussiness-report/export-idle-users',
        method: 'POST',
        params: {
          page,
          limit,
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(search ? { search } : {}),
          ...(reportType ? { reportType } : {}),
          ...(exportFormat ? { exportFormat } : {}),
          ...(timezone ? { timezone } : {}),
        },
      }),
    }),

    //Export inactive users
    exportInactiveUser: builder.mutation<
      ExportResponse,
      {
        username?: string;
        page?: number;
        limit?: number;
        rollId?: number;
        level?: number;
        fromDate?: string;
        toDate?: string;
        status?: string;
        exportFormat: string;
        timezone: string;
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
        exportFormat,
        timezone,
      }) => ({
        url: 'users/export-subuser',
        method: 'POST',
        params: {
          ...(username ? { username } : {}),
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(rollId ? { rollId } : {}),
          ...(level ? { level } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(status ? { status } : {}),
          ...(exportFormat ? { exportFormat } : {}),
          ...(timezone ? { timezone } : {}),
        },
      }),
    }),

    exportActivityLog: builder.mutation<
      ExportResponse,
      {
        page?: number;
        limit?: number;
        fromDate?: string;
        toDate?: string;
        exportFormat: string;
        timezone: string;
        userId?: string | number;
        searchByUserId?: string | number;
      }
    >({
      query: ({
        page,
        limit,
        fromDate,
        toDate,
        exportFormat,
        timezone,
        userId,
        searchByUserId,
      }) => ({
        url: '/activity-log/export',
        method: 'POST',
        params: {
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(exportFormat ? { exportFormat } : {}),
          ...(timezone ? { timezone } : {}),
          ...(userId ? { userId } : {}),
          ...(searchByUserId ? { searchByUserId } : {}),
        },
      }),
    }),

    exportAccountStatement: builder.mutation<ExportResponse, TransactionsParams>({
      query: ({
        search,
        page,
        limit,
        walletType,
        type,
        fromDate,
        toDate,
        context,
        exportFormat,
        timezone,
        recordType,
        userId,
      }) => ({
        url: '/users/transactions/export-userTransaction',
        method: 'POST',
        params: {
          ...(search ? { search } : {}),
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(type ? { type } : {}),
          ...(walletType ? { walletType } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(context ? { context } : {}),
          ...(exportFormat ? { exportFormat } : {}),
          ...(timezone ? { timezone } : {}),
          ...(recordType ? { recordType } : {}),
          ...(userId ? { userId } : {}),
        },
      }),
    }),

    exportAffiliateList: builder.mutation<
      ExportResponse,
      {
        page?: number;
        limit?: number;
        search?: string;
        fromDate?: string;
        toDate?: string;
        status?: 'Active' | 'Inactive';
        exportFormat: string;
        timezone: string;
      }
    >({
      query: ({ page, limit, search, fromDate, toDate, status, exportFormat, timezone }) => ({
        url: '/affiliate/export-list',
        method: 'POST',
        params: {
          ...(page && { page }),
          ...(limit && { limit }),
          ...(search && { search }),
          ...(fromDate && { fromDate }),
          ...(toDate && { toDate }),
          ...(status && { status }),
          ...(exportFormat ? { exportFormat } : {}),
          ...(timezone ? { timezone } : {}),
        },
      }),
    }),

    exportDepositWithdrawRequest: builder.mutation<
      ExportResponse,
      {
        search?: string;
        fromDate?: string;
        toDate?: string;
        page?: number;
        limit?: number;
        type?: string;
        paymentMode?: string | null;
        status?: string;
        isAdmin?: boolean;
        isWallet?: boolean;
        bankerId?: string | undefined;
        exportFormat: string;
        timezone: string;
        isUpi?: string;
        isBank?: string;
      }
    >({
      query: ({
        search,
        fromDate,
        toDate,
        page,
        limit,
        type,
        paymentMode,
        status,
        isAdmin,
        isWallet,
        bankerId,
        exportFormat,
        timezone,
        isUpi,
        isBank,
      }) => ({
        url: '/banker/export-deposit-withdraw',
        method: 'POST',
        params: {
          type,
          ...(search ? { search } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(paymentMode ? { paymentMode } : {}),
          ...(status ? { status } : {}),
          ...(isAdmin ? { isAdmin } : {}),
          ...(isWallet ? { isWallet } : {}),
          ...(bankerId ? { bankerId } : {}),
          ...(exportFormat ? { exportFormat } : {}),
          ...(timezone ? { timezone } : {}),
          ...(isUpi ? { isUpi } : {}),
          ...(isBank ? { isBank } : {}),
        },
      }),
    }),

    exportBonusStatement: builder.mutation<
      ExportResponse,
      {
        page?: number;
        limit?: number;
        search?: string;
        fromDate?: string;
        toDate?: string;
        status?: string;
        category?: string;
        type?: string;
        exportFormat: string;
        timezone: string;
        releaseType?: string;
        approvalType?: string;
      }
    >({
      query: ({
        page,
        limit,
        fromDate,
        toDate,
        status,
        search,
        type,
        exportFormat,
        timezone,
        releaseType,
        approvalType,
      }) => ({
        url: '/bonuses/export-statement',
        method: 'POST',
        params: {
          ...(page !== undefined && { page }),
          ...(limit !== undefined && { limit }),
          ...(search && { search }),
          ...(fromDate && { fromDate }),
          ...(toDate && { toDate }),
          ...(status && status !== 'All' && { status }),
          ...(type && type !== 'All' && { type }),
          ...(exportFormat ? { exportFormat } : {}),
          ...(timezone ? { timezone } : {}),
          ...(releaseType ? { releaseType } : {}),
          ...(approvalType ? { approvalType } : {}),
        },
      }),
    }),

    exportTransactionHistory: builder.mutation<
      ExportResponse,
      {
        page?: number;
        limit?: number;
        search?: string;
        fromDate?: string;
        toDate?: string;
        userId: number;
        exportFormat: string;
        timezone: string;
      }
    >({
      query: ({ search, fromDate, toDate, page, limit, userId, exportFormat, timezone }) => ({
        url: '/users/transactions/deposit-withdraw/export',
        method: 'POST',
        params: {
          ...(search ? { search } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(userId ? { userId } : {}),
          ...(exportFormat ? { exportFormat } : {}),
          ...(timezone ? { timezone } : {}),
        },
      }),
    }),

    exportGameAccountStatement: builder.mutation<ExportResponse, TransactionsParams>({
      query: ({
        search,
        page,
        limit,
        walletType,
        type,
        fromDate,
        toDate,
        context,
        exportFormat,
        timezone,
        recordType,
        userId,
      }) => ({
        url: 'users/transactions/export-game-transactions',
        method: 'POST',
        params: {
          ...(search ? { search } : {}),
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(type ? { type } : {}),
          ...(walletType ? { walletType } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(context ? { context } : {}),
          ...(exportFormat ? { exportFormat } : {}),
          ...(timezone ? { timezone } : {}),
          ...(recordType ? { recordType } : {}),
          ...(userId ? { userId } : {}),
        },
      }),
    }),
  }),
});

export const {
  useGetAllExportsQuery,
  useExportBetListMutation,
  useExportCasinoBetListMutation,
  useExportPlDownlineMutation,
  useExportPlbyEventMutation,
  useExportPlbyPlayerMutation,
  useExportPlCasinoDownlineMutation,
  useExportPlCasinoPlayerMutation,
  useExportDepositMutation,
  useExportWithdrawMutation,
  useExportActiveUserMutation,
  useExportIdleUserMutation,
  useExportLoginMutation,
  useExportSignUpMutation,
  useExportInactiveUserMutation,
  useExportActivityLogMutation,
  useExportAccountStatementMutation,
  useExportAffiliateListMutation,
  useExportDepositWithdrawRequestMutation,
  useExportBonusStatementMutation,
  useExportTransactionHistoryMutation,
  useExportGameAccountStatementMutation,
} = exportsApi;
