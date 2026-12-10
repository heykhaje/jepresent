import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  LayoutChangeEvent,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { GlassContainer, GlassView } from 'expo-glass-effect';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppTab } from '../types/excuse';
import { AppThemeTokens } from '../theme/tokens';
import { getPlatformGlassCapabilities } from '../utils/platformGlass';
import { triggerImpactHaptic, triggerSelectionHaptic } from '../utils/haptics';

export interface AdaptiveBottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  theme: AppThemeTokens;
  liquidGlassEnabled: boolean;
}

interface NavItemConfig {
  key: AppTab;
  label: string;
  iconActive: keyof typeof Ionicons.glyphMap;
  iconInactive: keyof typeof Ionicons.glyphMap;
}

const NAV_ITEMS: NavItemConfig[] = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    iconActive: 'grid',
    iconInactive: 'grid-outline',
  },
  {
    key: 'activity',
    label: 'Aktivitas',
    iconActive: 'list',
    iconInactive: 'list-outline',
  },
  {
    key: 'settings',
    label: 'Pengaturan',
    iconActive: 'settings',
    iconInactive: 'settings-outline',
  },
];

/**
 * Navigasi bawah bergaya WhatsApp iPhone (iOS 27 Liquid Glass):
 * - Hanya kapsul/pil kaca bening yang bergerak mengikuti jari ke kanan/kiri.
 * - Halaman UI (Dashboard / Aktivitas / Pengaturan) TIDAK ikut bergeser saat jari menggeser kapsul;
 *   halaman baru berpindah saat jari dilepas/berhenti di tab tujuan.
 */
export const AdaptiveBottomNav: React.FC<AdaptiveBottomNavProps> = ({
  activeTab,
  onSelectTab,
  theme,
  liquidGlassEnabled,
}) => {
  const insets = useSafeAreaInsets();
  const caps = useMemo(() => getPlatformGlassCapabilities(), []);
  const useGlass = liquidGlassEnabled;
  const useNativeGlass = useGlass && caps.hasNativeLiquidGlassAPI;

  const [barWidth, setBarWidth] = useState(0);
  const pillTranslateX = useRef(new Animated.Value(0)).current;
  const pillScale = useRef(new Animated.Value(1)).current;

  const barWidthRef = useRef(0);
  const activeTabRef = useRef<AppTab>(activeTab);
  activeTabRef.current = activeTab;
  const onSelectTabRef = useRef(onSelectTab);
  onSelectTabRef.current = onSelectTab;

  const dragStartXRef = useRef(0);
  const lastHoveredIndexRef = useRef(0);

  const tabWidth = barWidth > 0 ? barWidth / NAV_ITEMS.length : 0;

  // Sinkronkan posisi pil saat activeTab berubah dari luar (misal tap tombol "Lihat semua")
  useEffect(() => {
    if (tabWidth <= 0) return;
    const idx = Math.max(
      0,
      NAV_ITEMS.findIndex((i) => i.key === activeTab)
    );
    Animated.spring(pillTranslateX, {
      toValue: idx * tabWidth,
      useNativeDriver: true,
      speed: 24,
      bounciness: 8,
    }).start();
  }, [activeTab, tabWidth, pillTranslateX]);

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    setBarWidth(w);
    barWidthRef.current = w;
    const idx = Math.max(
      0,
      NAV_ITEMS.findIndex((i) => i.key === activeTabRef.current)
    );
    pillTranslateX.setValue(idx * (w / NAV_ITEMS.length));
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) =>
        Math.abs(gesture.dx) > 6 && Math.abs(gesture.dx) > Math.abs(gesture.dy),
      onPanResponderGrant: () => {
        const w = barWidthRef.current;
        const tabW = w > 0 ? w / NAV_ITEMS.length : 0;
        const currentIndex = Math.max(
          0,
          NAV_ITEMS.findIndex((i) => i.key === activeTabRef.current)
        );
        dragStartXRef.current = currentIndex * tabW;
        lastHoveredIndexRef.current = currentIndex;

        triggerImpactHaptic();
        Animated.spring(pillScale, {
          toValue: 1.09,
          useNativeDriver: true,
          speed: 30,
          bounciness: 10,
        }).start();
      },
      onPanResponderMove: (_, gesture) => {
        const w = barWidthRef.current;
        if (w <= 0) return;

        const tabW = w / NAV_ITEMS.length;
        const maxX = w - tabW;
        const clampedX = Math.max(0, Math.min(maxX, dragStartXRef.current + gesture.dx));

        // Hanya kapsul/pil yang bergerak mengikuti jari; UI halaman tetap diam
        pillTranslateX.setValue(clampedX);

        const hoveredIndex = Math.round(clampedX / tabW);
        if (hoveredIndex !== lastHoveredIndexRef.current) {
          lastHoveredIndexRef.current = hoveredIndex;
          triggerSelectionHaptic();
        }
      },
      onPanResponderRelease: (_, gesture) => {
        Animated.spring(pillScale, {
          toValue: 1,
          useNativeDriver: true,
          speed: 24,
          bounciness: 12,
        }).start();

        const w = barWidthRef.current;
        if (w <= 0) return;

        const tabW = w / NAV_ITEMS.length;
        const maxX = w - tabW;
        const clampedX = Math.max(0, Math.min(maxX, dragStartXRef.current + gesture.dx));
        const targetIndex = Math.round(clampedX / tabW);
        const targetItem = NAV_ITEMS[targetIndex];

        Animated.spring(pillTranslateX, {
          toValue: targetIndex * tabW,
          useNativeDriver: true,
          speed: 24,
          bounciness: 8,
        }).start();

        if (targetItem && targetItem.key !== activeTabRef.current) {
          onSelectTabRef.current(targetItem.key);
        }
      },
      onPanResponderTerminate: () => {
        Animated.spring(pillScale, {
          toValue: 1,
          useNativeDriver: true,
        }).start();
        const w = barWidthRef.current;
        const tabW = w > 0 ? w / NAV_ITEMS.length : 0;
        const targetIndex = lastHoveredIndexRef.current;
        Animated.spring(pillTranslateX, {
          toValue: targetIndex * tabW,
          useNativeDriver: true,
        }).start();
        const targetItem = NAV_ITEMS[targetIndex];
        if (targetItem) {
          onSelectTabRef.current(targetItem.key);
        }
      },
    })
  ).current;

  const renderSlidingPill = () => {
    if (tabWidth <= 0) return null;

    if (useNativeGlass) {
      return (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.nativeSlidingPillWrap,
            {
              width: tabWidth - 4,
              transform: [{ translateX: pillTranslateX }, { scale: pillScale }],
            },
          ]}
        >
          <GlassView
            glassEffectStyle="clear"
            isInteractive
            colorScheme={theme.isDark ? 'dark' : 'light'}
            tintColor={theme.color.accentSoft}
            style={styles.nativeSlidingPill}
          />
        </Animated.View>
      );
    }

    if (useGlass) {
      return (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.slidingPillGlass,
            {
              width: tabWidth - 4,
              borderColor: theme.color.glint,
              transform: [{ translateX: pillTranslateX }, { scale: pillScale }],
            },
          ]}
        >
          <BlurView
            intensity={85}
            tint={theme.isDark ? caps.blurTintDark : caps.blurTintLight}
            style={styles.pillBlurFill}
          >
            <View
              style={[
                styles.pillInnerSheen,
                {
                  backgroundColor: theme.isDark
                    ? 'rgba(255, 255, 255, 0.14)'
                    : 'rgba(255, 255, 255, 0.55)',
                },
              ]}
            />
            <View style={[styles.pillTopRim, { backgroundColor: theme.color.glint }]} />
          </BlurView>
        </Animated.View>
      );
    }

    return (
      <Animated.View
        pointerEvents="none"
        style={[
          styles.slidingPillFlat,
          {
            width: tabWidth - 4,
            backgroundColor: theme.color.accentSoft,
            borderColor: theme.color.ruleStrong,
            transform: [{ translateX: pillTranslateX }, { scale: pillScale }],
          },
        ]}
      />
    );
  };

  const renderTabs = () => (
    <View
      style={styles.tabsRow}
      onLayout={handleLayout}
      {...panResponder.panHandlers}
    >
      {renderSlidingPill()}

      {NAV_ITEMS.map((item) => {
        const isActive = activeTab === item.key;
        return (
          <Pressable
            key={item.key}
            onPress={() => onSelectTab(item.key)}
            style={styles.tabItem}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
          >
            <Ionicons
              name={isActive ? item.iconActive : item.iconInactive}
              size={20}
              color={isActive ? theme.color.accent : theme.color.muted}
            />
            <Text
              style={[
                styles.tabLabel,
                {
                  color: isActive ? theme.color.accent : theme.color.muted,
                  fontWeight: isActive ? '700' : '500',
                },
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );

  if (useNativeGlass) {
    return (
      <View
        pointerEvents="box-none"
        style={[
          styles.iosFloatingWrapper,
          { paddingBottom: Math.max(insets.bottom, 12) },
        ]}
      >
        <GlassContainer spacing={8} style={styles.nativeContainer}>
          <GlassView
            glassEffectStyle="regular"
            isInteractive
            colorScheme={theme.isDark ? 'dark' : 'light'}
            style={styles.nativeNavBar}
          >
            {renderTabs()}
          </GlassView>
        </GlassContainer>
      </View>
    );
  }

  if (useGlass) {
    return (
      <View
        pointerEvents="box-none"
        style={[
          styles.iosFloatingWrapper,
          { paddingBottom: Math.max(insets.bottom, 12) },
        ]}
      >
        <View
          style={[
            styles.iosGlassPill,
            {
              backgroundColor: theme.color.glassSurface,
              borderColor: theme.color.glassBorder,
            },
          ]}
        >
          <BlurView
            intensity={72}
            tint={theme.isDark ? caps.blurTintDark : caps.blurTintLight}
            style={styles.blurFill}
          >
            <View
              pointerEvents="none"
              style={[styles.topGlint, { backgroundColor: theme.color.glint }]}
            />
            {renderTabs()}
          </BlurView>
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.androidNavContainer,
        {
          backgroundColor: theme.color.androidNavBg,
          borderTopColor: theme.color.rule,
          paddingBottom: Math.max(insets.bottom, Platform.OS === 'android' ? 10 : 12),
        },
      ]}
    >
      {renderTabs()}
    </View>
  );
};

const styles = StyleSheet.create({
  iosFloatingWrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 0,
  },
  nativeContainer: {
    width: '100%',
  },
  nativeNavBar: {
    borderRadius: 32,
    paddingVertical: 7,
    paddingHorizontal: 8,
    overflow: 'hidden',
  },
  iosGlassPill: {
    borderRadius: 32,
    overflow: 'hidden',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.16,
    shadowRadius: 22,
  },
  blurFill: {
    width: '100%',
    paddingVertical: 7,
    paddingHorizontal: 8,
  },
  topGlint: {
    position: 'absolute',
    top: 0,
    left: 22,
    right: 22,
    height: 1.5,
    zIndex: 2,
  },
  androidNavContainer: {
    borderTopWidth: 1,
    paddingTop: 8,
    paddingHorizontal: 12,
    elevation: 8,
  },
  tabsRow: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  nativeSlidingPillWrap: {
    position: 'absolute',
    left: 2,
    top: 0,
    bottom: 0,
    borderRadius: 25,
    overflow: 'hidden',
  },
  nativeSlidingPill: {
    flex: 1,
    borderRadius: 25,
  },
  slidingPillGlass: {
    position: 'absolute',
    left: 2,
    top: 0,
    bottom: 0,
    borderRadius: 25,
    overflow: 'hidden',
    borderWidth: 1.2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 4,
  },
  pillBlurFill: {
    flex: 1,
  },
  pillInnerSheen: {
    flex: 1,
  },
  pillTopRim: {
    position: 'absolute',
    top: 0,
    left: 10,
    right: 10,
    height: 1.5,
    borderRadius: 999,
  },
  slidingPillFlat: {
    position: 'absolute',
    left: 2,
    top: 1,
    bottom: 1,
    borderRadius: 22,
    borderWidth: 1,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    gap: 3,
    zIndex: 2,
  },
  tabLabel: {
    fontSize: 11.5,
  },
});
