import { create } from 'zustand';
import { darkThemeColors, lightThemeColors, commonColors } from '../constants/colors';
import { AppColors } from '../types/colors';
import { storageHelpers } from '../storage/mmkv';

/**
 * Merges common colors with theme-specific colors
 * Common colors are always applied, then overridden by theme-specific ones
 */
const getThemeColors = (isDarkMode: boolean): AppColors => ({
  ...commonColors,
  ...(isDarkMode ? darkThemeColors : lightThemeColors),
});

export type ThemeState = {
  isDarkMode: boolean;
  colors: AppColors;
};

interface ThemeStore extends ThemeState {
  toggleTheme: () => void;
  setDarkMode: (isDark: boolean) => void;
  initialize: () => void;
}

/**
 * Theme store - manages app theme state (light/dark mode)
 * Persists theme preference to MMKV for app restarts
 */
export const useThemeStore = create<ThemeStore>((set) => ({
  isDarkMode: false,
  colors: getThemeColors(false),
  
  /**
   * Initialize theme from persistent storage
   * Called on app startup to restore user's theme preference
   */
  initialize: () => {
    try {
      const savedTheme = storageHelpers.getThemePreference();
      set({
        isDarkMode: savedTheme,
        colors: getThemeColors(savedTheme),
      });
    } catch (error) {
      console.warn('Failed to initialize theme from storage, using defaults:', error);
      // Use default theme if storage is unavailable
      set({
        isDarkMode: false,
        colors: getThemeColors(false),
      });
    }
  },
  
  /**
   * Toggle between light and dark mode
   * Persists the new preference immediately
   */
  toggleTheme: () => {
    set((state) => {
      const newIsDark = !state.isDarkMode;
      try {
        storageHelpers.setThemePreference(newIsDark);
      } catch (error) {
        console.warn('Failed to persist theme preference:', error);
      }
      return {
        isDarkMode: newIsDark,
        colors: getThemeColors(newIsDark),
      };
    });
  },
  
  /**
   * Set theme mode explicitly
   * Used when user manually selects a theme
   */
  setDarkMode: (isDark: boolean) => {
    try {
      storageHelpers.setThemePreference(isDark);
    } catch (error) {
      console.warn('Failed to persist theme preference:', error);
    }
    set({
      isDarkMode: isDark,
      colors: getThemeColors(isDark),
    });
  },
}));
