import {
  ActivityLogsResponce,
  BetReportResponse,
  CasinoBetResponse,
  CasinoDownlineProfitLossParams,
  CasinoDownlineProfitLossResponse,
  CasinoPlayerProfitLossResponse,
  EventManagementResponse,
  EventProfitLossResponse,
  MarketProfitLossResponse,
  PartyWinLoseParams,
  PartyWinLoseResponse,
  PlayerProfitLossResponse,
  PlDownlineResponse,
} from '@/types';
import apiSlice from './apiSlice';

const reportsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    //Bet-List
    getBetList: builder.query<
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
        reportType?: string;
        status?: string;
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
          ...(reportType ? { reportType } : {}),
          ...(status ? { status } : {}),

          ts: Date.now(),
        },
      }),
    }),

    //Pl by downline
    getPlDownline: builder.query<
      PlDownlineResponse,
      {
        page?: number;
        limit?: number;
        searchByUserName?: string;
        fromDate?: string;
        toDate?: string;
        userId?: string;
      }
    >({
      query: ({ page, limit, searchByUserName, fromDate, toDate, userId }) => {
        const baseUrl = 'reports/downline/profitloss';
        return {
          url: userId ? `${baseUrl}/${userId}` : baseUrl,
          method: 'GET',
          params: {
            ...(page && { page }),
            ...(limit && { limit }),
            ...(searchByUserName && { searchByUserName }),
            ...(fromDate && { fromDate }),
            ...(toDate && { toDate }),
            ts: Date.now(),
          },
        };
      },
    }),

    getEventByCompetitionId: builder.query<
      EventManagementResponse,
      { competitionId: number | undefined }
    >({
      query: ({ competitionId }) => ({
        url: '/events',
        method: 'GET',
        params: {
          ...(competitionId ? { competitionId } : {}),
          ts: Date.now(),
        },
      }),
      providesTags: ['Event'],
    }),

    //Get pl by player
    getPlbyPlayer: builder.query<
      PlayerProfitLossResponse,
      {
        searchByUsername?: string;
        page?: number;
        limit?: number;
        fromDate?: string;
        toDate?: string;
        reportType?: string;
      }
    >({
      query: ({ searchByUsername, page, limit, fromDate, toDate, reportType }) => ({
        url: '/reports/player/profitloss',
        method: 'GET',
        params: {
          ...(searchByUsername ? { searchByUsername } : {}),
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(reportType ? { reportType } : {}),

          ts: Date.now(),
        },
      }),
    }),

    //pl by event
    getPlbyEvent: builder.query<
      EventProfitLossResponse,
      {
        page?: number;
        limit?: number;
        searchByEvent?: string;
        sport?: string;
        fromDate?: string;
        toDate?: string;
        gameType?: string;
      }
    >({
      query: ({ searchByEvent, sport, fromDate, toDate, gameType, page, limit }) => ({
        url: '/reports/event/profitloss',
        method: 'GET',
        params: {
          ...(searchByEvent ? { searchByEvent } : {}),
          ...(sport ? { sport } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(gameType ? { gameType } : {}),
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),

          ts: Date.now(),
        },
      }),
    }),

    //pl by market
    getPlbyMarket: builder.query<
      MarketProfitLossResponse,
      { id: string; memberid?: string; page?: number; limit?: number }
    >({
      query: ({ id, page, limit, memberid }) => ({
        url: `reports/market/profitloss/${id}`,
        method: 'GET',
        params: {
          ...(memberid ? { memberid } : {}),
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ts: Date.now(),
        },
      }),
    }),
    //pl by market users
    getPlbyMarketUsers: builder.query<
      MarketProfitLossResponse,
      { id: string; memberid?: string; page?: number; limit?: number }
    >({
      query: ({ id, page, limit, memberid }) => ({
        url: `reports/market/profitloss/${id}/${memberid}`,
        method: 'GET',
        params: {
          // ...(memberid ? { memberid } : {}),
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ts: Date.now(),
        },
      }),
    }),

    getCasinoBetList: builder.query<
      CasinoBetResponse,
      {
        searchByUserName?: string;
        fromDate?: string;
        toDate?: string;
        page?: number;
        limit?: number;
        reportType?: string;
        gameId?: number | string | undefined;
        status?: string;
      }
    >({
      query: ({ searchByUserName, fromDate, toDate, reportType, page, limit, gameId, status }) => ({
        url: 'reports/casino-bet',
        method: 'GET',
        params: {
          ...(searchByUserName ? { searchByUserName } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(reportType ? { reportType } : {}),
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(gameId ? { gameId } : {}),
          ...(status ? { status } : {}),

          ts: Date.now(),
        },
      }),
    }),

    getCasinoDownlineProfitLoss: builder.query<
      CasinoDownlineProfitLossResponse,
      CasinoDownlineProfitLossParams
    >({
      query: ({ userId, page, limit, searchByUserName, fromDate, toDate }) => {
        const baseUrl = '/reports/casino/downline/profitloss';
        return {
          url: userId ? `${baseUrl}/${userId}` : baseUrl,
          method: 'GET',
          params: {
            ...(searchByUserName ? { searchByUserName } : {}),
            ...(fromDate ? { fromDate } : {}),
            ...(toDate ? { toDate } : {}),
            ...(page ? { page } : {}),
            ...(limit ? { limit } : {}),
            ts: Date.now(),
          },
        };
      },
    }),

    getPlbyCasinoPlayer: builder.query<
      CasinoPlayerProfitLossResponse,
      {
        searchByUserName?: string;
        page?: number;
        limit?: number;
        fromDate?: string;
        toDate?: string;
        reportType?: string;
      }
    >({
      query: ({ searchByUserName, page, limit, fromDate, toDate, reportType }) => ({
        url: '/reports/casino/player/profitloss',
        method: 'GET',
        params: {
          ...(searchByUserName ? { searchByUserName } : {}),
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(reportType ? { reportType } : {}),
          ts: Date.now(),
        },
      }),
    }),
    getActivityLogs: builder.query<
      ActivityLogsResponce,
      {
        page?: number;
        limit?: number;
        fromDate?: string;
        toDate?: string;
      }
    >({
      query: ({ page, limit, fromDate, toDate }) => ({
        url: 'activity-log',
        method: 'GET',
        params: {
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ts: Date.now(),
        },
      }),
      providesTags: ['Members'],
    }),

    //Party win/lose
    getPartyWinLose: builder.query<PartyWinLoseResponse, PartyWinLoseParams>({
      query: ({
        searchByUserId,
        page,
        limit,
        fromDate,
        toDate,
        searchByUserName,
        userType,
        path,
        level,
        dateFilter,
        timezone,
      }) => ({
        url: '/reports/party/winlose',
        method: 'GET',
        params: {
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(searchByUserName ? { searchByUserName } : {}),
          ...(searchByUserId ? { searchByUserId } : {}),
          ...(userType ? { userType } : {}),
          // ...(path ? { path } : {}),
          ...(level ? { level } : {}),
          ...(dateFilter ? { dateFilter } : {}),
          ...(timezone ? { timezone } : {}),
          ts: Date.now(),
        },
      }),
    }),

    //Party win/lose of a particular user's downline
    getPartyWinLoseByUser: builder.query<
      PartyWinLoseResponse,
      PartyWinLoseParams & { userId: number | string }
    >({
      query: ({ userId, page, limit, fromDate, toDate, searchByUserName, path, timezone }) => ({
        url: `/reports/party/winlose/${userId}`,
        method: 'GET',
        params: {
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(searchByUserName ? { searchByUserName } : {}),
          ...(path ? { path } : {}),
          ...(timezone ? { timezone } : {}),
          ts: Date.now(),
        },
      }),
    }),
  }),
});

export const {
  useGetBetListQuery,
  useGetPlDownlineQuery,
  useGetEventByCompetitionIdQuery,
  useGetPlbyPlayerQuery,
  useGetPlbyEventQuery,
  useGetPlbyMarketQuery,
  useGetPlbyMarketUsersQuery,
  useGetCasinoBetListQuery,
  useGetCasinoDownlineProfitLossQuery,
  useGetPlbyCasinoPlayerQuery,
  useGetActivityLogsQuery,
  useGetPartyWinLoseQuery,
  useGetPartyWinLoseByUserQuery,
} = reportsApi;
