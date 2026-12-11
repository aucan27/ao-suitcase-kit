export interface LoginCredentials {
  email: string
  password: string
  rememberMe: boolean
}

export type UserRole =
  | 'SUPER_USER'
  | 'ADMIN'
  | 'ACCOUNT_EXECUTIVE'
  | 'REGULAR_USER'
  | 'SALES_REP'

export interface LoginResponse {
  user: {
    id: number
    name: string
    email: string
    role: UserRole
  }
}
