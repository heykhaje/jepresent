import { Platform } from 'react-native';
import { isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';

/**
 * Konfigurasi deteksi platform untuk lapisan UI adaptif jePresent:
 * - iOS 26/27+: Menggunakan native `expo-glass-effect` (`UIGlassEffect` bawaan Apple).
 * - iOS < 26: Fallback ke `expo-blur` (`BlurView`).
 * - Android: Material Adaptive (permukaan elevated bersih, ringan GPU, kontras tajam).
 */

export interface PlatformGlassCapabilities {
  platform: typeof Platform.OS;
  osVersion: string | number;
  useLiquidGlass: boolean;
  hasNativeLiquidGlassAPI: boolean;
  osLabel: string;
  blurTintLight: 'systemChromeMaterialLight' | 'light';
  blurTintDark: 'systemChromeMaterialDark' | 'dark';
}

/**
 * Mendeteksi fitur UI bawaan perangkat berdasarkan OS, versi OS, dan ketersediaan API `UIGlassEffect`.
 */
export function getPlatformGlassCapabilities(): PlatformGlassCapabilities {
  const os = Platform.OS;
  const version = Platform.Version;

  let nativeGlassReady = false;
  try {
    nativeGlassReady = isLiquidGlassAvailable() && isGlassEffectAPIAvailable();
  } catch {
    nativeGlassReady = false;
  }

  if (os === 'ios' || os === 'macos') {
    const numericVersion =
      typeof version === 'string' ? Number.parseFloat(version) : Number(version);
    const isModernAppleOS = Number.isNaN(numericVersion) ? true : numericVersion >= 15;
    const osName = os === 'ios' ? `iOS ${version}` : `macOS ${version}`;

    return {
      platform: os,
      osVersion: version,
      useLiquidGlass: isModernAppleOS || nativeGlassReady,
      hasNativeLiquidGlassAPI: nativeGlassReady,
      osLabel: nativeGlassReady
        ? `${osName} · Native Liquid Glass`
        : isModernAppleOS
          ? `${osName} · Liquid Glass`
          : osName,
      blurTintLight: os === 'ios' ? 'systemChromeMaterialLight' : 'light',
      blurTintDark: os === 'ios' ? 'systemChromeMaterialDark' : 'dark',
    };
  }

  if (os === 'android') {
    return {
      platform: os,
      osVersion: version,
      useLiquidGlass: false,
      hasNativeLiquidGlassAPI: false,
      osLabel: `Android API ${version} · Material Adaptive`,
      blurTintLight: 'light',
      blurTintDark: 'dark',
    };
  }

  return {
    platform: os,
    osVersion: version,
    useLiquidGlass: false,
    hasNativeLiquidGlassAPI: false,
    osLabel: 'Web Adaptive',
    blurTintLight: 'light',
    blurTintDark: 'dark',
  };
}
