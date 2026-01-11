/**
 * Date helper functions
 * Pure functions only, no side effects
 */

export const formatDate = (date: Date): string => {
  return date.toLocaleDateString();
};

export const formatDateTime = (date: Date): string => {
  return date.toLocaleString();
};
