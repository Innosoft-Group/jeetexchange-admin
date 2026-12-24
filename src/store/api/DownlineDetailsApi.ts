import { ActivityLogsResponce, BetReportResponse, CasinoBetResponse } from '@/types';
import apiSlice from './apiSlice';

export const downlineDetailsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getLoginHistory: builder.query<
      ActivityLogsResponce,
      {
        userId: number | string;
        page?: number;
        limit?: number;
        fromDate?: string;
        toDate?: string;
      }
    >({
      query: ({ userId, page, limit, fromDate, toDate }) => ({
        url: `activity-log/${userId}`,
        method: 'GET',
        params: {
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(userId ? { userId } : {}),
          ts: Date.now(),
        },
      }),
      providesTags: ['Members'],
    }),
    getUserBetList: builder.query<
      BetReportResponse,
      {
        page?: number;
        limit?: number;
        searchByUserName?: string;
        fromDate?: string;
        toDate?: string;
        sport?: string;
        competitionId?: number;
        eventId?: string;
        market?: string;
        marketId?: string | number;
        searchByUserId?: number;
        reportType?: string;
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
        searchByUserId,
        reportType,
      }) => ({
        url: '/reports/bet',
        method: 'GET',
        params: {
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
          ...(searchByUserId ? { searchByUserId } : {}),
          ...(reportType ? { reportType } : {}),
          ts: Date.now(),
        },
      }),
    }),
    getUserCasinoBetList: builder.query<
      CasinoBetResponse,
      {
        searchByUserName?: string;
        fromDate?: string;
        toDate?: string;
        page?: number;
        limit?: number;
        searchByUserId?: number;
        reportType?: string;
        gameId?: number | string | undefined;
      }
    >({
      query: ({
        searchByUserName,
        fromDate,
        toDate,
        searchByUserId,
        reportType,
        gameId,
        page,
        limit,
      }) => ({
        url: 'reports/casino-bet',
        method: 'GET',
        params: {
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(searchByUserName ? { searchByUserName } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(searchByUserId ? { searchByUserId } : {}),
          ...(reportType ? { reportType } : {}),
          ...(gameId ? { gameId } : {}),
          ts: Date.now(),
        },
      }),
    }),
  }),
});
export const { useGetLoginHistoryQuery, useGetUserBetListQuery, useGetUserCasinoBetListQuery } =
  downlineDetailsApi;
