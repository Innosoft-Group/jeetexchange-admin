import {
  BonusListResponse,
  UpsertBonusRequest,
  BonusResponse,
  GetBonusListQuery,
  GameCategoriesResponse,
  GetBonusApplicantsQuery,
  BonusApplicantsResponse,
} from '@/types/bonus';
import apiSlice from './apiSlice';

export const bonusApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Create or Update Bonus
    upsertBonus: builder.mutation<BonusResponse, UpsertBonusRequest>({
      query: (body) => ({
        url: '/bonuses/upsert',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Bonus'],
    }),

    // Get all bonuses
    getBonuses: builder.query<BonusListResponse, GetBonusListQuery>({
      query: ({ page = 1, limit = 10, ...params }) => ({
        url: '/bonuses',
        method: 'GET',
        params: { page, limit, ...params },
      }),
      providesTags: ['Bonus'],
    }),

    //Get single bonus by ID
    getBonusById: builder.query<BonusResponse, number>({
      query: (id) => ({ url: `/bonuses/${id}`, method: 'GET' }),
    }),

    updateBonusStatus: builder.mutation<void, { id: number; status: string }>({
      query: ({ id, status }) => ({
        url: `/bonuses/${id}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Bonus'],
    }),

    // Delete bonus
    deleteBonus: builder.mutation<{ success: boolean }, number>({
      query: (id) => ({
        url: `/bonuses/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Bonus'],
    }),

    //Game Categories
    getGameCategories: builder.query<GameCategoriesResponse[], void>({
      query: () => ({ url: '/bonuses/game-categories', method: 'GET' }),
    }),

    getBonusApplicants: builder.query<BonusApplicantsResponse, GetBonusApplicantsQuery>({
      query: (params) => ({
        url: '/bonuses/applicants/list',
        method: 'GET',
        params,
      }),
      providesTags: ['BonusApplicants'],
    }),

    approveRejectInstallment: builder.mutation<
      void,
      {
        id: number;
        status?: string;
        reason?: string;
        installmentId?: number;
      }
    >({
      query: ({ id, ...body }) => ({
        url: `/bonuses/applicants/${id}/approve`,
        method: 'PATCH',
        body,
      }),
    }),
  }),
});

export const {
  useUpsertBonusMutation,
  useGetBonusesQuery,
  useLazyGetBonusByIdQuery,
  useGetBonusByIdQuery,
  useUpdateBonusStatusMutation,
  useDeleteBonusMutation,
  useGetGameCategoriesQuery,
  useGetBonusApplicantsQuery,
  useApproveRejectInstallmentMutation,
} = bonusApi;
