import {
  DepositWithdrawReportsResponse,
  IdleUserReportResponse,
  LoginAndActiveReportItem,
  SignUpsReportsResponse,
} from '@/types';
import apiSlice from './apiSlice';

const businessReportsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getDepositReports: builder.query<
      DepositWithdrawReportsResponse,
      {
        page?: number;
        limit?: number;
        category?: string;
        fromDate?: string;
        toDate?: string;
        search?: string;
        reportType?: string;
      }
    >({
      query: ({ page, limit, category, fromDate, toDate, search, reportType }) => ({
        url: '/bussiness-report/deposits',
        method: 'GET',
        params: {
          page,
          limit,
          category,
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(search ? { search } : {}),
          ...(reportType ? { reportType } : {}),

          ts: Date.now(),
        },
      }),
    }),
    getWithdrawReport: builder.query<
      DepositWithdrawReportsResponse,
      {
        page?: number;
        limit?: number;
        fromDate?: string;
        toDate?: string;
        search?: string;
        reportType?: string;
      }
    >({
      query: ({ page, limit, fromDate, toDate, search, reportType }) => ({
        url: '/bussiness-report/withdraws',
        method: 'GET',
        params: {
          page,
          limit,
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(search ? { search } : {}),
          ...(reportType ? { reportType } : {}),

          ts: Date.now(),
        },
      }),
    }),
    getLoginReport: builder.query<
      LoginAndActiveReportItem,
      {
        page?: number;
        limit?: number;
        fromDate?: string;
        toDate?: string;
        search?: string;
        reportType?: string;
      }
    >({
      query: ({ page, limit, fromDate, toDate, search, reportType }) => ({
        url: '/bussiness-report/logins',
        method: 'GET',
        params: {
          page,
          limit,
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(search ? { search } : {}),
          ...(reportType ? { reportType } : {}),

          ts: Date.now(),
        },
      }),
    }),
    getSignUpReport: builder.query<
      SignUpsReportsResponse,
      {
        page?: number;
        limit?: number;
        fromDate?: string;
        toDate?: string;
        search?: string;
        reportType?: string;
      }
    >({
      query: ({ page, limit, fromDate, toDate, search, reportType }) => ({
        url: '/bussiness-report/signups',
        method: 'GET',
        params: {
          page,
          limit,
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(search ? { search } : {}),
          ...(reportType ? { reportType } : {}),

          ts: Date.now(),
        },
      }),
    }),
    getActiveUsersReport: builder.query<
      LoginAndActiveReportItem,
      {
        page?: number;
        limit?: number;
        fromDate?: string;
        toDate?: string;
        search?: string;
        reportType?: string;
      }
    >({
      query: ({ page, limit, fromDate, toDate, search, reportType }) => ({
        url: '/bussiness-report/active-users',
        method: 'GET',
        params: {
          page,
          limit,
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(search ? { search } : {}),
          ...(reportType ? { reportType } : {}),

          ts: Date.now(),
        },
      }),
    }),
    getIdleUsersReport: builder.query<
      IdleUserReportResponse,
      {
        page?: number;
        limit?: number;
        fromDate?: string;
        toDate?: string;
        search?: string;
        reportType?: string;
      }
    >({
      query: ({ page, limit, fromDate, toDate, search, reportType }) => ({
        url: '/bussiness-report/idle-users',
        method: 'GET',
        params: {
          page,
          limit,
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(search ? { search } : {}),
          ...(reportType ? { reportType } : {}),
          ts: Date.now(),
        },
      }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetDepositReportsQuery,
  useGetWithdrawReportQuery,
  useGetLoginReportQuery,
  useGetIdleUsersReportQuery,
  useGetSignUpReportQuery,
  useGetActiveUsersReportQuery,
} = businessReportsApi;
