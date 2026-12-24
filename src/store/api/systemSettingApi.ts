import {
  GeneralSettingsResponse,
  SystemSettingsResponse,
  UpdateSystemSettingPayload,
} from '@/types';
import { apiSlice } from './apiSlice';

export const systemSettingsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // ✅ GET /system
    getSystemSettings: builder.query<SystemSettingsResponse, void>({
      query: () => ({
        url: '/system',
        method: 'GET',
        params: {
          ts: Date.now(),
        },
      }),
      providesTags: ['SystemSettings'],
    }),

    // ✅ GET /system/settings
    getGeneralSettings: builder.query<GeneralSettingsResponse, void>({
      query: () => ({
        url: '/system/settings',
        method: 'GET',
        params: {
          ts: Date.now(),
        },
      }),
      providesTags: ['GeneralSettings'],
    }),

    // ✅ PATCH /system/settings
    updateSystemSettings: builder.mutation<
      { message: string },
      { data: UpdateSystemSettingPayload[] }
    >({
      query: (body) => ({
        url: '/system',
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['SystemSettings', 'GeneralSettings'],
    }),
  }),
});

export const {
  useGetSystemSettingsQuery,
  useGetGeneralSettingsQuery,
  useUpdateSystemSettingsMutation,
} = systemSettingsApi;
