// Envoltura que usan el detalle de orden, los catálogos y los POST
export interface ApiResponse<T> {
  succeeded: boolean;
  message: string | null;
  data: T;
}

export interface PagedResponse<T> extends ApiResponse<T> {
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
}

// Cuerpo de todos los errores (400, 404 y 500) que arma el GlobalExceptionHandlerMiddleware.
// Ya no hay respuestas 200 con succeeded: false: un fallo siempre llega como status de error.
export interface ApiErrorResponse {
  succeeded: false;
  message: string;
  traceId?: string;
  errors?: string[];
}
