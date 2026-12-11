import { api, unwrapData } from './client'
import type { ApiResponse } from '../types/api'
import type { DashboardFilters, DashboardMetricsResponse, OrderKpisResponse } from '../types/dashboard'

// El reporte de la API la documenta como /orders/kpis, pero el backend responde 404 en esa ruta
// (la resuelve como /orders/{id}); se usa la que sí existe.
const KPIS_PATH = '/orders/kpis-orders'

export const dashboardApi = {
  getMetrics: async (filters: DashboardFilters = {}, signal?: AbortSignal): Promise<DashboardMetricsResponse> => {
    const response = await api.get<ApiResponse<OrderKpisResponse>>(KPIS_PATH, {
      params: filters,
      signal,
    });
    const kpisData = unwrapData(response.data);
    const countByStatus = (status: string) =>
      kpisData?.byStatus?.find(item => item.status === status)?.count ?? 0;

    return {
      kpis: [
        {
          id: 'total-requests',
          label: 'Total Request',
          value: kpisData?.totalRequests ?? kpisData?.totalOrders ?? 0,
          icon: 'clipboard-list',
        },
        {
          id: 'active',
          label: 'Active',
          value: kpisData?.active ?? countByStatus('ACTIVE'),
          icon: 'activity',
        },
        {
          id: 'pending',
          label: 'Pending',
          value: kpisData?.pending ?? countByStatus('PENDING_PROCESS'),
          icon: 'clock',
        },
        {
          id: 'in-progress',
          label: 'In Progress',
          value: kpisData?.inProgress ?? countByStatus('IN_PROGRESS'),
          icon: 'loader',
        },
        {
          id: 'delayed',
          label: 'Delayed',
          value: kpisData?.delayed ?? countByStatus('DELAYED'),
          icon: 'alert',
        },
        {
          id: 'closing-in-two-days',
          label: 'Closing in 2 days',
          value: kpisData?.closingInTwoDays ?? countByStatus('CLOSING_IN_TWO_DAYS'),
          icon: 'calendar',
        },
      ]
    }
  },
}
