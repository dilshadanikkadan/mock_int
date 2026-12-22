import axios from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL ?? '/api'

export const apiClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30_000,
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      axios.isAxiosError(error) && error.response?.data
        ? String(
            (error.response.data as { message?: string }).message ??
              error.message,
          )
        : error instanceof Error
          ? error.message
          : 'Request failed'
    return Promise.reject(new Error(message))
  },
)