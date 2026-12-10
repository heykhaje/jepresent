import React from 'react';
import { router } from 'expo-router';
import { useAppState } from '../context/AppStateContext';
import { ScreenShell } from '../components/ScreenShell';
import { DashboardScreen } from '../screens/DashboardScreen';

export default function DashboardRoute() {
  const {
    student,
    entries,
    addExcuse,
    deleteEntry,
    formError,
    clearFormError,
    theme,
    liquidGlassEnabled,
  } = useAppState();

  if (!student) return null;

  return (
    <ScreenShell>
      <DashboardScreen
        student={student}
        entries={entries}
        onSubmitExcuse={addExcuse}
        onDeleteEntry={deleteEntry}
        onOpenActivity={() => router.navigate('/activity')}
        formError={formError}
        onClearError={clearFormError}
        theme={theme}
        liquidGlassEnabled={liquidGlassEnabled}
      />
    </ScreenShell>
  );
}
