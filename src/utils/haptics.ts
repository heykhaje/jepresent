import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/**
 * Helper haptic feedback ala iOS native (aman di semua platform).
 */
export function triggerSelectionHaptic(): void {
  if (Platform.OS === 'ios' || Platform.OS === 'android') {
    Haptics.selectionAsync().catch(() => undefined);
  }
}

export function triggerImpactHaptic(
  style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light
): void {
  if (Platform.OS === 'ios' || Platform.OS === 'android') {
    Haptics.impactAsync(style).catch(() => undefined);
  }
}

export function triggerSuccessHaptic(): void {
  if (Platform.OS === 'ios' || Platform.OS === 'android') {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
  }
}

export function triggerErrorHaptic(): void {
  if (Platform.OS === 'ios' || Platform.OS === 'android') {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => undefined);
  }
}
