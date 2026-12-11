export interface KpiData {
    id: string;
    label: string;
    value: string | number;
    icon: string;
}

export interface DashboardMetricsResponse {
    kpis: KpiData[];
}

export interface DashboardFilters {
    schoolName?: string;
    salesRep?: string;
    requestStatus?: string;
}

// data de GET /orders/kpis-orders
export interface OrderKpisResponse {
    createdToday: number;
    totalOrders: number;
    byStatus: { status: string; count: number }[];
    totalRequests?: number;
    active?: number;
    pending?: number;
    inProgress?: number;
    delayed?: number;
    closingInTwoDays?: number;
}
