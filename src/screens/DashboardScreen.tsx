import React, { useMemo } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ExcuseEntry, RawExcuseInput, StudentProfile } from '../types/excuse';
import { AppThemeTokens, DISPLAY_SERIF_FONT } from '../theme/tokens';
import { getPlatformGlassCapabilities } from '../utils/platformGlass';
import { sortExcusesByLogic } from '../utils';
import { StatsSummaryCard } from '../components/StatsSummaryCard';
import { ExcuseForm } from '../components/ExcuseForm';
import { ExcuseListItem } from '../components/ExcuseListItem';

export interface DashboardScreenProps {
  student: StudentProfile;
  entries: ExcuseEntry[];
  onSubmitExcuse: (raw: Omit<RawExcuseInput, 'logic_score_input'>) => void;
  onDeleteEntry: (ticketCode: string) => void;
  onOpenActivity: () => void;
  formError: string | null;
  onClearError: () => void;
  theme: AppThemeTokens;
  liquidGlassEnabled: boolean;
}

const MONO_FONT = Platform.OS === 'ios' ? undefined : 'monospace';

/**
 * Halaman Dashboard utama:
 * Menampilkan identitas mahasiswa, statistik ringkas, form lapor keterlambatan
 * dengan penilaian akurasi otomatis dari AI, serta pratinjau peringkat teratas.
 */
export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  student,
  entries,
  onSubmitExcuse,
  onDeleteEntry,
  onOpenActivity,
  formError,
  onClearError,
  theme,
  liquidGlassEnabled,
}) => {
  const caps = useMemo(() => getPlatformGlassCapabilities(), []);
  const topPreview = useMemo(
    () => sortExcusesByLogic(entries, 'desc').slice(0, 2),
    [entries]
  );

  return (
    <View>
      {/* Header Mahasiswa & Badge OS Adaptif */}
      <View style={[styles.header, { borderBottomColor: theme.color.rule }]}>
        <View style={styles.headerLeft}>
          <Text style={[styles.greeting, { color: theme.color.ink }]}>
            Halo, {student.name}
          </Text>
          <Text style={[styles.nimLine, { color: theme.color.muted }]}>
            NIM {student.nim} · {student.program}
          </Text>
        </View>

        <View style={[styles.osBadge, { backgroundColor: theme.color.accentSoft }]}>
          <Ionicons
            name={caps.useLiquidGlass ? 'layers-outline' : 'phone-portrait-outline'}
            size={12}
            color={theme.color.accent}
          />
          <Text style={[styles.osBadgeText, { color: theme.color.accent }]}>
            {caps.useLiquidGlass ? 'Liquid Glass' : 'Android UI'}
          </Text>
        </View>
      </View>

      {/* Statistik Ringkas */}
      <StatsSummaryCard
        entries={entries}
        theme={theme}
        disableBlur={!liquidGlassEnabled}
      />

      {/* Form Input Keterlambatan (AI Read-Only) */}
      <ExcuseForm
        onSubmitEntry={onSubmitExcuse}
        errorMessage={formError}
        onClearError={onClearError}
        theme={theme}
        disableBlur={!liquidGlassEnabled}
      />

      {/* Pratinjau Peringkat Teratas */}
      <View style={styles.previewHeader}>
        <Text style={[styles.previewTitle, { color: theme.color.ink }]}>
          Peringkat teratas (AI + Bubble Sort)
        </Text>
        <TouchableOpacity onPress={onOpenActivity} activeOpacity={0.7}>
          <Text style={[styles.seeAllText, { color: theme.color.accent }]}>
            Lihat semua ({entries.length})
          </Text>
        </TouchableOpacity>
      </View>

      {topPreview.map((item, idx) => (
        <ExcuseListItem
          key={item.ticket_code}
          entry={item}
          rank={idx + 1}
          onDelete={onDeleteEntry}
          theme={theme}
          disableBlur={!liquidGlassEnabled}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
    marginBottom: 14,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flex: 1,
    paddingRight: 8,
  },
  greeting: {
    fontFamily: DISPLAY_SERIF_FONT,
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  nimLine: {
    fontFamily: MONO_FONT,
    fontSize: 12,
    marginTop: 2,
  },
  osBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  osBadgeText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    marginBottom: 10,
  },
  previewTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
