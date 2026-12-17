import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { authApi } from '../../api/authApi';
import { toErrorMessage } from '../../api/toErrorMessage';
import type { LoginCredentials, LoginResponse } from '../../types/auth';
import type { LoadStatus } from '../../types/common';
import type { RootState } from '../store';

interface AuthState {
  user: LoginResponse['user'] | null;
  loadStatus: LoadStatus;
  error: string | null;
  authorizationError: string | null;
}

const initialState: AuthState = {
  user: null,
  loadStatus: 'idle',
  error: null,
  authorizationError: null,
};

export const submitLogin = createAsyncThunk<
  LoginResponse['user'],
  LoginCredentials,
  { state: RootState; rejectValue: string }
>(
  'auth/login',
  async (credentials, { rejectWithValue, signal }) => {
    try {
      const { user } = await authApi.login(credentials, signal);
      return user;
    } catch (err) {
      if (axios.isCancel(err)) throw err;
      return rejectWithValue(toErrorMessage(err, 'Invalid email or password. Please try again.'));
    }
  },
  // Evita un doble envío mientras hay un login en curso
  { condition: (_, { getState }) => getState().auth.loadStatus !== 'loading' },
);

export const restoreSession = createAsyncThunk<
  LoginResponse['user'] | null,
  void,
  { state: RootState; rejectValue: string }
>('auth/restoreSession', async (_, { rejectWithValue, signal }) => {
  try {
    return await authApi.getSession(signal);
  } catch (err) {
    if (axios.isCancel(err)) throw err;
    return rejectWithValue(toErrorMessage(err, 'Unable to restore the session'));
  }
});

export const logout = createAsyncThunk<void, void, { state: RootState; rejectValue: string }>(
  'auth/logout',
  async (_, { rejectWithValue, signal }) => {
    try {
      await authApi.logout(signal);
    } catch (err) {
      if (axios.isCancel(err)) throw err;
      return rejectWithValue(toErrorMessage(err, 'Unable to close the session'));
    }
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    authorizationErrorCleared: state => {
      state.authorizationError = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(submitLogin.pending, state => {
        state.loadStatus = 'loading';
        state.error = null;
      })
      .addCase(submitLogin.fulfilled, (state, action) => {
        state.loadStatus = 'succeeded';
        state.user = action.payload;
      })
      .addCase(submitLogin.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.loadStatus = 'failed';
        state.error = action.payload ?? 'Invalid email or password. Please try again.';
      })
      .addCase(restoreSession.pending, state => {
        state.loadStatus = 'loading';
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.loadStatus = action.payload ? 'succeeded' : 'idle';
      })
      .addCase(restoreSession.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.user = null;
        state.loadStatus = 'idle';
      })
      .addCase(logout.pending, state => {
        state.loadStatus = 'loading';
        state.error = null;
      })
      .addCase(logout.fulfilled, state => {
        state.user = null;
        state.loadStatus = 'idle';
      })
      .addCase(logout.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.loadStatus = 'failed';
        state.error = action.payload ?? 'Unable to close the session';
      })
      .addCase('authorization/denied', (state, action) => {
        state.authorizationError = (action as { payload?: string }).payload ?? 'Permission denied.';
      });
  },
});

export const { authorizationErrorCleared } = authSlice.actions;

// --- Selectores ---
export const selectAuthUser = (s: RootState) => s.auth.user;
export const selectAuthLoadStatus = (s: RootState) => s.auth.loadStatus;
export const selectAuthError = (s: RootState) => s.auth.error;
export const selectAuthorizationError = (s: RootState) => s.auth.authorizationError;

export default authSlice.reducer;
