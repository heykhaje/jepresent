import React, { useMemo, useRef } from 'react';
import {
  Animated,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppThemeTokens, LIGHT_TOKENS } from '../theme/tokens';
import { getPlatformGlassCapabilities } from '../utils/platformGlass';

export type AdaptiveButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

export interface AdaptiveButtonProps {
  label: string;
  onPress: () => void;
  theme?: AppThemeTokens;
  iconName?: keyof typeof Ionicons.glyphMap;
  variant?: AdaptiveButtonVariant;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

/**
 * Tombol interaktif adaptif dengan animasi pegas (`Animated.spring`).
 */
export const AdaptiveButton: React.FC<AdaptiveButtonProps> = ({
  label,
  onPress,
  theme = LIGHT_TOKENS,
  iconName,
  variant = 'primary',
  disabled = false,
  style,
  textStyle,
}) => {
  const translateYAnim = useRef(new Animated.Value(0)).current;
  const { useLiquidGlass } = useMemo(() => getPlatformGlassCapabilities(), []);

  const handlePressIn = () => {
    Animated.spring(translateYAnim, {
      toValue: 2,
      useNativeDriver: true,
      speed: 32,
      bounciness: 6,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(translateYAnim, {
      toValue: 0,
      useNativeDriver: true,
      speed: 24,
      bounciness: 10,
    }).start();
  };

  const variantStyle = getVariantStyles(variant, useLiquidGlass, theme);

  return (
    <Animated.View style={[{ transform: [{ translateY: translateYAnim }] }, style]}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        style={({ pressed }) => [
          styles.buttonBase,
          variantStyle.container,
          pressed && styles.pressedState,
          disabled && styles.disabled,
        ]}
      >
        <View style={styles.contentRow}>
          {iconName ? (
            <Ionicons
              name={iconName}
              size={16}
              color={variantStyle.textColor}
              style={styles.icon}
            />
          ) : null}
          <Text style={[styles.label, { color: variantStyle.textColor }, textStyle]}>
            {label}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
};

function getVariantStyles(
  variant: AdaptiveButtonVariant,
  isLiquidGlass: boolean,
  theme: AppThemeTokens
) {
  switch (variant) {
    case 'primary':
      return {
        container: {
          backgroundColor: theme.color.accent,
          borderColor: theme.color.accentDeep,
          borderWidth: 1,
          borderBottomWidth: 3,
        },
        textColor: theme.color.accentInk,
      };
    case 'danger':
      return {
        container: {
          backgroundColor: theme.color.errorBg,
          borderColor: theme.color.errorBorder,
          borderWidth: 1,
          borderBottomWidth: 2,
        },
        textColor: theme.color.errorInk,
      };
    case 'ghost':
      return {
        container: {
          backgroundColor: 'transparent',
          borderColor: theme.color.rule,
          borderWidth: 1,
          borderBottomWidth: 2,
        },
        textColor: theme.color.inkSecondary,
      };
    case 'secondary':
    default:
      return {
        container: {
          backgroundColor: isLiquidGlass
            ? theme.color.glassSurface
            : theme.color.androidSurface,
          borderColor: theme.color.ruleStrong,
          borderWidth: 1,
          borderBottomWidth: 3,
        },
        textColor: theme.color.ink,
      };
  }
}

const styles = StyleSheet.create({
  buttonBase: {
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginRight: 6,
  },
  label: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  pressedState: {
    opacity: 0.9,
  },
  disabled: {
    opacity: 0.45,
  },
});
