import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { ordersApi } from '../../api/ordersApi';
import { toErrorMessage } from '../../api/toErrorMessage';
import { mapToCreateOrderCommand } from '../../utils/orderMappers';
import type { LoadStatus } from '../../types/common';
import type { OrderWizardSubmission } from '../../types/orderWizard';
import type { CreateOrderCommand } from '../../types/order';
import type { RootState } from '../store';

interface OrderSubmissionState {
  status: LoadStatus;
  createdOrderId: number | null;
  error: string | null;
}

const initialState: OrderSubmissionState = {
  status: 'idle',
  createdOrderId: null,
  error: null,
};

export const submitOrderWizard = createAsyncThunk<number, OrderWizardSubmission, { rejectValue: string }>(
  'orderSubmission/submit',
  async (submission, { rejectWithValue, signal }) => {
    try {
      // Una sola petición: el backend crea la orden y sus líneas juntas, así un error en una línea
      // no deja creada una orden a medias
      const createdOrder = await ordersApi.createOrder(mapToCreateOrderCommand(submission), signal);
      const newOrderId = createdOrder?.id;

      if (!newOrderId) {
        throw new Error('No se devolvió un ID de orden válido');
      }

      return newOrderId;
    } catch (err) {
      if (axios.isCancel(err)) throw err;
      // 400/404 traen el motivo en message y el detalle de validación en errors[]
      return rejectWithValue(toErrorMessage(err, 'Error al guardar la orden.'));
    }
  },
);

export const submitRequest = createAsyncThunk<number, CreateOrderCommand, { rejectValue: string }>(
  'orderSubmission/submitRequest',
  async (request, { rejectWithValue, signal }) => {
    try {
      const createdOrder = await ordersApi.createOrder(request, signal);
      if (!createdOrder?.id) throw new Error('No se devolvió un ID de solicitud válido');
      return createdOrder.id;
    } catch (err) {
      if (axios.isCancel(err)) throw err;
      return rejectWithValue(toErrorMessage(err, 'Error al guardar la solicitud.'));
    }
  },
);

const orderSubmissionSlice = createSlice({
  name: 'orderSubmission',
  initialState,
  reducers: {
    // Limpia el estado al cerrar el wizard o empezar una orden nueva
    orderSubmissionReset: () => initialState,
  },
  extraReducers: builder => {
    builder
      .addCase(submitOrderWizard.pending, state => {
        state.status = 'loading';
        state.error = null;
        state.createdOrderId = null;
      })
      .addCase(submitOrderWizard.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.createdOrderId = action.payload;
      })
      .addCase(submitOrderWizard.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.status = 'failed';
        state.error = action.payload ?? 'Error al guardar la orden.';
      })
      .addCase(submitRequest.pending, state => {
        state.status = 'loading';
        state.error = null;
        state.createdOrderId = null;
      })
      .addCase(submitRequest.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.createdOrderId = action.payload;
      })
      .addCase(submitRequest.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.status = 'failed';
        state.error = action.payload ?? 'Error al guardar la solicitud.';
      });
  },
});

export const { orderSubmissionReset } = orderSubmissionSlice.actions;

// --- Selectores ---
export const selectOrderSubmissionStatus = (s: RootState) => s.orderSubmission.status;
export const selectOrderSubmissionError = (s: RootState) => s.orderSubmission.error;
export const selectOrderSubmissionCreatedId = (s: RootState) => s.orderSubmission.createdOrderId;

export default orderSubmissionSlice.reducer;
