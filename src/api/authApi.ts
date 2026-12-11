import axios from 'axios'
import { api, unwrapData } from './client'
import type { ApiResponse } from '../types/api'
import type { LoginCredentials, LoginResponse } from '../types/auth'

type AuthUser = LoginResponse['user']

const isAuthUser = (value: unknown): value is AuthUser =>
  typeof value === 'object'
  && value !== null
  && 'id' in value
  && 'email' in value
  && 'role' in value
  && typeof value.id === 'number'
  && typeof value.email === 'string'
  && typeof value.role === 'string'

export const authApi = {
  login: async (credentials: LoginCredentials, signal?: AbortSignal): Promise<LoginResponse> => {
    const { email, password } = credentials
    const response = await api.post<ApiResponse<LoginResponse> | LoginResponse>(
      '/auth/login',
      { email, password },
      { signal },
    )
    const data: unknown = unwrapData(response.data)
    if (
      typeof data !== 'object'
      || data === null
      || !('user' in data)
      || !isAuthUser(data.user)
    ) {
      throw new Error('Invalid login response')
    }
    return { user: data.user }
  },

  getSession: async (signal?: AbortSignal): Promise<LoginResponse['user'] | null> => {
    try {
      const response = await api.get<ApiResponse<LoginResponse['user']> | LoginResponse['user']>(
        '/auth/me',
        { signal },
      )
      const data: unknown = unwrapData(response.data)
      if (isAuthUser(data)) return data
      if (
        typeof data === 'object'
        && data !== null
        && 'user' in data
        && isAuthUser(data.user)
      ) {
        return data.user
      }
      return null
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) return null
      throw error
    }
  },

  forgotPassword: async (email: string, signal?: AbortSignal): Promise<void> => {
    await api.post('/auth/forgot-password', { email }, { signal })
  },

  logout: async (signal?: AbortSignal): Promise<void> => {
    await api.post('/auth/logout', undefined, { signal })
  },
}
