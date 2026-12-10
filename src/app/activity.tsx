import React from 'react';
import { useAppState } from '../context/AppStateContext';
import { ScreenShell } from '../components/ScreenShell';
import { ActivityScreen } from '../screens/ActivityScreen';

export default function ActivityRoute() {
  const {
    entries,
    sortOrder,
    toggleSort,
    deleteEntry,
    loadSamples,
    clearAll,
    theme,
    liquidGlassEnabled,
  } = useAppState();

  return (
    <ScreenShell>
      <ActivityScreen
        entries={entries}
        sortOrder={sortOrder}
        onToggleSort={toggleSort}
        onDeleteEntry={deleteEntry}
        onLoadSamples={loadSamples}
        onClearAll={clearAll}
        theme={theme}
        liquidGlassEnabled={liquidGlassEnabled}
      />
    </ScreenShell>
  );
}
