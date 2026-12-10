import React, { createContext, useContext, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import {
  ExcuseEntry,
  RawExcuseInput,
  SortOrder,
  StudentProfile,
  ThemePreference,
} from '../types/excuse';
import { AppThemeTokens, getThemeTokens } from '../theme/tokens';
import {
  analyzeExcuseWithDeepSeek,
  isValidDurationFormat,
  isValidTicketFormat,
  parseExcuseEntry,
} from '../utils';
import {
  triggerErrorHaptic,
  triggerSelectionHaptic,
  triggerSuccessHaptic,
} from '../utils/haptics';
import { getPlatformGlassCapabilities } from '../utils/platformGlass';
import { buildSampleExcuses } from '../data/sampleExcuses';
import {
  deleteExcuseFromSupabase,
  saveExcuseToSupabase,
} from '../services/studentDatabase';

interface AppStateContextValue {
  student: StudentProfile | null;
  login: (profile: StudentProfile) => void;
  logout: () => void;
  entries: ExcuseEntry[];
  sortOrder: SortOrder;
  formError: string | null;
  clearFormError: () => void;
  addExcuse: (rawInput: Omit<RawExcuseInput, 'logic_score_input'>) => Promise<void>;
  deleteEntry: (ticketCode: string) => void;
  toggleSort: () => void;
  loadSamples: () => void;
  clearAll: () => void;
  themePreference: ThemePreference;
  setThemePreference: (pref: ThemePreference) => void;
  liquidGlassEnabled: boolean;
  setLiquidGlassEnabled: (enabled: boolean) => void;
  theme: AppThemeTokens;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const systemScheme = useColorScheme();
  const caps = useMemo(() => getPlatformGlassCapabilities(), []);

  const [themePreference, setThemePreferenceState] = useState<ThemePreference>('system');
  const [liquidGlassEnabled, setLiquidGlassEnabledState] = useState(
    () => caps.useLiquidGlass
  );
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [entries, setEntries] = useState<ExcuseEntry[]>(() => buildSampleExcuses());
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [formError, setFormError] = useState<string | null>(null);

  const isDark =
    themePreference === 'dark' ||
    (themePreference === 'system' && systemScheme === 'dark');
  const theme = useMemo(() => getThemeTokens(isDark), [isDark]);

  const login = (profile: StudentProfile) => {
    triggerSuccessHaptic();
    setStudent(profile);
  };

  const logout = () => {
    triggerSelectionHaptic();
    setStudent(null);
    setFormError(null);
  };

  const addExcuse = async (rawInput: Omit<RawExcuseInput, 'logic_score_input'>) => {
    try {
      if (!isValidTicketFormat(rawInput.ticket_code)) {
        throw new Error(
          `Format kode tiket tidak valid ("${rawInput.ticket_code.trim() || '-'}"). Wajib mengikuti pola ALSN-XXX-00 (contoh: ALSN-KLS-01).`
        );
      }
      if (!isValidDurationFormat(rawInput.duration_input)) {
        throw new Error(
          `Format durasi tidak valid ("${rawInput.duration_input.trim() || '-'}"). Gunakan 1–3 digit angka diikuti huruf kecil "m" (contoh: 25m).`
        );
      }

      const minutes = Number.parseInt(rawInput.duration_input.trim().slice(0, -1), 10);
      const aiResult = await analyzeExcuseWithDeepSeek(rawInput.excuse_text, minutes);

      const parsedEntry = parseExcuseEntry({
        ...rawInput,
        logic_score_input: aiResult.score,
      });

      const isDuplicateTicket = entries.some(
        (item) => item.ticket_code === parsedEntry.ticket_code
      );
      if (isDuplicateTicket) {
        throw new Error(
          `Kode tiket "${parsedEntry.ticket_code}" sudah terdaftar. Gunakan nomor tiket lain.`
        );
      }

      const now = new Date();
      const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;

      const enrichedEntry: ExcuseEntry = {
        ...parsedEntry,
        ai_reasoning: aiResult.reasoning,
        created_at: timeLabel,
      };

      triggerSuccessHaptic();
      setEntries((prev) => [enrichedEntry, ...prev]);
      setFormError(null);
      if (student?.nim) {
        void saveExcuseToSupabase(student.nim, enrichedEntry);
      }
    } catch (error) {
      triggerErrorHaptic();
      setFormError(
        error instanceof Error ? error.message : 'Gagal memvalidasi catatan alasan.'
      );
    }
  };

  const deleteEntry = (ticketCode: string) => {
    setEntries((prev) => prev.filter((item) => item.ticket_code !== ticketCode));
    if (student?.nim) {
      void deleteExcuseFromSupabase(student.nim, ticketCode);
    }
  };

  const toggleSort = () => {
    triggerSelectionHaptic();
    setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'));
  };

  const loadSamples = () => {
    triggerSelectionHaptic();
    setFormError(null);
    setEntries(buildSampleExcuses());
  };

  const clearAll = () => {
    triggerSelectionHaptic();
    setFormError(null);
    setEntries([]);
  };

  const setThemePreference = (pref: ThemePreference) => {
    triggerSelectionHaptic();
    setThemePreferenceState(pref);
  };

  const setLiquidGlassEnabled = (enabled: boolean) => {
    triggerSelectionHaptic();
    setLiquidGlassEnabledState(enabled);
  };

  return (
    <AppStateContext.Provider
      value={{
        student,
        login,
        logout,
        entries,
        sortOrder,
        formError,
        clearFormError: () => setFormError(null),
        addExcuse,
        deleteEntry,
        toggleSort,
        loadSamples,
        clearAll,
        themePreference,
        setThemePreference,
        liquidGlassEnabled,
        setLiquidGlassEnabled,
        theme,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
};

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used inside AppStateProvider');
  }
  return ctx;
}
