import React, { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useThemeStore } from '../../store/themeStore';
import { getStyling } from './styles';
import { useThemeToggle } from './useThemeToggle';

interface ThemeToggleProps {
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'inline';
  showLabel?: boolean;
  size?: 'small' | 'medium' | 'large';
}

const ThemeToggle: React.FC<ThemeToggleProps> = ({
  position = 'top-right',
  showLabel = false,
  size = 'medium',
}) => {
  const { isDarkMode, colors, toggleTheme } = useThemeStore();
  const styles = useMemo(() => getStyling(colors, position, size), [colors, position, size]);
  const { thumbStyle } = useThemeToggle(isDarkMode);

  const handleToggleTheme = () => {
    toggleTheme();
  };

  const renderToggleButton = () => (
    <Pressable
      style={styles.toggleContainer}
      onPress={handleToggleTheme}
      accessibilityLabel={`Switch to ${isDarkMode ? 'light' : 'dark'} theme`}
      accessibilityRole="switch"
      accessibilityState={{ checked: isDarkMode }}
    >
      <View style={styles.toggleTrack}>
        <Animated.View style={[styles.toggleThumb, thumbStyle]}>
          <Text style={styles.toggleIcon}>{isDarkMode ? '🌙' : '☀️'}</Text>
        </Animated.View>
      </View>
      {showLabel && (
        <Text style={styles.toggleLabel}>{isDarkMode ? 'Dark' : 'Light'}</Text>
      )}
    </Pressable>
  );

  if (position === 'inline') {
    return renderToggleButton();
  }

  return <View style={styles.positionedContainer}>{renderToggleButton()}</View>;
};

export default ThemeToggle;
