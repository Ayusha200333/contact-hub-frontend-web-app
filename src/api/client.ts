import axios, { AxiosError, type InternalAxiosRequestConfig, type AxiosResponse } from 'axios';
import type { ApiErrorResponse } from '../types/contact';

// ─── Axios instance ───────────────────────────────────────────────────────────
const API_BASE_URL = 'http://34.14.207.163';

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15_000,
});

// ─── Request interceptor ─────────────────────────────────────────────────────
// Placeholder for future auth token injection.
client.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Future: const token = localStorage.getItem('token');
    // if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error: unknown) => Promise.reject(error),
);

// ─── Response interceptor ────────────────────────────────────────────────────
client.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: unknown) => {
    if (error instanceof AxiosError) {
      const status = error.response?.status;

      // Map HTTP status codes to user-friendly messages
      const messageMap: Record<number, string> = {
        400: 'The request was invalid. Please check your input.',
        401: 'You are not authorised. Please log in again.',
        403: 'You do not have permission to perform this action.',
        404: 'The requested resource was not found.',
        409: 'A conflict occurred. This record may already exist.',
        500: 'An unexpected server error occurred. Please try again later.',
        502: 'The server is temporarily unavailable. Please try again.',
        503: 'The service is currently unavailable. Please try again.',
      };

      const serverMessage = (error.response?.data as ApiErrorResponse)?.message;
      const friendlyMessage =
        serverMessage ??
        (status ? (messageMap[status] ?? `Unexpected error (${status}).`) : 'Unable to reach the server. Please check your connection.');

      // Attach a normalised message so components can display it directly
      const normalised = new AxiosError(
        friendlyMessage,
        error.code,
        error.config,
        error.request,
        error.response,
      );
      return Promise.reject(normalised);
    }
    return Promise.reject(error);
  },
);

export default client;
