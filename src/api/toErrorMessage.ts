import axios from 'axios';
import type { ApiErrorResponse } from '../types/api';

export function toErrorMessage(err: unknown, fallback = 'Error desconocido'): string {
  if (axios.isAxiosError(err)) {
    // `title` cubre las respuestas ProblemDetails del backend
    const data = err.response?.data as (Partial<ApiErrorResponse> & { title?: string }) | undefined;
    const msg = data?.message ?? data?.title ?? err.response?.statusText ?? err.message;
    // Detalle de validación (FluentValidation / reglas de negocio) en los 400
    const details = Array.isArray(data?.errors) && data.errors.length > 0 ? `: ${data.errors.join('; ')}` : '';
    return `${err.response?.status ?? ''} ${msg}${details}`.trim();
  }
  return err instanceof Error ? err.message : fallback;
}
