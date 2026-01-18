import { useEffect } from 'react';
import RootContainer from './src/components/RootContainer/RootContainer';
import { useThemeStore } from './src/store/themeStore';

/**
 * App entry point
 * Initializes persistent stores (theme) on startup
 */
function App() {
  /**
   * Initialize stores from persistent storage on app startup
   * Small delay ensures native modules are ready before accessing MMKV
   */
  useEffect(() => {
    // Small delay to ensure native modules are initialized
    const initTimer = setTimeout(() => {
      try {
        useThemeStore.getState().initialize();
      } catch (error) {
        console.error('Failed to initialize stores:', error);
        // Continue app execution even if storage initialization fails
        // Stores will use default values
      }
    }, 100);

    return () => clearTimeout(initTimer);
  }, []);

  return <RootContainer />;
}

export default App;
