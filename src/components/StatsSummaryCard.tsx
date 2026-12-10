import React, { useMemo, useState } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ExcuseEntry } from '../types/excuse';
import { formatExcuseReport } from '../utils';
import { AppThemeTokens, LIGHT_TOKENS } from '../theme/tokens';
import { AdaptiveGlassCard } from './AdaptiveGlassCard';

export interface StatsSummaryCardProps {
  entries: ExcuseEntry[];
  theme?: AppThemeTokens;
  disableBlur?: boolean;
}

const MONO_FONT = Platform.OS === 'ios' ? undefined : 'monospace';

/**
 * Ringkasan statistik keterlambatan & akurasi AI dengan garis pemisah tipis.
 */
export const StatsSummaryCard: React.FC<StatsSummaryCardProps> = ({
  entries,
  theme = LIGHT_TOKENS,
  disableBlur = false,
}) => {
  const [showFormattedReport, setShowFormattedReport] = useState(false);
  const summary = useMemo(() => formatExcuseReport(entries), [entries]);

  return (
    <AdaptiveGlassCard
      style={styles.card}
      tintVariant="mint"
      theme={theme}
      disableBlur={disableBlur}
    >
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: theme.color.ink }]}>
          Ringkasan keterlambatan
        </Text>

        <TouchableOpacity
          onPress={() => setShowFormattedReport((prev) => !prev)}
          style={[
            styles.reportToggle,
            {
              backgroundColor: theme.color.accentSoft,
              borderColor: theme.color.ruleStrong,
            },
          ]}
          activeOpacity={0.75}
        >
          <Ionicons
            name={showFormattedReport ? 'document-text' : 'document-text-outline'}
            size={14}
            color={theme.color.accent}
          />
          <Text style={[styles.reportToggleText, { color: theme.color.accent }]}>
            {showFormattedReport ? 'Tutup laporan' : 'Format laporan'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.metricsStrip, { borderColor: theme.color.rule }]}>
        <View style={[styles.metricCell, styles.cellDivider, { borderRightColor: theme.color.rule }]}>
          <Text style={[styles.metricValue, { color: theme.color.ink }]}>
            {summary.totalEntries}
          </Text>
          <Text style={[styles.metricLabel, { color: theme.color.muted }]}>Catatan</Text>
        </View>

        <View style={[styles.metricCell, styles.cellDivider, { borderRightColor: theme.color.rule }]}>
          <Text style={[styles.metricValue, { color: theme.color.accent }]}>
            {summary.averageDelayMinutes}m
          </Text>
          <Text style={[styles.metricLabel, { color: theme.color.muted }]}>Rata-rata</Text>
        </View>

        <View style={[styles.metricCell, styles.cellDivider, { borderRightColor: theme.color.rule }]}>
          <Text style={[styles.metricValue, { color: theme.color.ink }]}>
            {summary.highestLogicScore !== null ? `${summary.highestLogicScore}%` : '-'}
          </Text>
          <Text style={[styles.metricLabel, { color: theme.color.muted }]}>AI Tertinggi</Text>
        </View>

        <View style={styles.metricCell}>
          <Text style={[styles.metricValue, { color: theme.color.ink }]}>
            {summary.lowestLogicScore !== null ? `${summary.lowestLogicScore}%` : '-'}
          </Text>
          <Text style={[styles.metricLabel, { color: theme.color.muted }]}>AI Terendah</Text>
        </View>
      </View>

      {showFormattedReport ? (
        <View style={[styles.reportBox, { borderTopColor: theme.color.ruleStrong }]}>
          <Text selectable style={[styles.reportText, { color: theme.color.inkSecondary }]}>
            {summary.reportText}
          </Text>
        </View>
      ) : null}
    </AdaptiveGlassCard>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  reportToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  reportToggleText: {
    fontSize: 12,
    fontWeight: '600',
  },
  metricsStrip: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 12,
  },
  metricCell: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  cellDivider: {
    borderRightWidth: 1,
  },
  metricValue: {
    fontFamily: MONO_FONT,
    fontVariant: ['tabular-nums'],
    fontSize: 17,
    fontWeight: '700',
  },
  metricLabel: {
    marginTop: 3,
    fontSize: 11,
    fontWeight: '600',
  },
  reportBox: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderStyle: 'dashed',
  },
  reportText: {
    fontFamily: MONO_FONT,
    fontSize: 11.5,
    lineHeight: 17,
  },
});
