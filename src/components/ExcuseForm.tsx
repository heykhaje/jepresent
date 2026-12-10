import React, { useMemo, useState } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RawExcuseInput } from '../types/excuse';
import { UTS_DEMO_CASES } from '../data/sampleExcuses';
import {
  analyzeExcuseWithAI,
  isValidDurationFormat,
  isValidTicketFormat,
} from '../utils';
import { AppThemeTokens, LIGHT_TOKENS } from '../theme/tokens';
import { AdaptiveGlassCard } from './AdaptiveGlassCard';
import { AdaptiveButton } from './AdaptiveButton';

export interface ExcuseFormProps {
  onSubmitEntry: (rawInput: Omit<RawExcuseInput, 'logic_score_input'>) => void;
  errorMessage: string | null;
  onClearError: () => void;
  theme?: AppThemeTokens;
  disableBlur?: boolean;
}

const MONO_FONT = Platform.OS === 'ios' ? undefined : 'monospace';

/**
 * Form input keterlambatan mahasiswa:
 * User hanya mengisi Kode Tiket, Durasi, dan Alasan keterlambatan.
 * Tingkat keakuratan (%) dihitung otomatis dan terkunci oleh AI (read-only).
 */
export const ExcuseForm: React.FC<ExcuseFormProps> = ({
  onSubmitEntry,
  errorMessage,
  onClearError,
  theme = LIGHT_TOKENS,
  disableBlur = false,
}) => {
  const [ticketCode, setTicketCode] = useState('ALSN-KLS-12');
  const [durationInput, setDurationInput] = useState('20m');
  const [excuseText, setExcuseText] = useState('');

  const ticketValidLive = ticketCode.trim().length > 0 && isValidTicketFormat(ticketCode);
  const durationValidLive = durationInput.trim().length > 0 && isValidDurationFormat(durationInput);

  // Pratinjau analisis AI secara real-time (read-only, tidak bisa diubah user)
  const liveAIPreview = useMemo(() => {
    const trimmed = excuseText.trim();
    if (trimmed.length === 0) {
      return null;
    }
    const parsedMin = Number.parseInt(durationInput.trim().replace('m', ''), 10);
    const safeMin = Number.isNaN(parsedMin) || parsedMin <= 0 ? 15 : parsedMin;
    return analyzeExcuseWithAI(trimmed, safeMin);
  }, [excuseText, durationInput]);

  const handleSubmit = () => {
    onSubmitEntry({
      ticket_code: ticketCode,
      duration_input: durationInput,
      excuse_text: excuseText,
    });
  };

  const handleApplyDemoCase = (raw: Omit<RawExcuseInput, 'logic_score_input'>) => {
    onClearError();
    setTicketCode(raw.ticket_code);
    setDurationInput(raw.duration_input);
    setExcuseText(raw.excuse_text);
    onSubmitEntry(raw);
  };

  return (
    <AdaptiveGlassCard style={styles.card} theme={theme} disableBlur={disableBlur}>
      <View style={styles.headerRow}>
        <Text style={[styles.sectionTitle, { color: theme.color.ink }]}>
          Lapor keterlambatan
        </Text>
        <Text style={[styles.aiLockPillText, { color: theme.color.muted }]}>
          Evaluasi otomatis
        </Text>
      </View>

      {/* Kode Tiket & Durasi */}
      <View style={styles.twoColRow}>
        <View style={styles.colLeft}>
          <View style={styles.labelRow}>
            <Text style={[styles.label, { color: theme.color.inkSecondary }]}>Kode tiket</Text>
            <Text
              style={[
                styles.liveHint,
                { color: ticketValidLive ? theme.color.accent : theme.color.muted },
              ]}
            >
              {ticketValidLive ? 'Valid' : 'ALSN-XXX-00'}
            </Text>
          </View>
          <TextInput
            value={ticketCode}
            onChangeText={(text) => {
              onClearError();
              setTicketCode(text);
            }}
            placeholder="ALSN-KLS-12"
            placeholderTextColor={theme.color.muted}
            autoCapitalize="characters"
            style={[
              styles.input,
              styles.monoInput,
              {
                backgroundColor: theme.color.inputBg,
                borderColor:
                  ticketCode.length > 0 && !ticketValidLive
                    ? theme.color.errorBorder
                    : theme.color.ruleStrong,
                color: theme.color.ink,
              },
            ]}
          />
        </View>

        <View style={styles.colRight}>
          <View style={styles.labelRow}>
            <Text style={[styles.label, { color: theme.color.inkSecondary }]}>Durasi</Text>
            <Text
              style={[
                styles.liveHint,
                { color: durationValidLive ? theme.color.accent : theme.color.muted },
              ]}
            >
              {durationValidLive ? 'Valid' : 'cth: 25m'}
            </Text>
          </View>
          <TextInput
            value={durationInput}
            onChangeText={(text) => {
              onClearError();
              setDurationInput(text);
            }}
            placeholder="20m"
            placeholderTextColor={theme.color.muted}
            autoCapitalize="none"
            style={[
              styles.input,
              styles.monoInput,
              {
                backgroundColor: theme.color.inputBg,
                borderColor:
                  durationInput.length > 0 && !durationValidLive
                    ? theme.color.errorBorder
                    : theme.color.ruleStrong,
                color: theme.color.ink,
              },
            ]}
          />
        </View>
      </View>

      {/* Alasan Keterlambatan */}
      <View style={styles.fieldGroup}>
        <Text style={[styles.label, { color: theme.color.inkSecondary }]}>
          Alasan keterlambatan (sesuai kejadian)
        </Text>
        <TextInput
          value={excuseText}
          onChangeText={(text) => {
            onClearError();
            setExcuseText(text);
          }}
          placeholder="Contoh: Ban motor bocor di jalan menuju kampus"
          placeholderTextColor={theme.color.muted}
          multiline
          style={[
            styles.input,
            styles.multilineInput,
            {
              backgroundColor: theme.color.inputBg,
              borderColor: theme.color.ruleStrong,
              color: theme.color.ink,
            },
          ]}
        />
      </View>

      {/* Panel Read-Only AI Accuracy (Tidak dapat diedit user) */}
      <View
        style={[
          styles.aiReadOnlyBox,
          {
            backgroundColor: theme.color.paperMint,
            borderColor: theme.color.rule,
          },
        ]}
      >
        <View style={styles.aiReadOnlyHeader}>
          <View style={styles.aiTitleGroup}>
            <Ionicons name="lock-closed-outline" size={14} color={theme.color.accent} />
            <Text style={[styles.aiReadOnlyTitle, { color: theme.color.ink }]}>
              Tingkat keakuratan AI (terkunci)
            </Text>
          </View>
          <Text style={[styles.aiScoreBadge, { color: theme.color.accent }]}>
            {liveAIPreview ? `${liveAIPreview.score}%` : '--%'}
          </Text>
        </View>
        <Text style={[styles.aiReasoningText, { color: theme.color.muted }]}>
          {liveAIPreview
            ? `${liveAIPreview.verdict} — ${liveAIPreview.reasoning}`
            : 'Ketik alasan di atas. AI akan membaca konteks dan menentukan persentase keakuratan secara otomatis.'}
        </Text>
      </View>

      {/* Banner Error Try/Catch */}
      {errorMessage ? (
        <View
          style={[
            styles.errorBanner,
            {
              backgroundColor: theme.color.errorBg,
              borderColor: theme.color.errorBorder,
            },
          ]}
        >
          <Ionicons
            name="alert-circle-outline"
            size={18}
            color={theme.color.errorInk}
            style={styles.errorIcon}
          />
          <Text style={[styles.errorText, { color: theme.color.errorInk }]}>
            {errorMessage}
          </Text>
        </View>
      ) : null}

      <AdaptiveButton
        label="Kirim & analisis AI"
        iconName="send-outline"
        onPress={handleSubmit}
        variant="primary"
        theme={theme}
        style={styles.submitBtn}
      />

      {/* Strip Demo Kasus Uji UTS */}
      <Text style={[styles.demoTitle, { color: theme.color.muted }]}>
        Uji cepat demo UTS (Regex & Exception):
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.demoRow}
      >
        {UTS_DEMO_CASES.map((demo) => (
          <TouchableOpacity
            key={demo.label}
            onPress={() => handleApplyDemoCase(demo.input)}
            activeOpacity={0.75}
            style={[
              styles.demoChip,
              {
                backgroundColor: demo.isExpectedError
                  ? theme.color.errorBg
                  : theme.color.accentSoft,
                borderColor: demo.isExpectedError
                  ? theme.color.errorBorder
                  : theme.color.ruleStrong,
              },
            ]}
          >
            <Text
              style={[
                styles.demoChipText,
                {
                  color: demo.isExpectedError
                    ? theme.color.errorInk
                    : theme.color.accent,
                },
              ]}
            >
              {demo.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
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
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  aiLockPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  aiLockPillText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  twoColRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  colLeft: {
    flex: 1.25,
  },
  colRight: {
    flex: 0.9,
  },
  fieldGroup: {
    marginBottom: 10,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  label: {
    fontSize: 12.5,
    fontWeight: '600',
    marginBottom: 4,
  },
  liveHint: {
    fontSize: 11,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  multilineInput: {
    minHeight: 62,
    textAlignVertical: 'top',
  },
  monoInput: {
    fontFamily: MONO_FONT,
    fontVariant: ['tabular-nums'],
  },
  aiReadOnlyBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 11,
    marginBottom: 10,
  },
  aiReadOnlyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  aiTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  aiReadOnlyTitle: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  aiScoreBadge: {
    fontFamily: MONO_FONT,
    fontVariant: ['tabular-nums'],
    fontSize: 15,
    fontWeight: '700',
  },
  aiReasoningText: {
    fontSize: 12,
    lineHeight: 17,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
  },
  errorIcon: {
    marginRight: 8,
    marginTop: 1,
  },
  errorText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
    fontWeight: '600',
  },
  submitBtn: {
    marginTop: 2,
  },
  demoTitle: {
    marginTop: 14,
    marginBottom: 8,
    fontSize: 12,
    fontWeight: '600',
  },
  demoRow: {
    gap: 8,
    paddingRight: 8,
  },
  demoChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  demoChipText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
});
