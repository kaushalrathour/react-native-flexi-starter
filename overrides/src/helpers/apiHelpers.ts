import { storageHelpers } from '../storage/mmkv';
import { client } from '../api/client';

/**
 * API helper functions
 */

/**
 * Build query string from parameters
 * Pure function - no side effects
 */
export const buildQueryString = (params: Record<string, string | number | boolean>): string => {
  const queryParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    queryParams.append(key, String(value));
  });
  return queryParams.toString();
};

/**
 * Remove authentication token and clear auth headers
 * Used on logout or when token is invalid
 * Note: This function has side effects (modifies storage and axios headers)
 */
export const removeAuthToken = (): void => {
  storageHelpers.removeToken();
  storageHelpers.removeRefreshToken();
  storageHelpers.removeUserId();
  storageHelpers.removeOrganizationId();
  
  // Remove Authorization header from axios client
  delete client.defaults.headers.common['Authorization'];
  delete client.defaults.headers.common['X-Organization-ID'];
};

/**
 * Set authentication token and update headers
 * Used after successful login or token refresh
 * Note: This function has side effects (modifies storage and axios headers)
 */
export const setAuthToken = (token: string, refreshToken?: string, userId?: string, organizationId?: string): void => {
  storageHelpers.setToken(token);
  if (refreshToken) {
    storageHelpers.setRefreshToken(refreshToken);
  }
  if (userId) {
    storageHelpers.setUserId(userId);
  }
  if (organizationId) {
    storageHelpers.setOrganizationId(organizationId);
  }
  
  // Update Authorization header in axios client
  client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  if (organizationId) {
    client.defaults.headers.common['X-Organization-ID'] = organizationId;
  }
};
