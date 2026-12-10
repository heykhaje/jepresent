import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppState } from '../context/AppStateContext';

/**
 * Pembungkus layar standar untuk setiap tab NativeTabs.
 */
export const ScreenShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { theme } = useAppState();

  return (
    <LinearGradient
      colors={[theme.color.paper, theme.color.paperMint, theme.color.paper]}
      style={styles.gradientBg}
    >
      <View
        pointerEvents="none"
        style={[styles.windowPaneTop, { backgroundColor: theme.color.paperDeep }]}
      />
      <View
        pointerEvents="none"
        style={[styles.windowPaneLower, { backgroundColor: theme.color.accentSoft }]}
      />

      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <KeyboardAvoidingView
          style={styles.flexOne}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradientBg: { flex: 1 },
  flexOne: { flex: 1 },
  safeArea: { flex: 1 },
  windowPaneTop: {
    position: 'absolute',
    top: -40,
    right: -30,
    width: 240,
    height: 240,
    borderRadius: 36,
    transform: [{ rotate: '-14deg' }],
    opacity: 0.65,
  },
  windowPaneLower: {
    position: 'absolute',
    bottom: 90,
    left: -50,
    width: 220,
    height: 220,
    borderRadius: 36,
    transform: [{ rotate: '12deg' }],
    opacity: 0.45,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 110,
  },
});
