import { useEffect } from 'react';
import { useSharedValue, useAnimatedStyle, withTiming, interpolate } from 'react-native-reanimated';

export const useThemeToggle = (isDarkMode: boolean) => {
  const animatedValue = useSharedValue(isDarkMode ? 1 : 0);

  useEffect(() => {
    animatedValue.value = withTiming(isDarkMode ? 1 : 0, { duration: 300 });
  }, [isDarkMode, animatedValue]);

  const thumbStyle = useAnimatedStyle(() => {
    const translateX = interpolate(animatedValue.value, [0, 1], [2, 22]);
    return {
      transform: [{ translateX }],
    };
  });

  return {
    thumbStyle,
  };
};
