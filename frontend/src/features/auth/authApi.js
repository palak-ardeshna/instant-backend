import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const baseUrl = import.meta.env.VITE_API_BASE_URL || '/api';

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({ baseUrl }),
  endpoints: (builder) => ({
    register: builder.mutation({
      query: (body) => ({
        url: '/auth/register',
        method: 'POST',
        body,
      }),
    }),
    login: builder.mutation({
      query: (body) => ({
        url: '/auth/login',
        method: 'POST',
        body,
      }),
    }),
    verifyOTP: builder.mutation({
      query: ({ otp }) => ({
        url: '/auth/verify-otp',
        method: 'POST',
        body: { otp },
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('tempToken')}`
        }
      }),
    }),
    resendOTP: builder.mutation({
      query: (body) => ({
        url: '/auth/resend-otp',
        method: 'POST',
        body,
      }),
    }),
    googleAuth: builder.mutation({
      query: (body) => ({
        url: '/auth/google-auth',
        method: 'POST',
        body: {}, // Send empty body since token is in header
        headers: {
          'Authorization': `Bearer ${body.token}`
        }
      }),
    }),
  }),
});

export const { useRegisterMutation, useLoginMutation, useVerifyOTPMutation, useResendOTPMutation, useGoogleAuthMutation } = authApi;