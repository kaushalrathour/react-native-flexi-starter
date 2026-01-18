import { Text, Pressable, View, ScrollView } from 'react-native';
import { getStyling } from './styles';
import { useMemo } from 'react';
import { useThemeStore } from '../../store/themeStore';
import { HomeScreenProps } from '../../types/navigation/RootStackParamList';
import ThemeToggle from '../../components/ThemeToggle';
import ThemeDemo from '../../components/ThemeDemo';

const Home = ({ navigation }: HomeScreenProps) => {
  const { colors } = useThemeStore();
  const styles = useMemo(() => {
    return getStyling(colors);
  }, [colors]);

  const handleNavigateOnboarding = () => {
    navigation.navigate('Onboarding');
  };

  return (
    <>
      <ThemeToggle position="top-right" />
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.heading}>🚀 STC CLI Starter</Text>
        <Text style={styles.welcome}>Welcome to your new React Native CLI app!</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>📂 Project Structure</Text>
          <Text style={styles.cardText}>This app uses a scalable architecture:</Text>
          <Text style={styles.codeText}>
            src/
            {'\n'}├── components/     {'<-- Reusable UI components'}
            {'\n'}├── navigation/     {'<-- App routing system'}
            {'\n'}├── screens/        {'<-- Screen components (you\'re here!)'}
            {'\n'}├── store/          {'<-- Client state (Zustand)'}
            {'\n'}├── api/            {'<-- API calls & external services'}
            {'\n'}├── helpers/        {'<-- Helper functions'}
            {'\n'}├── hooks/          {'<-- Custom hooks'}
            {'\n'}├── storage/        {'<-- Persistent storage (MMKV)'}
            {'\n'}└── constants/      {'<-- Colors, fonts, spacing'}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>🎨 ScaledSheet Styling</Text>
          <Text style={styles.cardText}>This template uses ScaledSheet for responsive design:</Text>
          <Text style={styles.codeText}>
            // Numbers automatically become responsive:
            {'\n'}padding: 20        → "20@s" (horizontal scale)
            {'\n'}paddingTop: 10     → "10@vs" (vertical scale)
            {'\n'}fontSize: 16       → "16@ms" (font scale)
            {'\n'}
            {'\n'}// Never use margin, use gap/padding instead
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>⚛️ Zustand State Management</Text>
          <Text style={styles.cardText}>State management is already configured:</Text>
          <Text style={styles.codeText}>
            • Theme state (colors, dark/light mode)
            {'\n'}• Client state only (auth, preferences, UI state)
            {'\n'}• TypeScript support included
            {'\n'}• Simple and performant
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>🧭 Navigation</Text>
          <Text style={styles.cardText}>React Navigation v6 is set up with:</Text>
          <Text style={styles.codeText}>
            • Type-safe navigation
            {'\n'}• Screen transitions
            {'\n'}• Tab and stack navigators ready
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>🎨 Dynamic Theming System</Text>
          <Text style={styles.cardText}>Toggle the theme using the button in the top-right corner! Features:</Text>
          <Text style={styles.codeText}>
            • Zustand-powered theme state management
            {'\n'}• Automatic color updates across all components
            {'\n'}• Smooth animations with react-native-reanimated
            {'\n'}• TypeScript support with type-safe colors
            {'\n'}• Light/Dark mode with responsive design
          </Text>
        </View>

        <ThemeDemo />

        <Pressable style={styles.primaryButton} onPress={handleNavigateOnboarding}>
          <Text style={styles.buttonText}>👋 Check Onboarding Screen</Text>
        </Pressable>

        <View style={styles.footer}>
          <Text style={styles.footerText}>🏢 Built with STC CLI Starter Template</Text>
          <Text style={styles.footerSubText}>Start building your amazing app!</Text>
        </View>
      </ScrollView>
    </>
  );
};

export default Home;