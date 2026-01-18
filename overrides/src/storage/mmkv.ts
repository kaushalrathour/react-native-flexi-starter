/**
 * Lazy import of MMKV to avoid native module initialization issues
 * MMKV is only loaded when actually needed, not at module load time
 * react-native-mmkv exports createMMKV() function, not MMKV class
 */
let createMMKVFn: any = null;
let storageInstance: any = null;
let initializationAttempted = false;

/**
 * Get createMMKV function - lazy loaded to avoid native module issues
 * react-native-mmkv uses createMMKV() factory function, not a class constructor
 */
function getCreateMMKV(): any {
  if (!createMMKVFn) {
    try {
      // Use require instead of import to defer loading
      // This ensures MMKV is only loaded when actually needed
      let mmkvModule: any;
      try {
        mmkvModule = require('react-native-mmkv');
      } catch (requireError: any) {
        throw new Error(`Failed to require react-native-mmkv: ${requireError?.message || 'Unknown error'}`);
      }
      
      if (mmkvModule === undefined || mmkvModule === null) {
        throw new Error('react-native-mmkv module is undefined or null');
      }
      
      // react-native-mmkv exports createMMKV function, not MMKV class
      createMMKVFn = mmkvModule.createMMKV || mmkvModule.default?.createMMKV || mmkvModule.default;
      
      // Check if createMMKVFn is still undefined/null before proceeding
      if (createMMKVFn === undefined || createMMKVFn === null) {
        const moduleKeys = mmkvModule ? Object.keys(mmkvModule) : [];
        console.error('MMKV module structure:', {
          hasModule: !!mmkvModule,
          moduleType: typeof mmkvModule,
          moduleKeys,
          createMMKV: mmkvModule?.createMMKV,
          default: mmkvModule?.default,
        });
        throw new Error(`createMMKV function not found in react-native-mmkv module. Module keys: ${moduleKeys.join(', ')}`);
      }
      
      // Verify it's a function
      if (typeof createMMKVFn !== 'function') {
        throw new Error(`createMMKV is not a function (type: ${typeof createMMKVFn})`);
      }
    } catch (error: any) {
      console.error('Failed to load MMKV module:', error);
      const errorMessage = error?.message || 'Unknown error';
      throw new Error(`MMKV module not available: ${errorMessage}. Please check native module linking. Ensure you have run: cd android && ./gradlew clean && cd .. && npm run android`);
    }
  }
  return createMMKVFn;
}

/**
 * Initialize MMKV storage instance
 * Called lazily to avoid initialization issues during module load
 * Uses createMMKV() factory function to create the instance
 */
function initializeStorage(): any {
  if (!storageInstance) {
    if (initializationAttempted) {
      // If we already tried and failed, throw the error again
      throw new Error('MMKV initialization previously failed. Please check native module linking.');
    }
    
    initializationAttempted = true;
    try {
      const createMMKV = getCreateMMKV();
      
      // Additional safety check
      if (!createMMKV || typeof createMMKV !== 'function') {
        throw new Error('createMMKV is not a valid function');
      }
      
      // Use createMMKV() factory function to create instance
      storageInstance = createMMKV();
      
      if (!storageInstance) {
        throw new Error('createMMKV() returned undefined or null');
      }
    } catch (error: any) {
      initializationAttempted = false; // Allow retry on next attempt
      console.error('MMKV initialization error:', error);
      throw error; // Re-throw the original error
    }
  }
  return storageInstance;
}

/**
 * Storage keys - centralized to prevent typos and ensure consistency
 */
export const StorageKeys = {
  AUTH_TOKEN: 'auth_token',
  REFRESH_TOKEN: 'refresh_token',
  USER_ID: 'user_id',
  ORGANIZATION_ID: 'organization_id',
  ONBOARDING_COMPLETED: 'onboarding_completed',
  THEME_PREFERENCE: 'theme_preference',
  PREFERENCES: 'preferences',
} as const;

/**
 * Type-safe storage helpers
 * Wraps MMKV operations to provide consistent API and prevent key typos
 * Methods access storage lazily to avoid initialization issues
 */
export const storageHelpers = {
  // Auth tokens
  setToken: (token: string) => initializeStorage().set(StorageKeys.AUTH_TOKEN, token),
  getToken: (): string | undefined => initializeStorage().getString(StorageKeys.AUTH_TOKEN),
  removeToken: () => initializeStorage().delete(StorageKeys.AUTH_TOKEN),
  
  setRefreshToken: (token: string) => initializeStorage().set(StorageKeys.REFRESH_TOKEN, token),
  getRefreshToken: (): string | undefined => initializeStorage().getString(StorageKeys.REFRESH_TOKEN),
  removeRefreshToken: () => initializeStorage().delete(StorageKeys.REFRESH_TOKEN),
  
  // User data
  setUserId: (userId: string) => initializeStorage().set(StorageKeys.USER_ID, userId),
  getUserId: (): string | undefined => initializeStorage().getString(StorageKeys.USER_ID),
  removeUserId: () => initializeStorage().delete(StorageKeys.USER_ID),
  
  // Organization
  setOrganizationId: (orgId: string) => initializeStorage().set(StorageKeys.ORGANIZATION_ID, orgId),
  getOrganizationId: (): string | undefined => initializeStorage().getString(StorageKeys.ORGANIZATION_ID),
  removeOrganizationId: () => initializeStorage().delete(StorageKeys.ORGANIZATION_ID),
  
  // Preferences
  setOnboardingCompleted: (completed: boolean) => initializeStorage().set(StorageKeys.ONBOARDING_COMPLETED, completed),
  getOnboardingCompleted: (): boolean => initializeStorage().getBoolean(StorageKeys.ONBOARDING_COMPLETED) ?? false,
  
  setThemePreference: (isDark: boolean) => initializeStorage().set(StorageKeys.THEME_PREFERENCE, isDark),
  getThemePreference: (): boolean => initializeStorage().getBoolean(StorageKeys.THEME_PREFERENCE) ?? false,
  
  /**
   * Clear all authentication-related data
   * Used on logout to ensure tokens are removed
   */
  clearAuth: () => {
    const s = initializeStorage();
    s.delete(StorageKeys.AUTH_TOKEN);
    s.delete(StorageKeys.REFRESH_TOKEN);
    s.delete(StorageKeys.USER_ID);
  },
  
  /**
   * Clear all stored data
   * Use with caution - only for complete app reset scenarios
   */
  clearAll: () => initializeStorage().clearAll(),
};
