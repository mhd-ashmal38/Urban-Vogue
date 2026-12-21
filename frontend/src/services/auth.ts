import api from './api'
import { useAuthStore, type User as AuthUser } from '../store/authStore'

// Define types matching your backend DTOs
interface LoginDto {
  email: string
  password: string
}

interface RegisterDto {
  name: string
  email: string
  password: string
  marketingOptIn?: boolean
}

interface ForgotPasswordDto {
  email: string
}

interface VerifyResetCodeDto {
  email: string
  code: string
}

interface ResetPasswordDto {
  /** Single-use token returned by verifyResetCode, not the emailed code */
  token: string
  password: string
}

interface AuthResponse {
  user: AuthUser
  accessToken: string
  refreshToken: string
  refreshTokenExpiry: string
}

interface RefreshResponse {
  accessToken: string
  refreshToken: string
  refreshTokenExpiry: string
}

interface MessageResponse {
  message: string
}

interface VerifyResetCodeResponse {
  resetToken: string
}

// Auth API methods
export const authApi = {
  // Login user
  login: async (data: LoginDto): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/login', data)
    return response.data
  },

  // Register new user
  register: async (data: RegisterDto): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/register', data)
    return response.data
  },

  // Get current user profile
  getProfile: async (): Promise<AuthUser> => {
    const response = await api.get<AuthUser>('/auth/profile')
    return response.data
  },

  // Refresh access token using refresh token
  refresh: async (refreshToken: string): Promise<RefreshResponse> => {
    const response = await api.post<RefreshResponse>('/auth/refresh', { refreshToken })
    return response.data
  },

  // Logout - invalidates refresh token in DB
  logout: async (): Promise<MessageResponse> => {
    const response = await api.post<MessageResponse>('/auth/logout')
    return response.data
  },

  // Step 1 of password reset: email a 6-digit code
  forgotPassword: async (data: ForgotPasswordDto): Promise<MessageResponse> => {
    const response = await api.post<MessageResponse>(
      '/auth/forgot-password',
      data
    )
    return response.data
  },

  // Step 2 of password reset: exchange the code for a reset token
  verifyResetCode: async (data: VerifyResetCodeDto): Promise<VerifyResetCodeResponse> => {
    const response = await api.post<VerifyResetCodeResponse>('/auth/verify-reset-code', data)
    return response.data
  },

  // Step 3 of password reset: set the new password
  resetPassword: async (data: ResetPasswordDto): Promise<MessageResponse> => {
    const response = await api.post<MessageResponse>('/auth/reset-password', data)
    return response.data
  },
}

/**
 * Sign out everywhere this session is known: revoke the refresh token on the
 * server, then clear local state even if the request fails.
 */
export async function signOut() {
  try {
    await authApi.logout()
  } catch {
    // Already signed out on the server, or offline: local sign-out still applies
  } finally {
    useAuthStore.getState().logout()
  }
}
