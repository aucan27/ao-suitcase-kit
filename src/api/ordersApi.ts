import { api, unwrapData } from './client';
import type { ApiResponse } from '../types/api';
import type {
  ChangeOrderStatusCommand,
  CreateOrderCommand,
  OrderDetails,
  OrderDetailsResponse,
  OrderQueryParameters,
  PaginatedOrderResponse,
  UpdateOrderCommand,
} from '../types/order';
//import type { CreateGownSpecs, OrderGownSpecResponse, UpdateOrderGownSpec } from '../types/orderGownSpec'
//import type { CreateOrderStudent, OrderStudentResponse } from '../types/orderStudentList'
//import type { CreateBulkItems, OrderBulkItemResponse } from '../types/orderBulk'
//import type { CreateFacultyMember, OrderFacultyMemberResponse } from '../types/orderFaculty'

type Id = string | number;

// Líneas de una orden (/orders/{orderId}/<segment>). POST responde 201 y GET el array directo;
// PUT y DELETE responden 204 sin body, por eso no devuelven nada.
// Errores: 404 si la orden o la línea no existe, 400 si la validación falla.
const orderLinesApi = <TLine, TCreate, TUpdate>(segment: string) => ({
  list: async (orderId: Id, signal?: AbortSignal): Promise<TLine[]> => {
    const { data } = await api.get<TLine[] | ApiResponse<TLine[]>>(`/requests/${orderId}/${segment}`, { signal });
    return unwrapData(data);
  },

  create: async (orderId: Id, payload: TCreate, signal?: AbortSignal): Promise<unknown> => {
    const { data } = await api.post(`/requests/${orderId}/${segment}`, payload, { signal });
    return unwrapData(data);
  },

  update: async (orderId: Id, lineId: Id, payload: TUpdate, signal?: AbortSignal): Promise<void> => {
    await api.put(`/requests/${orderId}/${segment}/${lineId}`, payload, { signal });
  },

  remove: async (orderId: Id, lineId: Id, signal?: AbortSignal): Promise<void> => {
    await api.delete(`/requests/${orderId}/${segment}/${lineId}`, { signal });
  },
});

export const ordersApi = {
  // Crea la orden con todas sus líneas en una sola petición. 201 Created con el id; 400 si la validación falla
  createOrder: async (data: CreateOrderCommand, signal?: AbortSignal): Promise<{ id: number }> => {
    const response = await api.post<ApiResponse<{ id: number }>>('/orders', data, { signal });
    return unwrapData(response.data);
  },

  getOrders: async (params: OrderQueryParameters, signal?: AbortSignal): Promise<PaginatedOrderResponse> => {
    const response = await api.get<PaginatedOrderResponse>('/request', { params, signal });
    return response.data;
  },

  // 404 si la orden no existe
  getOrderById: async (orderId: Id, signal?: AbortSignal): Promise<OrderDetails> => {
    const response = await api.get<OrderDetailsResponse>(`/orders/${orderId}`, { signal });
    return unwrapData(response.data);
  },

  // Actualización parcial de la orden y de sus líneas (cada línea con action Create/Update/Delete).
  // 204 No Content; 400 si la validación falla y 404 si la orden no existe.
  // Content-Type igual al ejemplo de la API (también acepta application/json)
  patchOrder: async (orderId: Id, data: UpdateOrderCommand, signal?: AbortSignal): Promise<void> => {
    await api.patch(`/requests/${orderId}`, data, {
      signal,
      headers: { 'Content-Type': 'application/json-patch+json' },
    });
  },

  // El estatus tiene su propio endpoint; 204 No Content
  changeOrderStatus: async (orderId: Id, status: string, signal?: AbortSignal): Promise<void> => {
    const command: ChangeOrderStatusCommand = { id: Number(orderId), status };
    await api.patch(`/requests/${orderId}/status`, command, { signal });
  },

  // Borrado lógico; 204 No Content
  deleteOrder: async (orderId: Id, signal?: AbortSignal): Promise<void> => {
    await api.delete(`/requests/${orderId}`, { signal });
  },

  getRequests: async (params: OrderQueryParameters, signal?: AbortSignal): Promise<PaginatedOrderResponse> => {
    const response = await api.get<PaginatedOrderResponse>('/request', { params, signal });
    return response.data;
  },

  //  gownSpecs: orderLinesApi<OrderGownSpecResponse, CreateGownSpecs, UpdateOrderGownSpec>('gown-specs'),
  // El backend asigna cap = "OSFA" cuando no se envía
  //  students: orderLinesApi<OrderStudentResponse, CreateOrderStudent[], CreateOrderStudent>('students'),
  // 400 si la orden no es de tipo BULK
  //  bulkItems: orderLinesApi<OrderBulkItemResponse, CreateBulkItems[], CreateBulkItems>('bulk-items'),
  // 400 si fieldOfStudyId / degreeLevel no cuadran con DegreeItems
  //  facultyMembers: orderLinesApi<OrderFacultyMemberResponse, CreateFacultyMember[], CreateFacultyMember>('faculty-members'),
};
