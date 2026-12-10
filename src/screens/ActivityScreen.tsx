import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ExcuseEntry, SortOrder } from '../types/excuse';
import { sortExcusesByLogic } from '../utils';
import { AppThemeTokens, DISPLAY_SERIF_FONT } from '../theme/tokens';
import { AdaptiveGlassCard } from '../components/AdaptiveGlassCard';
import { AdaptiveButton } from '../components/AdaptiveButton';
import { ExcuseListItem } from '../components/ExcuseListItem';

export interface ActivityScreenProps {
  entries: ExcuseEntry[];
  sortOrder: SortOrder;
  onToggleSort: () => void;
  onDeleteEntry: (ticketCode: string) => void;
  onLoadSamples: () => void;
  onClearAll: () => void;
  theme: AppThemeTokens;
  liquidGlassEnabled: boolean;
}

type CategoryFilter = 'ALL' | 'KLS' | 'RPT' | 'JNJ';

const FILTER_OPTIONS: { key: CategoryFilter; label: string }[] = [
  { key: 'ALL', label: 'Semua' },
  { key: 'KLS', label: 'Kuliah (KLS)' },
  { key: 'RPT', label: 'Rapat (RPT)' },
  { key: 'JNJ', label: 'Janji (JNJ)' },
];

/**
 * Halaman Aktivitas:
 * Menampilkan seluruh riwayat keterlambatan mahasiswa yang diurutkan dengan Bubble Sort,
 * dilengkapi filter kategori tiket dan aksi muat contoh / reset.
 */
export const ActivityScreen: React.FC<ActivityScreenProps> = ({
  entries,
  sortOrder,
  onToggleSort,
  onDeleteEntry,
  onLoadSamples,
  onClearAll,
  theme,
  liquidGlassEnabled,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('ALL');

  const filteredAndSorted = useMemo(() => {
    const filtered =
      categoryFilter === 'ALL'
        ? entries
        : entries.filter((item) => item.ticket_code.includes(`-${categoryFilter}-`));
    return sortExcusesByLogic(filtered, sortOrder);
  }, [entries, categoryFilter, sortOrder]);

  return (
    <View>
      <View style={[styles.header, { borderBottomColor: theme.color.rule }]}>
        <Text style={[styles.title, { color: theme.color.ink }]}>Aktivitas & Peringkat</Text>
        <Text style={[styles.subtitle, { color: theme.color.muted }]}>
          Diurutkan dengan Bubble Sort ({sortOrder === 'desc' ? 'Logis ke klise' : 'Klise ke logis'})
        </Text>
      </View>

      {/* Filter Kategori */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {FILTER_OPTIONS.map((opt) => {
          const isSelected = categoryFilter === opt.key;
          return (
            <TouchableOpacity
              key={opt.key}
              onPress={() => setCategoryFilter(opt.key)}
              activeOpacity={0.75}
              style={[
                styles.filterChip,
                {
                  backgroundColor: isSelected
                    ? theme.color.accentSoft
                    : theme.color.androidSurface,
                  borderColor: isSelected ? theme.color.accent : theme.color.rule,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  { color: isSelected ? theme.color.accent : theme.color.inkSecondary },
                ]}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Toolbar Sort & Reset */}
      <View style={styles.toolbar}>
        <AdaptiveButton
          label={sortOrder === 'desc' ? 'Urutan: Tertinggi' : 'Urutan: Terendah'}
          iconName={sortOrder === 'desc' ? 'arrow-down-outline' : 'arrow-up-outline'}
          onPress={onToggleSort}
          variant="secondary"
          theme={theme}
          style={styles.flexBtn}
        />
        <AdaptiveButton
          label="Contoh"
          iconName="refresh-outline"
          onPress={onLoadSamples}
          variant="ghost"
          theme={theme}
        />
        {entries.length > 0 ? (
          <AdaptiveButton
            label="Reset"
            iconName="trash-bin-outline"
            onPress={onClearAll}
            variant="danger"
            theme={theme}
          />
        ) : null}
      </View>

      {filteredAndSorted.length === 0 ? (
        <AdaptiveGlassCard
          style={styles.emptyCard}
          theme={theme}
          disableBlur={!liquidGlassEnabled}
        >
          <Ionicons
            name="clipboard-outline"
            size={32}
            color={theme.color.muted}
            style={styles.emptyIcon}
          />
          <Text style={[styles.emptyTitle, { color: theme.color.ink }]}>
            Belum ada aktivitas tercatat
          </Text>
          <Text style={[styles.emptySubtitle, { color: theme.color.muted }]}>
            Kirim laporan keterlambatan di Dashboard atau tekan "Contoh" untuk memuat data uji.
          </Text>
        </AdaptiveGlassCard>
      ) : (
        filteredAndSorted.map((item, idx) => (
          <ExcuseListItem
            key={item.ticket_code}
            entry={item}
            rank={idx + 1}
            onDelete={onDeleteEntry}
            theme={theme}
            disableBlur={!liquidGlassEnabled}
          />
        ))
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingBottom: 12,
    marginBottom: 12,
    borderBottomWidth: 1,
  },
  title: {
    fontFamily: DISPLAY_SERIF_FONT,
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 12.5,
    marginTop: 2,
  },
  filterRow: {
    gap: 8,
    paddingBottom: 12,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  flexBtn: {
    flex: 1,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 18,
  },
  emptyIcon: {
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
});
