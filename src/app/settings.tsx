import React from 'react';
import { useAppState } from '../context/AppStateContext';
import { ScreenShell } from '../components/ScreenShell';
import { SettingsScreen } from '../screens/SettingsScreen';

export default function SettingsRoute() {
  const {
    student,
    themePreference,
    setThemePreference,
    liquidGlassEnabled,
    setLiquidGlassEnabled,
    logout,
    theme,
  } = useAppState();

  if (!student) return null;

  return (
    <ScreenShell>
      <SettingsScreen
        student={student}
        themePreference={themePreference}
        onChangeTheme={setThemePreference}
        liquidGlassEnabled={liquidGlassEnabled}
        onToggleLiquidGlass={setLiquidGlassEnabled}
        onLogout={logout}
        theme={theme}
      />
    </ScreenShell>
  );
}
