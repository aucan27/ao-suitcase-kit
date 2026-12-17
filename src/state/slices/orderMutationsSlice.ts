import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { ordersApi } from '../../api/ordersApi';
import { toErrorMessage } from '../../api/toErrorMessage';
import type { UpdateOrderCommand } from '../../types/order';
import type { LoadStatus } from '../../types/common';
import type { RootState } from '../store';

// Edición y borrado de órdenes existentes (la creación vive en orderSubmissionSlice)
interface OrderMutationsState {
  updateStatus: LoadStatus;
  updateError: string | null;
  deleteStatus: LoadStatus;
  deleteError: string | null;
}

const initialState: OrderMutationsState = {
  updateStatus: 'idle',
  updateError: null,
  deleteStatus: 'idle',
  deleteError: null,
};

// PATCH /orders/{id}: 204 sin body; 400 si la validación falla y 404 si la orden ya no existe
export const updateOrder = createAsyncThunk<number, UpdateOrderCommand, { rejectValue: string }>(
  'orderMutations/update',
  async (changes, { rejectWithValue, signal }) => {
    try {
      await ordersApi.patchOrder(changes.id, changes, signal);
      return changes.id;
    } catch (err) {
      if (axios.isCancel(err)) throw err;
      return rejectWithValue(toErrorMessage(err, 'Could not save the order.'));
    }
  },
);

// DELETE /orders/{id}: borrado lógico, 204 sin body
export const deleteOrder = createAsyncThunk<number, number, { rejectValue: string }>(
  'orderMutations/delete',
  async (orderId, { rejectWithValue, signal }) => {
    try {
      await ordersApi.deleteOrder(orderId, signal);
      return orderId;
    } catch (err) {
      if (axios.isCancel(err)) throw err;
      return rejectWithValue(toErrorMessage(err, 'Could not delete the order.'));
    }
  },
);

const orderMutationsSlice = createSlice({
  name: 'orderMutations',
  initialState,
  reducers: {
    // Limpia el estado al cerrar el modal de edición
    orderUpdateReset: state => {
      state.updateStatus = 'idle';
      state.updateError = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(updateOrder.pending, state => {
        state.updateStatus = 'loading';
        state.updateError = null;
      })
      .addCase(updateOrder.fulfilled, state => {
        state.updateStatus = 'succeeded';
      })
      .addCase(updateOrder.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.updateStatus = 'failed';
        state.updateError = action.payload ?? 'Could not save the order.';
      })
      .addCase(deleteOrder.pending, state => {
        state.deleteStatus = 'loading';
        state.deleteError = null;
      })
      .addCase(deleteOrder.fulfilled, state => {
        state.deleteStatus = 'succeeded';
      })
      .addCase(deleteOrder.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.deleteStatus = 'failed';
        state.deleteError = action.payload ?? 'Could not delete the order.';
      });
  },
});

export const { orderUpdateReset } = orderMutationsSlice.actions;

// --- Selectores ---
export const selectOrderUpdateStatus = (s: RootState) => s.orderMutations.updateStatus;
export const selectOrderUpdateError = (s: RootState) => s.orderMutations.updateError;
export const selectOrderDeleteStatus = (s: RootState) => s.orderMutations.deleteStatus;
export const selectOrderDeleteError = (s: RootState) => s.orderMutations.deleteError;

export default orderMutationsSlice.reducer;
