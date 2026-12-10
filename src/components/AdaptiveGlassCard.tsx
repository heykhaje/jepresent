import React, { useMemo } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { GlassView } from 'expo-glass-effect';
import { AppThemeTokens, LIGHT_TOKENS } from '../theme/tokens';
import { getPlatformGlassCapabilities } from '../utils/platformGlass';

export interface AdaptiveGlassCardProps {
  children: React.ReactNode;
  theme?: AppThemeTokens;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  intensity?: number;
  tintVariant?: 'paper' | 'mint';
  disableBlur?: boolean;
}

/**
 * Kartu adaptif OS:
 * - iOS 26/27+: Memakai `GlassView` (`expo-glass-effect`) yang memanggil `UIGlassEffect` bawaan iOS.
 * - iOS versi lama: Fallback ke `BlurView` (`expo-blur`).
 * - Android / non-glass: Permukaan elevated bersih & ringan GPU.
 */
export const AdaptiveGlassCard: React.FC<AdaptiveGlassCardProps> = ({
  children,
  theme = LIGHT_TOKENS,
  style,
  contentStyle,
  intensity = 52,
  tintVariant = 'paper',
  disableBlur = false,
}) => {
  const capabilities = useMemo(() => getPlatformGlassCapabilities(), []);
  const shouldRenderGlass = !disableBlur;

  if (shouldRenderGlass && capabilities.hasNativeLiquidGlassAPI) {
    return (
      <GlassView
        glassEffectStyle="regular"
        colorScheme={theme.isDark ? 'dark' : 'light'}
        tintColor={tintVariant === 'mint' ? theme.color.accentSoft : undefined}
        style={[
          styles.nativeGlassCard,
          { borderRadius: theme.radius.card },
          style,
        ]}
      >
        <View style={[styles.innerContent, contentStyle]}>{children}</View>
      </GlassView>
    );
  }

  if (shouldRenderGlass) {
    const glassBg =
      tintVariant === 'mint'
        ? theme.color.glassMintSurface
        : theme.color.glassSurface;

    return (
      <View
        style={[
          styles.glassOuter,
          {
            backgroundColor: glassBg,
            borderColor: theme.color.glassBorder,
            borderRadius: theme.radius.card,
          },
          style,
        ]}
      >
        <BlurView
          intensity={intensity}
          tint={theme.isDark ? capabilities.blurTintDark : capabilities.blurTintLight}
          style={styles.blurContainer}
        >
          <View
            pointerEvents="none"
            style={[styles.topGlint, { backgroundColor: theme.color.glint }]}
          />
          <View style={[styles.innerContent, contentStyle]}>{children}</View>
        </BlurView>
      </View>
    );
  }

  const androidBg =
    tintVariant === 'mint'
      ? theme.color.paperMint
      : theme.color.androidSurface;

  return (
    <View
      style={[
        styles.androidCard,
        {
          backgroundColor: androidBg,
          borderColor: theme.color.rule,
          borderRadius: theme.radius.card,
        },
        style,
      ]}
    >
      <View style={[styles.innerContent, contentStyle]}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  nativeGlassCard: {
    overflow: 'hidden',
  },
  glassOuter: {
    overflow: 'hidden',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 18,
  },
  blurContainer: {
    width: '100%',
  },
  topGlint: {
    position: 'absolute',
    top: 0,
    left: 12,
    right: 12,
    height: 1.5,
    zIndex: 2,
  },
  innerContent: {
    padding: 16,
  },
  androidCard: {
    borderWidth: 1,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
  },
});
