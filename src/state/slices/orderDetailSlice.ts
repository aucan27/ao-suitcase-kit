import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { ordersApi } from '../../api/ordersApi';
import { toErrorMessage } from '../../api/toErrorMessage';
import type { OrderDetails } from '../../types/order';
import type { LoadStatus } from '../../types/common';
import type { RootState } from '../store';

interface OrderDetailState {
  order: OrderDetails | null;
  status: LoadStatus;
  error: string | null;
}

const initialState: OrderDetailState = {
  order: null,
  status: 'idle',
  error: null,
};

export const fetchOrderDetail = createAsyncThunk<OrderDetails | null, string, { rejectValue: string }>(
  'orderDetail/fetch',
  async (orderId, { rejectWithValue, signal }) => {
    try {
      return (await ordersApi.getOrderById(orderId, signal)) ?? null;
    } catch (err) {
      if (axios.isCancel(err)) throw err;
      // La API responde 404 cuando la orden no existe: la page muestra "Order not found." en vez de un error
      if (axios.isAxiosError(err) && err.response?.status === 404) return null;
      return rejectWithValue(toErrorMessage(err, 'Failed to fetch order details'));
    }
  },
);

const orderDetailSlice = createSlice({
  name: 'orderDetail',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchOrderDetail.pending, state => {
        state.status = 'loading';
        state.error = null;
        state.order = null;
      })
      .addCase(fetchOrderDetail.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.order = action.payload;
      })
      .addCase(fetchOrderDetail.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.status = 'failed';
        state.error = action.payload ?? 'Failed to fetch order details';
      });
  },
});

// --- Selectores ---
export const selectOrderDetail = (s: RootState) => s.orderDetail.order;
export const selectOrderDetailStatus = (s: RootState) => s.orderDetail.status;
export const selectOrderDetailError = (s: RootState) => s.orderDetail.error;

export default orderDetailSlice.reducer;
