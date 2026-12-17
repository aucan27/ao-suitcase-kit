import axios from 'axios';
import type { ApiResponse } from '../types/api';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL?.replace(/\/$/, '') || `${import.meta.env.BASE_URL}api`,
  timeout: 15000,
  withCredentials: true,
  // Sin x-api-key: es un secreto del servidor y lo agrega el proxy de /api (vite.config.ts).
  // Mandarlo desde aquí lo dejaba visible en DevTools y dentro del bundle.
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      // dispatch(logout()) o redirigir al login
    }
    // Los errores (400, 404, 500) llegan con { message, errors[] }: se leen en el catch con toErrorMessage
    return Promise.reject(error);
  },
);

const isEnvelope = <T>(body: ApiResponse<T> | T): body is ApiResponse<T> =>
  typeof body === 'object' && body !== null && !Array.isArray(body) && 'succeeded' in body && 'data' in body;

// Unos endpoints envuelven el recurso en { succeeded, message, data } (detalle de orden, catálogos, POST)
// y otros lo devuelven directo (GET de las líneas de una orden); acepta ambos.
export const unwrapData = <T>(body: ApiResponse<T> | T): T => (isEnvelope(body) ? body.data : body);
