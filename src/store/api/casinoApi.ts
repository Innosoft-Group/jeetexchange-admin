import {
  CasinoCategoryResponse,
  CasinoGamesResponse,
  CasinoProviderResponse,
  GameResponse,
  ProviderStatusResponse,
} from '@/types';
import apiSlice from './apiSlice';

const casinoApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAllGames: builder.query<
      CasinoGamesResponse,
      {
        search?: string;
        page?: number;
        limit?: number;
        provider?: string | null;
        category?: string | null;
        status?: string;
        userId?: number;
      }
    >({
      query: ({ page, limit, provider, category, search, status, userId }) => ({
        url: '/casino/games',
        method: 'GET',
        params: {
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),
          ...(provider ? { provider } : {}),
          ...(category ? { category } : {}),
          ...(search ? { search } : {}),
          ...(status ? { status } : {}),
          ...(userId ? { userId } : {}),
          ts: Date.now(),
        },
      }),
      providesTags: ['Casino'],
    }),
    getAllCategory: builder.query<CasinoCategoryResponse, void>({
      query: () => ({
        url: '/casino/category',
        method: 'GET',
        params: { ts: Date.now() },
      }),
    }),
    getProviders: builder.query<CasinoProviderResponse, void>({
      query: () => ({
        url: '/casino/providers',
        method: 'GET',
        params: { ts: Date.now() },
      }),
    }),
    gameStatusChange: builder.mutation<any, { id: string | number; status: string }>({
      query: ({ id, status }) => ({
        url: `casino/status/${id}`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Casino'],
    }),
    gameTrending: builder.mutation<any, { id: string | number; status: string }>({
      query: ({ id, status }) => ({
        url: `casino/trending/${id}`,
        method: 'PATCH',
        body: { status },
      }),
    }),
    updateGames: builder.mutation<
      any,
      {
        id?: number;
        body: {
          gameCode: string;
          gameName: string;
          category: string;
          provider: string;
          priority?: number;
          thumbnailImage?: string;
        };
      }
    >({
      query: ({ id, body }) => ({
        url: `casino/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Casino'],
    }),
    getGames: builder.query<GameResponse, { id?: number | undefined }>({
      query: ({ id }) => ({
        url: `casino/${id}`,
        method: 'GET',
        params: { ts: Date.now() },
      }),
    }),
    updateProviderStatus: builder.mutation<
      ProviderStatusResponse,
      { provider: string; status: string }
    >({
      query: ({ provider, status }) => ({
        url: '/casino/provider/status',
        method: 'PATCH',
        body: { provider, status },
      }),
      // invalidatesTags: ['Provider'],
    }),
  }),
});

export const {
  useGetAllCategoryQuery,
  useGetAllGamesQuery,
  useGetProvidersQuery,
  useGameStatusChangeMutation,
  useGameTrendingMutation,
  useUpdateGamesMutation,
  useGetGamesQuery,
  useUpdateProviderStatusMutation,
} = casinoApi;
