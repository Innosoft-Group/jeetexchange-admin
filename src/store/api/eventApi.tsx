import {
  ApiResposne,
  BetConfigResponse,
  EventManagementResponse,
  IMarketBetSetting,
  MarketProps,
  MarketResponse,
} from '@/types';
import { FixtureResponse, FixtureStatus } from '@/pages/EventManagement/types';
import {
  BetConfigScope,
  DynamicBetConfigBody,
  DynamicBetConfigResponse,
} from '@/pages/EventManagement/betConfig/types';
import { toBetConfigScope } from '@/pages/EventManagement/betConfig/utils';
import apiSlice from './apiSlice';

const eventApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Get all events
    getEvents: builder.query<
      EventManagementResponse,
      {
        sport?: string;
        status: string;
        search?: string;
        inplay?: boolean;
        competitionId?: number;
        page?: number;
        limit?: number;
      }
    >({
      query: ({ sport, status, search, inplay, competitionId, page, limit }) => ({
        url: '/events',
        method: 'GET',
        params: {
          ...(sport ? { sport } : {}),
          status,
          ...(search ? { search } : {}),
          ...(inplay ? { inplay } : {}),
          ...(competitionId ? { competitionId } : {}),
          ...(page ? { page } : {}),
          ...(limit ? { limit } : {}),

          ts: Date.now(),
        },
      }),
      providesTags: ['Event'],
      forceRefetch({ currentArg, previousArg }) {
        return true;
      },
    }),

    // Get market according to event
    getEventMarket: builder.query<MarketResponse, { eventId: string }>({
      query: ({ eventId }) => ({
        url: '/market',
        method: 'GET',
        params: { eventId, ts: Date.now() },
      }),
      providesTags: ['Market'],
      forceRefetch() {
        return true;
      },
    }),

    // Event update popular
    updatePopular: builder.mutation<EventManagementResponse, { eventId: string; status: string }>({
      query: ({ eventId, status }) => ({
        url: `/events/popular/${eventId}`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Event'],
    }),

    // Event update inplay
    updateInplay: builder.mutation<EventManagementResponse, { eventId: string; status: string }>({
      query: ({ eventId, status }) => ({
        url: `/events/inplay/${eventId}`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Event'],
    }),

    // Event update status
    updateStatus: builder.mutation<EventManagementResponse, { eventId: string; status: string }>({
      query: ({ eventId, status }) => ({
        url: `/events/${eventId}`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Event'],
    }),

    // Event bet suspended
    betSuspended: builder.mutation<EventManagementResponse, { eventId: string; status: string }>({
      query: ({ eventId, status }) => ({
        url: `/events/bet-suspended/${eventId}`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Event'],
    }),

    // Update market status
    updateMarketStatus: builder.mutation<MarketResponse, { marketId: string; status: string }>({
      query: ({ status, marketId }) => ({
        url: `/market/status/${marketId}`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Market'],
    }),

    // Multiple status change
    multipleStatusChange: builder.mutation<ApiResposne, { status: string; eventIds: number[] }>({
      query: ({ status, eventIds }) => ({
        url: `/events/multiple/status`,
        method: 'PATCH',
        body: { status, eventIds },
      }),
      invalidatesTags: ['Market'],
    }),

    // Get fixtures (sport / status / search filters)
    getFixtures: builder.query<
      FixtureResponse,
      { sport?: string; status?: string; search?: string }
    >({
      query: ({ sport, status, search }) => ({
        url: '/fixture',
        method: 'GET',
        params: {
          ...(sport ? { sport } : {}),
          ...(status ? { status } : {}),
          ...(search ? { search } : {}),
          ts: Date.now(),
        },
      }),
      providesTags: ['Fixture'],
      forceRefetch() {
        return true;
      },
    }),

    // Change fixture status (single or bulk): Active / Inactive / Closed
    updateFixtureStatus: builder.mutation<
      ApiResposne,
      { eventIds: number[]; status: FixtureStatus }
    >({
      query: ({ eventIds, status }) => ({
        url: '/fixture/status',
        method: 'PATCH',
        body: { eventIds, status },
      }),
      invalidatesTags: ['Fixture'],
    }),

    // Bet config for a sport + market type; pass eventId for event-wise config
    getDynamicBetConfig: builder.query<DynamicBetConfigResponse, BetConfigScope>({
      query: (scope) => ({
        url: '/betconfig/dynamic',
        method: 'GET',
        params: { ...toBetConfigScope(scope), ts: Date.now() },
      }),
      providesTags: ['BetConfig'],
      forceRefetch() {
        return true;
      },
    }),

    updateDynamicBetConfig: builder.mutation<ApiResposne, DynamicBetConfigBody>({
      query: (body) => ({
        url: '/betconfig/dynamic',
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['BetConfig'],
    }),

    // Clear saved stakes so they follow the live feed / platform default again
    resetDynamicBetConfigStake: builder.mutation<ApiResposne, BetConfigScope>({
      query: (scope) => ({
        url: '/betconfig/dynamic/reset-stake',
        method: 'PATCH',
        body: toBetConfigScope(scope),
      }),
      invalidatesTags: ['BetConfig'],
    }),

    // Default Bet config (per sport)
    getDefaultBetSetting: builder.query<BetConfigResponse, { sport: string }>({
      query: ({ sport }) => ({
        url: '/betconfig/default/betconfig/sport',
        method: 'GET',
        params: { sport, ts: Date.now() },
      }),
      providesTags: ['BetConfig'],
      forceRefetch() {
        return true;
      },
    }),

    // Global fallback default bet config — applied when no third-party data / bet config is set
    getGlobalDefaultBetConfig: builder.query<BetConfigResponse, void>({
      query: () => ({
        url: '/betconfig/default/betconfig',
        method: 'GET',
        params: { ts: Date.now() },
      }),
      providesTags: ['BetConfig'],
    }),

    UpdateDefaultBetSetting: builder.mutation<any, IMarketBetSetting>({
      query: (body) => ({
        url: '/betconfig/default/betconfig',
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['BetConfig'],
    }),

    // Reset (delete) default bet config for a sport
    deleteDefaultBetConfig: builder.mutation<any, { sport: string }>({
      query: ({ sport }) => ({
        url: '/betconfig/default/betconfig/sport',
        method: 'DELETE',
        params: { sport },
      }),
      invalidatesTags: ['BetConfig'],
    }),

    // Limit setting (exposure limit + bet delay), independent of sport/market
    updateCommonBetConfig: builder.mutation<any, { exposureLimit: number; betDelay: number }>({
      query: (body) => ({
        url: '/betconfig/common-config',
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['BetConfig'],
    }),

    // Update market
    updateMarket: builder.mutation<any, { id: string; body: Partial<MarketProps> }>({
      query: ({ id, body }) => ({
        url: `/market/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['BetConfig'],
    }),

    //event Bet config
    eventBetConfig: builder.mutation<any, { id: string; body: IMarketBetSetting }>({
      query: ({ id, body }) => ({
        url: `/betconfig/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['BetConfig'],
    }),

    eventGetBetConfig: builder.query<BetConfigResponse, { id: string | undefined; sport?: string }>(
      {
        query: ({ id, sport }) => ({
          url: `/betconfig/${id}`,
          method: 'GET',
          params: { ...(sport ? { sport } : {}), ts: Date.now() },
        }),
        providesTags: ['BetConfig'],
        forceRefetch() {
          return true;
        },
      }
    ),

    // Reset (delete) an event's bet config, across all its markets
    deleteEventBetConfig: builder.mutation<any, { eventId: string }>({
      query: ({ eventId }) => ({
        url: `/betconfig/${eventId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['BetConfig'],
    }),
  }),
});

export const {
  useGetEventsQuery,
  useGetEventMarketQuery,
  useUpdatePopularMutation,
  useUpdateInplayMutation,
  useUpdateStatusMutation,
  useBetSuspendedMutation,
  useUpdateMarketStatusMutation,
  useMultipleStatusChangeMutation,
  useGetFixturesQuery,
  useUpdateFixtureStatusMutation,
  useGetDynamicBetConfigQuery,
  useUpdateDynamicBetConfigMutation,
  useResetDynamicBetConfigStakeMutation,
  useGetDefaultBetSettingQuery,
  useGetGlobalDefaultBetConfigQuery,
  useUpdateDefaultBetSettingMutation,
  useDeleteDefaultBetConfigMutation,
  useUpdateCommonBetConfigMutation,
  useUpdateMarketMutation,
  useEventBetConfigMutation,
  useEventGetBetConfigQuery,
  useDeleteEventBetConfigMutation,
} = eventApi;
