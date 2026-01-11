import { MMKV } from 'react-native-mmkv';

/**
 * MMKV storage instance
 * Used only for persistence: tokens, preferences, startup-critical flags
 * No large objects, no server data, minimal schema
 */
export const storage = new MMKV();

// Storage keys
export const StorageKeys = {
  AUTH_TOKEN: 'auth_token',
  USER_PREFERENCES: 'user_preferences',
  STARTUP_FLAG: 'startup_flag',
} as const;

// Helper functions
export const getStorageItem = <T>(key: string): T | undefined => {
  try {
    const value = storage.getString(key);
    return value ? (JSON.parse(value) as T) : undefined;
  } catch {
    return undefined;
  }
};

export const setStorageItem = <T>(key: string, value: T): void => {
  storage.set(key, JSON.stringify(value));
};

export const removeStorageItem = (key: string): void => {
  storage.delete(key);
};

export const clearStorage = (): void => {
  storage.clearAll();
};
