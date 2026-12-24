import apiSlice from '@/store/api/apiSlice';
import {
  BetVoidEvent,
  BetVoidHistoryRequest,
  BetVoidHistoryResponse,
  BetVoidMarket,
  BetVoidSearchRequest,
  BetVoidSearchResponse,
  BetVoidSelection,
  BetVoidSport,
  BulkVoidFiltersRequest,
  BulkVoidHistoryRequest,
  BulkVoidHistoryResponse,
  BulkVoidOperationDetailRequest,
  BulkVoidOperationDetailResponse,
  BulkVoidPreviewResponse,
  BulkVoidRequest,
  BulkVoidResponse,
  RemarkResultsRequest,
  RemarkResultsResponse,
  VoidBetRequest,
  VoidBetResponse,
  VoidPreviewResponse,
} from '../types';

const betControlApi = apiSlice.enhanceEndpoints({ addTagTypes: ['BetVoid'] }).injectEndpoints({
  endpoints: (builder) => ({
    getBetVoidSports: builder.query<BetVoidSport[], void>({
      query: () => ({
        url: '/admin/bet-void/sports',
        method: 'GET',
        params: { ts: Date.now() },
      }),
      providesTags: ['BetVoid'],
    }),

    getBetVoidEvents: builder.query<BetVoidEvent[], { sportId?: number } | void>({
      query: (params) => ({
        url: '/admin/bet-void/events',
        method: 'GET',
        params: { ...params, ts: Date.now() },
      }),
      providesTags: ['BetVoid'],
    }),

    getBetVoidMarkets: builder.query<BetVoidMarket[], { eventId: string }>({
      query: (params) => ({
        url: '/admin/bet-void/markets',
        method: 'GET',
        params: { ...params, ts: Date.now() },
      }),
      providesTags: ['BetVoid'],
    }),

    getBetVoidSelections: builder.query<BetVoidSelection[], { eventId: string; marketId: string }>({
      query: (params) => ({
        url: '/admin/bet-void/selections',
        method: 'GET',
        params: { ...params, ts: Date.now() },
      }),
      providesTags: ['BetVoid'],
    }),

    searchOpenBets: builder.query<BetVoidSearchResponse, BetVoidSearchRequest>({
      query: (body) => ({
        url: '/admin/bet-void/search',
        method: 'POST',
        body,
      }),
      providesTags: ['BetVoid'],
    }),

    getBetVoidHistory: builder.query<BetVoidHistoryResponse, BetVoidHistoryRequest>({
      query: (params) => ({
        url: '/admin/bet-void/history',
        method: 'GET',
        params,
      }),
      providesTags: ['BetVoid'],
    }),

    getBulkVoidOperations: builder.query<BulkVoidHistoryResponse, BulkVoidHistoryRequest>({
      query: (params) => ({
        url: '/admin/bet-void/bulk-operations',
        method: 'GET',
        params,
      }),
      providesTags: ['BetVoid'],
    }),

    getBulkVoidOperationDetail: builder.query<
      BulkVoidOperationDetailResponse,
      BulkVoidOperationDetailRequest
    >({
      query: ({ operationId, ...params }) => ({
        url: `/admin/bet-void/bulk-operations/${operationId}`,
        method: 'GET',
        params,
      }),
      providesTags: (_result, _error, { operationId }) => [
        { type: 'BetVoid', id: `bulk-${operationId}` },
      ],
    }),

    getVoidPreview: builder.query<VoidPreviewResponse, number>({
      query: (betId) => ({
        url: `/admin/bets/${betId}/void-preview`,
        method: 'GET',
        params: { ts: Date.now() },
      }),
      providesTags: (_result, _error, betId) => [{ type: 'BetVoid', id: betId }],
    }),

    voidBet: builder.mutation<VoidBetResponse, VoidBetRequest>({
      query: ({ betId, reason }) => ({
        url: `/admin/bets/${betId}/void`,
        method: 'POST',
        body: { reason },
      }),
      invalidatesTags: ['BetVoid'],
    }),

    bulkVoidPreview: builder.mutation<BulkVoidPreviewResponse, BulkVoidFiltersRequest>({
      query: (body) => ({
        url: '/admin/bets/bulk-void-preview',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['BetVoid'],
    }),

    bulkVoid: builder.mutation<BulkVoidResponse, BulkVoidRequest>({
      query: (body) => ({
        url: '/admin/bets/bulk-void',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['BetVoid'],
    }),

    getRemarkResults: builder.query<RemarkResultsResponse, RemarkResultsRequest>({
      query: (params) => ({
        url: '/admin/bets/remark-results',
        method: 'GET',
        params,
      }),
      providesTags: ['BetVoid'],
    }),
  }),
});

export const {
  useGetBetVoidSportsQuery,
  useGetBetVoidEventsQuery,
  useGetBetVoidMarketsQuery,
  useGetBetVoidSelectionsQuery,
  useSearchOpenBetsQuery,
  useGetBetVoidHistoryQuery,
  useGetBulkVoidOperationsQuery,
  useGetBulkVoidOperationDetailQuery,
  useGetVoidPreviewQuery,
  useVoidBetMutation,
  useBulkVoidPreviewMutation,
  useBulkVoidMutation,
  useGetRemarkResultsQuery,
} = betControlApi;
