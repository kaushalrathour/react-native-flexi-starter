import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';

/**
 * Axios client instance
 * Exactly one Axios instance for the app
 */
export const client: AxiosInstance = axios.create({
  baseURL: 'https://api.example.com',
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Standard API response format from backend
 */
interface ApiResponse<T> {
  responseCode?: number;
  status?: 'success' | 'fail';
  statusCode?: number;
  data?: T;
  errors?: Array<{ field: string; message: string }>;
  message?: string;
}

/**
 * Request interceptor - automatically attaches auth token
 * Uses require() instead of import to avoid circular dependency with stores
 * Token is retrieved synchronously from MMKV storage
 */
client.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const { storageHelpers } = require('../storage/mmkv');
    const token = storageHelpers.getToken();
    
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    const organizationId = storageHelpers.getOrganizationId();
    if (organizationId && config.headers) {
      config.headers['X-Organization-ID'] = organizationId;
    }
    
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

/**
 * Response interceptor - normalizes all errors to Error objects
 * Extracts user-friendly error messages from backend response format
 * Handles network errors, server errors, and request errors consistently
 */
client.interceptors.response.use(
  (response) => {
    const data: ApiResponse<any> = response.data;
    if (data.status === 'fail') {
      // Extract error message from backend error format
      const errorMessage = data.errors?.[0]?.message || data.message || 'Request failed';
      const error = new Error(errorMessage);
      // Preserve status code for error handling
      (error as any).statusCode = data.statusCode || response.status;
      throw error;
    }
    return response;
  },
  (error: AxiosError) => {
    if (error.response) {
      const data = error.response.data as ApiResponse<any>;
      // Backend error format: { responseCode, status, statusCode, errors: [{ field, message }] }
      const errorMessage = data?.errors?.[0]?.message || data?.message || error.message || 'Network error';
      const customError = new Error(errorMessage);
      // Preserve status code for error handling
      (customError as any).statusCode = error.response.status;
      throw customError;
    } else if (error.request) {
      throw new Error('Network error - no response received. Please check your internet connection.');
    } else {
      throw new Error(error.message || 'Request failed');
    }
  }
);