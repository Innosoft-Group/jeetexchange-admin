import {
  EventMarketExposure,
  ExposureResponse,
  GetBetsResponse,
  IExposureQuery,
  ProfitLossQuery,
  ProfitLossResponse,
  ScorecardResponse,
  UserExposure,
  UserwiseExposureResponse,
} from '@/types';
import apiSlice from './apiSlice';

const riskApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getTopPlayer: builder.query<UserExposure[], void>({
      query: () => ({
        url: '/exposure/top-users',
        method: 'GET',
      }),
    }),
    getBooksetBySports: builder.query<EventMarketExposure[], { sport: string }>({
      query: ({ sport }) => ({
        url: 'exposure/allusers/bookset-by-sport',
        method: 'GET',
        params: {
          sport,
          ts: Date.now(),
        },
      }),
    }),
    getCatalogue: builder.query<any, { eventId: number; marketId?: string }>({
      query: ({ eventId, marketId }) => ({
        url: `/catalogue/market/${eventId}`,
        method: 'GET',
        params: {
          marketId,
          ts: Date.now(),
        },
      }),
    }),

    getBooksetCalc: builder.query<ExposureResponse, IExposureQuery>({
      query: (params) => ({
        url: '/exposure/get-market-exposure',
        method: 'GET',
        params: { ...params, t: Date.now() },
      }),
    }),

    getFancyProfitLoss: builder.query<ProfitLossResponse, ProfitLossQuery>({
      query: (params) => ({
        url: '/exposure/profit-loss',
        method: 'GET',
        params: { ...params, t: Date.now() },
      }),
    }),
    getUserWisePl: builder.query<
      ProfitLossResponse,
      { eventId: number; marketExtenralId: string; userpath: string }
    >({
      query: (params) => ({
        url: '/exposure/get-userwise-breakdown',
        method: 'GET',
        params: { ...params, t: Date.now() },
      }),
    }),
    getDownlineBets: builder.query<
      GetBetsResponse,
      { eventId: number; page?: number; limit?: number; marketId?: string }
    >({
      query: ({ eventId, page, limit, marketId }) => ({
        url: `/bet/downline/${eventId}`,
        method: 'GET',
        params: {
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(marketId ? { marketId } : {}),
          ts: Date.now(),
        },
      }),
    }),
    getScoreCard: builder.query<ScorecardResponse, { eventId: number }>({
      query: ({ eventId }) => ({
        url: `/events/scorecard/${eventId}`,
        method: 'GET',
      }),
    }),

    getUserBookBreakDown: builder.query<
      UserwiseExposureResponse,
      { marketExtenralId?: string; eventId: number; userId?: number; reportType?: string }
    >({
      query: ({ userId, reportType, marketExtenralId, eventId }) => ({
        url: '/exposure/get-userwise-breakdown/',
        method: 'GET',
        params: {
          ...(eventId ? { eventId } : {}),
          ...(marketExtenralId ? { marketExtenralId } : {}),
          ...(userId ? { userId } : {}),
          ...(reportType ? { reportType } : {}),
          ts: Date.now(),
        },
      }),
    }),
  }),
});

export const {
  useGetTopPlayerQuery,
  useGetBooksetBySportsQuery,
  useGetCatalogueQuery,
  useGetBooksetCalcQuery,
  useGetFancyProfitLossQuery,
  useGetUserWisePlQuery,
  useGetDownlineBetsQuery,
  useGetScoreCardQuery,
  useGetUserBookBreakDownQuery,
} = riskApi;
