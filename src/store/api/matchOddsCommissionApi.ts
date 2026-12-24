import {
  MatchOddsCommissionConfigResponse,
  MatchOddsCommissionReportResponse,
  MatchOddsCommissionReprocessResponse,
  UpdateMatchOddsCommissionPayload,
} from '@/types';
import { apiSlice } from './apiSlice';

export const matchOddsCommissionApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // ✅ GET /admin/match-odds-commission/config
    getMatchOddsCommissionConfig: builder.query<MatchOddsCommissionConfigResponse, void>({
      query: () => ({
        url: '/admin/match-odds-commission/config',
        method: 'GET',
        params: {
          ts: Date.now(),
        },
      }),
      providesTags: ['MatchOddsCommission'],
    }),

    // ✅ PUT /admin/match-odds-commission/config
    updateMatchOddsCommissionConfig: builder.mutation<
      MatchOddsCommissionConfigResponse,
      UpdateMatchOddsCommissionPayload
    >({
      query: (body) => ({
        url: '/admin/match-odds-commission/config',
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['MatchOddsCommission'],
    }),

    // ✅ GET /admin/match-odds-commission/reports
    getMatchOddsCommissionReports: builder.query<
      MatchOddsCommissionReportResponse,
      { page?: number; limit?: number; fromDate?: string; toDate?: string; status?: string }
    >({
      query: ({ page, limit, fromDate, toDate, status } = {}) => ({
        url: '/admin/match-odds-commission/reports',
        method: 'GET',
        params: {
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(status ? { status } : {}),
          ts: Date.now(),
        },
      }),
      providesTags: ['MatchOddsCommissionReport'],
    }),

    // ✅ POST /admin/match-odds-commission/reprocess
    reprocessMatchOddsCommission: builder.mutation<MatchOddsCommissionReprocessResponse, void>({
      query: () => ({
        url: '/admin/match-odds-commission/reprocess',
        method: 'POST',
      }),
      invalidatesTags: ['MatchOddsCommissionReport', 'MatchOddsCommission'],
    }),
  }),
});

export const {
  useGetMatchOddsCommissionConfigQuery,
  useUpdateMatchOddsCommissionConfigMutation,
  useGetMatchOddsCommissionReportsQuery,
  useReprocessMatchOddsCommissionMutation,
} = matchOddsCommissionApi;
