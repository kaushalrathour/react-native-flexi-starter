import { Text, Pressable, View } from 'react-native';
import { OnboardingScreenProps } from '../../types/navigation/RootStackParamList';
import { useThemeStore } from '../../store/themeStore';
import { useMemo } from 'react';
import { getStyling } from './styles';

const Onboarding = ({ navigation }: OnboardingScreenProps) => {
  const { colors } = useThemeStore();
  const styles = useMemo(() => {
    return getStyling(colors);
  }, [colors]);

  const handleNavigateHome = () => {
    navigation.navigate('Home');
  };

  return (
    <View style={styles.container}>
      <Pressable onPress={handleNavigateHome}>
        <Text style={styles.subHeading}>Go Home</Text>
      </Pressable>
    </View>
  );
};

export default Onboarding;