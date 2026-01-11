/**
 * API helper functions
 * Pure functions only, no side effects
 */

export const buildQueryString = (params: Record<string, string | number | boolean>): string => {
  const queryParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    queryParams.append(key, String(value));
  });
  return queryParams.toString();
};
