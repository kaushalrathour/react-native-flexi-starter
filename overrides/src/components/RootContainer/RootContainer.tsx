import { SafeAreaView, StatusBar } from 'react-native';
import NavigationContainer from '../../navigation/NavigationContainer';
import { useThemeStore } from '../../store/themeStore';
import { useMemo } from 'react';
import { getStyling } from './styles';

const RootContainer = () => {
  const { colors, isDarkMode } = useThemeStore();
  const styles = useMemo(() => getStyling(colors), [colors]);

  return (
    <SafeAreaView style={styles.safeAreaContainer}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <NavigationContainer />
    </SafeAreaView>
  );
};

export default RootContainer;
