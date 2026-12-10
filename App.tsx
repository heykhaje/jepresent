import React, { useMemo, useRef, useState } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  useWindowDimensions,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { BlurView } from 'expo-blur';
import { GlassView } from 'expo-glass-effect';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  AppTab,
  ExcuseEntry,
  RawExcuseInput,
  SortOrder,
  StudentProfile,
  ThemePreference,
} from './src/types/excuse';
import { getThemeTokens } from './src/theme/tokens';
import {
  analyzeExcuseWithAI,
  isValidDurationFormat,
  isValidTicketFormat,
  parseExcuseEntry,
} from './src/utils';
import {
  triggerErrorHaptic,
  triggerSelectionHaptic,
  triggerSuccessHaptic,
} from './src/utils/haptics';
import { getPlatformGlassCapabilities } from './src/utils/platformGlass';
import { buildSampleExcuses } from './src/data/sampleExcuses';
import { LoginScreen } from './src/screens/LoginScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { ActivityScreen } from './src/screens/ActivityScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { AdaptiveBottomNav } from './src/components/AdaptiveBottomNav';

const TAB_ORDER: AppTab[] = ['dashboard', 'activity', 'settings'];

/**
 * Entry point utama jePresent v2.0 (iOS 27 Liquid Glass Swipeable UX):
 * - Gerbang Login Identitas Mahasiswa (Input NIM / Scan KTM)
 * - Halaman geser horizontal mulus ala WhatsApp / Telegram / Instagram / Apple Music
 * - Navigasi kapsul Liquid Glass melayang yang mengikuti geseran jari secara real-time
 * - Penilaian AI Otomatis (Read-Only) + 4 Konsep Utama UTS
 */
export default function App() {
  const systemScheme = useColorScheme();
  const { width: windowWidth } = useWindowDimensions();

  const caps = useMemo(() => getPlatformGlassCapabilities(), []);
  const [themePreference, setThemePreference] = useState<ThemePreference>('system');
  const [liquidGlassEnabled, setLiquidGlassEnabled] = useState(() => caps.useLiquidGlass);

  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [entries, setEntries] = useState<ExcuseEntry[]>(() => buildSampleExcuses());
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [formError, setFormError] = useState<string | null>(null);

  const pagerRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const useGlass = liquidGlassEnabled;

  const isDark =
    themePreference === 'dark' ||
    (themePreference === 'system' && systemScheme === 'dark');
  const theme = useMemo(() => getThemeTokens(isDark), [isDark]);

  const navigateToTab = (tab: AppTab) => {
    const index = TAB_ORDER.indexOf(tab);
    if (index >= 0) {
      triggerSelectionHaptic();
      setActiveTab(tab);
      pagerRef.current?.scrollTo({ x: index * windowWidth, animated: true });
    }
  };

  const handleMomentumScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / Math.max(windowWidth, 1));
    const nextTab = TAB_ORDER[index];
    if (nextTab && nextTab !== activeTab) {
      triggerSelectionHaptic();
      setActiveTab(nextTab);
    }
  };

  const handleAddExcuse = (rawInput: Omit<RawExcuseInput, 'logic_score_input'>) => {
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
      const aiResult = analyzeExcuseWithAI(rawInput.excuse_text, minutes);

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
    } catch (error) {
      triggerErrorHaptic();
      setFormError(
        error instanceof Error ? error.message : 'Gagal memvalidasi catatan alasan.'
      );
    }
  };

  const handleDeleteEntry = (ticketCode: string) => {
    setEntries((prev) => prev.filter((item) => item.ticket_code !== ticketCode));
  };

  const handleToggleSort = () => {
    triggerSelectionHaptic();
    setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'));
  };

  const handleLoadSamples = () => {
    triggerSelectionHaptic();
    setFormError(null);
    setEntries(buildSampleExcuses());
  };

  const handleClearAll = () => {
    triggerSelectionHaptic();
    setFormError(null);
    setEntries([]);
  };

  const handleLogout = () => {
    triggerSelectionHaptic();
    setStudent(null);
    setActiveTab('dashboard');
    setFormError(null);
    scrollX.setValue(0);
  };

  const renderFloatingTopBar = () => {
    const content = (
      <View style={styles.topBarContent}>
        <View style={styles.topBarBrand}>
          <Text style={[styles.topBarTitle, { color: theme.color.ink }]}>jePresent</Text>
          <Text style={[styles.topBarHint, { color: theme.color.muted }]}>
            Geser antar halaman
          </Text>
        </View>
        <View style={[styles.topBarBadge, { backgroundColor: theme.color.accentSoft }]}>
          <Ionicons
            name={useGlass ? 'sparkles' : 'phone-portrait-outline'}
            size={12}
            color={theme.color.accent}
          />
          <Text style={[styles.topBarBadgeText, { color: theme.color.accent }]}>
            {useGlass ? 'Liquid Glass' : 'Android UI'}
          </Text>
        </View>
      </View>
    );

    if (useGlass && caps.hasNativeLiquidGlassAPI) {
      return (
        <GlassView
          glassEffectStyle="regular"
          isInteractive
          colorScheme={theme.isDark ? 'dark' : 'light'}
          style={styles.topBarNativeGlass}
        >
          {content}
        </GlassView>
      );
    }

    if (useGlass) {
      return (
        <View
          style={[
            styles.topBarGlassWrapper,
            {
              backgroundColor: theme.color.glassSurface,
              borderColor: theme.color.glassBorder,
            },
          ]}
        >
          <BlurView
            intensity={64}
            tint={theme.isDark ? caps.blurTintDark : caps.blurTintLight}
            style={styles.topBarBlur}
          >
            <View
              pointerEvents="none"
              style={[styles.topBarGlint, { backgroundColor: theme.color.glint }]}
            />
            {content}
          </BlurView>
        </View>
      );
    }

    return (
      <View
        style={[
          styles.topBarAndroid,
          {
            backgroundColor: theme.color.androidNavBg,
            borderBottomColor: theme.color.rule,
          },
        ]}
      >
        {content}
      </View>
    );
  };

  return (
    <SafeAreaProvider>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      {!student ? (
        <LoginScreen
          onLoginSuccess={(profile) => {
            triggerSuccessHaptic();
            setStudent(profile);
            setActiveTab('dashboard');
            scrollX.setValue(0);
          }}
          theme={theme}
          liquidGlassEnabled={liquidGlassEnabled}
        />
      ) : (
        <LinearGradient
          colors={[theme.color.paper, theme.color.paperMint, theme.color.paper]}
          style={styles.gradientBg}
        >
          {/* Latar ambient untuk refraksi Liquid Glass iOS */}
          <View
            pointerEvents="none"
            style={[styles.windowPaneTop, { backgroundColor: theme.color.paperDeep }]}
          />
          <View
            pointerEvents="none"
            style={[styles.windowPaneLower, { backgroundColor: theme.color.accentSoft }]}
          />

          <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
            {renderFloatingTopBar()}

            <KeyboardAvoidingView
              style={styles.flexOne}
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
              {/* Konten halaman diam saat kapsul navbar digeser; berpindah saat kapsul berhenti */}
              <ScrollView
                contentContainerStyle={[
                  styles.pageScrollContent,
                  { paddingBottom: Platform.OS === 'ios' ? 112 : 88 },
                ]}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                {activeTab === 'dashboard' ? (
                  <DashboardScreen
                    student={student}
                    entries={entries}
                    onSubmitExcuse={handleAddExcuse}
                    onDeleteEntry={handleDeleteEntry}
                    onOpenActivity={() => navigateToTab('activity')}
                    formError={formError}
                    onClearError={() => setFormError(null)}
                    theme={theme}
                    liquidGlassEnabled={liquidGlassEnabled}
                  />
                ) : null}

                {activeTab === 'activity' ? (
                  <ActivityScreen
                    entries={entries}
                    sortOrder={sortOrder}
                    onToggleSort={handleToggleSort}
                    onDeleteEntry={handleDeleteEntry}
                    onLoadSamples={handleLoadSamples}
                    onClearAll={handleClearAll}
                    theme={theme}
                    liquidGlassEnabled={liquidGlassEnabled}
                  />
                ) : null}

                {activeTab === 'settings' ? (
                  <SettingsScreen
                    student={student}
                    themePreference={themePreference}
                    onChangeTheme={(pref) => {
                      triggerSelectionHaptic();
                      setThemePreference(pref);
                    }}
                    liquidGlassEnabled={liquidGlassEnabled}
                    onToggleLiquidGlass={(val) => {
                      triggerSelectionHaptic();
                      setLiquidGlassEnabled(val);
                    }}
                    onLogout={handleLogout}
                    theme={theme}
                  />
                ) : null}
              </ScrollView>
            </KeyboardAvoidingView>
          </SafeAreaView>

          <AdaptiveBottomNav
            activeTab={activeTab}
            onSelectTab={navigateToTab}
            theme={theme}
            liquidGlassEnabled={liquidGlassEnabled}
          />
        </LinearGradient>
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  gradientBg: {
    flex: 1,
  },
  flexOne: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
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
  topBarNativeGlass: {
    marginHorizontal: 16,
    marginTop: 6,
    marginBottom: 8,
    borderRadius: 22,
    paddingHorizontal: 14,
    paddingVertical: 9,
    overflow: 'hidden',
  },
  topBarGlassWrapper: {
    marginHorizontal: 16,
    marginTop: 6,
    marginBottom: 8,
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  topBarBlur: {
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  topBarGlint: {
    position: 'absolute',
    top: 0,
    left: 16,
    right: 16,
    height: 1.5,
    zIndex: 2,
  },
  topBarAndroid: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    marginBottom: 6,
  },
  topBarContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topBarBrand: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  topBarTitle: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  topBarHint: {
    fontSize: 11.5,
    fontWeight: '500',
  },
  topBarBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  topBarBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  pageScrollContent: {
    paddingHorizontal: 16,
    paddingTop: 6,
  },
});
