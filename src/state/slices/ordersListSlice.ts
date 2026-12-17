import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';
import { ordersApi } from '../../api/ordersApi';
import { toErrorMessage } from '../../api/toErrorMessage';
import type { OrderFilters, OrderQueryParameters, PaginatedOrderResponse } from '../../types/order';
import type { LoadStatus } from '../../types/common';
import type { RootState } from '../store';

// Cada listado (dashboard y módulo de órdenes) guarda su propio estado,
// así los filtros/paginación de uno no afectan al otro.
export type OrdersListKey = 'recent' | 'orders';

interface OrdersListState {
  data: PaginatedOrderResponse | null;
  queryParams: OrderQueryParameters;
  status: LoadStatus;
  error: string | null;
}

const createListState = (): OrdersListState => ({
  data: null,
  queryParams: { pageNumber: 1, pageSize: 10 },
  status: 'idle',
  error: null,
});

const initialState: Record<OrdersListKey, OrdersListState> = {
  recent: createListState(),
  orders: createListState(),
};

export const fetchOrdersList = createAsyncThunk<
  PaginatedOrderResponse,
  OrdersListKey,
  { state: RootState; rejectValue: string }
>('ordersList/fetch', async (listKey, { getState, rejectWithValue, signal }) => {
  try {
    console.log('De aqui obtengo la lista de ordenes');
    return await ordersApi.getRequests(getState().ordersList[listKey].queryParams, signal);
  } catch (err) {
    if (axios.isCancel(err)) throw err;
    return rejectWithValue(toErrorMessage(err, 'Failed to fetch orders'));
  }
});

const ordersListSlice = createSlice({
  name: 'ordersList',
  initialState,
  reducers: {
    ordersPageChanged(state, action: PayloadAction<{ listKey: OrdersListKey; pageNumber: number; pageSize: number }>) {
      const { listKey, pageNumber, pageSize } = action.payload;
      state[listKey].queryParams.pageNumber = pageNumber;
      state[listKey].queryParams.pageSize = pageSize;
    },
    // Al cambiar filtros se regresa a la primera página
    ordersFiltersChanged(state, action: PayloadAction<{ listKey: OrdersListKey; filters: OrderFilters }>) {
      const { listKey, filters } = action.payload;
      state[listKey].queryParams = {
        ...filters,
        pageNumber: 1,
        pageSize: state[listKey].queryParams.pageSize,
      };
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchOrdersList.pending, (state, action) => {
        const list = state[action.meta.arg];
        list.status = 'loading';
        list.error = null;
      })
      .addCase(fetchOrdersList.fulfilled, (state, action) => {
        const list = state[action.meta.arg];
        list.status = 'succeeded';
        list.data = action.payload;
      })
      .addCase(fetchOrdersList.rejected, (state, action) => {
        if (action.meta.aborted) return;
        const list = state[action.meta.arg];
        list.status = 'failed';
        list.error = action.payload ?? 'Failed to fetch orders';
      });
  },
});

export const { ordersPageChanged, ordersFiltersChanged } = ordersListSlice.actions;

// --- Selectores ---
export const selectOrdersList = (s: RootState, listKey: OrdersListKey) => s.ordersList[listKey];

export default ordersListSlice.reducer;
