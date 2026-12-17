import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { dashboardApi } from '../../api/dashboardApi';
import { toErrorMessage } from '../../api/toErrorMessage';
import type { DashboardFilters, KpiData } from '../../types/dashboard';
import type { LoadStatus } from '../../types/common';
import type { RootState } from '../store';

interface DashboardState {
  kpis: KpiData[];
  loadStatus: LoadStatus;
  error: string | null;
}

const initialState: DashboardState = {
  kpis: [],
  loadStatus: 'idle',
  error: null,
};

export const fetchDashboardMetrics = createAsyncThunk<
  KpiData[],
  DashboardFilters,
  { state: RootState; rejectValue: string }
>(
  'dashboard/fetchMetrics',
  async (filters, { rejectWithValue, signal }) => {
    try {
      const { kpis } = await dashboardApi.getMetrics(filters, signal);
      return kpis;
    } catch (err) {
      if (axios.isCancel(err)) throw err;
      return rejectWithValue(toErrorMessage(err, 'Error al cargar métricas del dashboard'));
    }
  },
  { condition: (_, { getState }) => getState().dashboard.loadStatus !== 'loading' },
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchDashboardMetrics.pending, state => {
        state.loadStatus = 'loading';
        state.error = null;
      })
      .addCase(fetchDashboardMetrics.fulfilled, (state, action) => {
        state.loadStatus = 'succeeded';
        state.kpis = action.payload;
      })
      .addCase(fetchDashboardMetrics.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.loadStatus = 'failed';
        state.error = action.payload ?? 'Error al cargar métricas del dashboard';
      });
  },
});

// --- Selectores ---
export const selectDashboardKpis = (s: RootState) => s.dashboard.kpis;
export const selectDashboardLoadStatus = (s: RootState) => s.dashboard.loadStatus;
export const selectDashboardError = (s: RootState) => s.dashboard.error;

export default dashboardSlice.reducer;
