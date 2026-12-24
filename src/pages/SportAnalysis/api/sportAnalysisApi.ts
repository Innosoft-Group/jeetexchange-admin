import apiSlice from '@/store/api/apiSlice';
import {
  CompetitionExposure,
  DownlineBetStatusResponse,
  EventExposureDetail,
  GetBetsResponse,
  LiveScorecardResponse,
  ProfitLossQuery,
  ProfitLossResponse,
  RiskManagerExposureResponse,
  ScorecardResponse,
  SportAnalysisEvent,
  UserwiseExposureResponse,
} from '../types';

const sportAnalysisApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getSportAnalysisEvents: builder.query<SportAnalysisEvent[], { sport: string }>({
      query: ({ sport }) => ({
        url: 'exposure/allusers/bookset-by-sport',
        method: 'GET',
        params: {
          sport,
          ts: Date.now(),
        },
      }),
    }),

    getPendingBetsByCompetition: builder.query<CompetitionExposure[], { sport: string }>({
      query: ({ sport }) => ({
        url: 'exposure/pending-bets/by-competition',
        method: 'GET',
        params: {
          sport: sport === 'HorseRacing' ? 'horse_racing' : sport.toLowerCase(),
        },
      }),
    }),

    getPendingBetsByEvent: builder.query<EventExposureDetail, { eventId: number }>({
      query: ({ eventId }) => ({
        url: `exposure/pending-bets/event/${eventId}`,
        method: 'GET',
      }),
    }),

    // The endpoints below mirror ones in @/store/api/riskApi so Sport Analysis
    // doesn't depend on Risk Management. They use distinct names because
    // injectEndpoints silently skips names that are already registered.

    // Same endpoint the customer-facing site's game details page calls —
    // always returns every market for the event, no marketId filtering.
    getAnalysisEventCatalogue: builder.query<any, { eventId: number }>({
      query: ({ eventId }) => ({
        url: `/catalogue/${eventId}`,
        method: 'GET',
        params: {
          ts: Date.now(),
        },
      }),
    }),

    getAnalysisRiskExposure: builder.query<
      RiskManagerExposureResponse,
      { eventId: number; sport?: string }
    >({
      query: ({ eventId, sport }) => ({
        url: '/exposure/risk-manager',
        method: 'GET',
        params: {
          eventId,
          ...(sport ? { sport } : {}),
          ts: Date.now(),
        },
      }),
    }),

    getAnalysisFancyProfitLoss: builder.query<ProfitLossResponse, ProfitLossQuery>({
      query: (params) => ({
        url: '/exposure/profit-loss',
        method: 'GET',
        params: { ...params, t: Date.now() },
      }),
    }),

    getAnalysisDownlineBets: builder.query<
      GetBetsResponse,
      {
        eventId: number;
        page?: number;
        limit?: number;
        marketId?: string;
        searchByUserName?: string;
        status?: string;
      }
    >({
      query: ({ eventId, page, limit, marketId, searchByUserName, status }) => ({
        url: `/bet/downline/${eventId}`,
        method: 'GET',
        params: {
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(marketId ? { marketId } : {}),
          ...(searchByUserName ? { searchByUserName } : {}),
          ...(status ? { status } : {}),
          ts: Date.now(),
        },
      }),
    }),

    getAnalysisScoreCard: builder.query<ScorecardResponse, { eventId: number }>({
      query: ({ eventId }) => ({
        url: `/events/scorecard/${eventId}`,
        method: 'GET',
      }),
    }),

    getAnalysisLiveScorecard: builder.query<LiveScorecardResponse, number>({
      query: (eventId) => ({
        url: `/events/raw-scorecard/${eventId}`,
        method: 'GET',
      }),
    }),

    getAnalysisUserBookBreakDown: builder.query<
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
    getDownlineBetStatus: builder.query<
      DownlineBetStatusResponse,
      {
        search?: string;
        page?: number;
        limit?: number;
        rollId?: number;
        level?: number;
        eventId?: number;
        marketId?: string;
      }
    >({
      query: ({ search, page, limit, rollId, level, eventId, marketId } = {}) => ({
        url: '/sports-permission/downline/bet-status',
        method: 'GET',
        params: {
          ...(search ? { search } : {}),
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(rollId ? { rollId } : {}),
          ...(level ? { level } : {}),
          ...(eventId ? { eventId } : {}),
          ...(marketId ? { marketId } : {}),
          ts: Date.now(),
        },
      }),
      providesTags: ['Members'],
    }),
    upsertBetLock: builder.mutation<
      any,
      {
        userId?: number;
        userIds?: string;
        eventId: number;
        marketId: string;
        marketName?: string;
        isAll?: boolean;
        isLocked?: boolean;
      }
    >({
      query: ({ userId, userIds, eventId, marketId, marketName, isAll, isLocked }) => ({
        url: '/sports-permission/upsert-betlock',
        method: 'POST',
        params: {
          ...(userId ? { userId } : {}),
          ...(userIds ? { userIds } : {}),
          eventId,
          marketId,
          ...(marketName ? { marketName } : {}),
          ...(isAll !== undefined ? { isAll } : {}),
          ...(isLocked !== undefined ? { isLocked } : {}),
        },
      }),
      invalidatesTags: ['Members'],
    }),
  }),
});

export const {
  useGetSportAnalysisEventsQuery,
  useGetPendingBetsByCompetitionQuery,
  useGetPendingBetsByEventQuery,
  useGetAnalysisEventCatalogueQuery,
  useGetAnalysisRiskExposureQuery,
  useGetAnalysisFancyProfitLossQuery,
  useGetAnalysisDownlineBetsQuery,
  useGetAnalysisScoreCardQuery,
  useGetAnalysisLiveScorecardQuery,
  useGetAnalysisUserBookBreakDownQuery,
  useGetDownlineBetStatusQuery,
  useUpsertBetLockMutation,
} = sportAnalysisApi;

export default sportAnalysisApi;
