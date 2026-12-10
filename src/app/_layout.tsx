import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NativeTabs } from 'expo-router/native-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppStateProvider, useAppState } from '../context/AppStateContext';
import { LoginScreen } from '../screens/LoginScreen';

function RootNavigator() {
  const { student, login, entries, theme, liquidGlassEnabled } = useAppState();

  return (
    <>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      {!student ? (
        <LoginScreen
          onLoginSuccess={login}
          theme={theme}
          liquidGlassEnabled={liquidGlassEnabled}
        />
      ) : (
        <NativeTabs
          tintColor={theme.color.accent}
          minimizeBehavior="onScrollDown"
        >
          <NativeTabs.Trigger name="index">
            <NativeTabs.Trigger.Label>Dashboard</NativeTabs.Trigger.Label>
            <NativeTabs.Trigger.Icon
              sf={{ default: 'square.grid.2x2', selected: 'square.grid.2x2.fill' }}
              md="dashboard"
            />
          </NativeTabs.Trigger>

          <NativeTabs.Trigger name="activity">
            <NativeTabs.Trigger.Label>Aktivitas</NativeTabs.Trigger.Label>
            <NativeTabs.Trigger.Icon
              sf={{
                default: 'list.bullet.rectangle',
                selected: 'list.bullet.rectangle.fill',
              }}
              md="list"
            />
            {entries.length > 0 ? (
              <NativeTabs.Trigger.Badge>{String(entries.length)}</NativeTabs.Trigger.Badge>
            ) : null}
          </NativeTabs.Trigger>

          <NativeTabs.Trigger name="settings">
            <NativeTabs.Trigger.Label>Pengaturan</NativeTabs.Trigger.Label>
            <NativeTabs.Trigger.Icon
              sf={{ default: 'gearshape', selected: 'gearshape.fill' }}
              md="settings"
            />
          </NativeTabs.Trigger>
        </NativeTabs>
      )}
    </>
  );
}

/**
 * Root layout Expo Router menggunakan NativeTabs (`UITabBarController` asli iOS 26/27).
 */
export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppStateProvider>
        <RootNavigator />
      </AppStateProvider>
    </SafeAreaProvider>
  );
}
