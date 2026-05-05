import axios, { type AxiosError } from 'axios'
import { mockResolve } from './mock'

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 4000,
})

/**
 * Dev-only fallback: when the real Spring Boot backend is unavailable
 * (network error or 5xx), synthesize a response from the in-memory mock.
 * This is a no-op in production builds.
 */
if (import.meta.env.DEV) {
  client.interceptors.response.use(
    r => r,
    (err: AxiosError) => {
      const isNetwork = !err.response || (err.response.status >= 500)
      if (!isNetwork || !err.config) return Promise.reject(err)
      try {
        const data = mockResolve(
          err.config.url ?? '',
          (err.config.method ?? 'get').toLowerCase(),
          typeof err.config.data === 'string' ? JSON.parse(err.config.data) : err.config.data,
          err.config.params as Record<string, unknown> | undefined,
        )
        return Promise.resolve({
          data,
          status: 200,
          statusText: 'OK (mock)',
          headers: {},
          config: err.config,
        })
      } catch {
        return Promise.reject(err)
      }
    },
  )
}

export default client
