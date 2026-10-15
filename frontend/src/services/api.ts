import axios, { isAxiosError } from 'axios'
import { useAuthStore } from '../store/authStore'

export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'

/**
 * Turn an API error into copy for the user. NestJS validation errors arrive
 * as an array of messages; only the first is shown.
 */
export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError<{ message?: string | string[] }>(error)) {
    const message = error.response?.data?.message
    if (Array.isArray(message) && message.length > 0) return message[0]
    if (typeof message === 'string' && message) return message
    if (!error.response) return "We can't reach Urban Vogue right now. Check your connection and try again."
  }
  return fallback
}

// Create axios instance with base URL
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor - Add JWT access token to every request
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    // Add cache-busting timestamp to prevent stale 304 responses
    config.params = {
      ...config.params,
      _t: new Date().getTime(),
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

const PUBLIC_AUTH_PATHS = [
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
  '/auth/forgot-password',
  '/auth/verify-reset-code',
  '/auth/reset-password',
]

// Flag to prevent multiple simultaneous refresh calls
let isRefreshing = false
// Queue of requests that failed while refreshing, to retry after
let failedQueue: Array<{
  resolve: (value: unknown) => void
  reject: (reason?: unknown) => void
}> = []

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error)
    } else {
      resolve(token)
    }
  })
  failedQueue = []
}

// Response interceptor - Auto-refresh access token on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    // Skip refresh logic for public auth endpoints to avoid loops
    const isAuthEndpoint = PUBLIC_AUTH_PATHS.some((path) =>
      originalRequest?.url?.includes(path)
    )

    if (error.response?.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      const refreshToken = useAuthStore.getState().refreshToken

      // No refresh token - force logout
      if (!refreshToken) {
        useAuthStore.getState().logout()
        window.location.href = '/login'
        return Promise.reject(error)
      }

      // If already refreshing, queue this request
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`
          return api(originalRequest)
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        // Call refresh endpoint directly (not through api to avoid interceptor loop)
        const response = await axios.post(`${API_URL}/auth/refresh`, {
          refreshToken,
        })

        const { accessToken, refreshToken: newRefreshToken } = response.data

        // Update store with new tokens
        useAuthStore.getState().setToken(accessToken, newRefreshToken)

        // Retry all queued requests with new token
        processQueue(null, accessToken)

        // Retry original request
        originalRequest.headers.Authorization = `Bearer ${accessToken}`
        return api(originalRequest)
      } catch (refreshError) {
        // Refresh token is invalid or expired - force logout
        processQueue(refreshError, null)
        useAuthStore.getState().logout()
        window.location.href = '/login'
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

export default api
