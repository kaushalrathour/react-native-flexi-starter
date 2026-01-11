import { create } from 'zustand';
import { darkThemeColors, lightThemeColors, commonColors } from '../constants/colors';
import { AppColors } from '../types/colors';

const getThemeColors = (isDarkMode: boolean): AppColors => ({
  ...commonColors,
  ...(isDarkMode ? darkThemeColors : lightThemeColors),
});

export type ThemeState = {
  isDarkMode: boolean;
  colors: AppColors;
  toggleTheme: () => void;
  setDarkMode: (isDark: boolean) => void;
};

export const useThemeStore = create<ThemeState>((set) => ({
  isDarkMode: false,
  colors: getThemeColors(false),
  toggleTheme: () =>
    set((state) => ({
      isDarkMode: !state.isDarkMode,
      colors: getThemeColors(!state.isDarkMode),
    })),
  setDarkMode: (isDark: boolean) =>
    set({
      isDarkMode: isDark,
      colors: getThemeColors(isDark),
    }),
}));
