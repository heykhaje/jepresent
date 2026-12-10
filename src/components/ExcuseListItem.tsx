import React, { useRef } from 'react';
import {
  Animated,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ExcuseEntry } from '../types/excuse';
import { getLogicTierLabel } from '../utils';
import { triggerImpactHaptic } from '../utils/haptics';
import { AppThemeTokens, LIGHT_TOKENS } from '../theme/tokens';
import { AdaptiveGlassCard } from './AdaptiveGlassCard';

export interface ExcuseListItemProps {
  entry: ExcuseEntry;
  rank: number;
  onDelete: (ticketCode: string) => void;
  theme?: AppThemeTokens;
  disableBlur?: boolean;
}

const MONO_FONT = Platform.OS === 'ios' ? undefined : 'monospace';
const SWIPE_THRESHOLD = -72;

/**
 * Kartu item catatan alasan terlambat bergaya iOS 27 Liquid Glass:
 * - Animasi pegas lembut saat ditekan (seperti kartu Apple Music / Instagram).
 * - Geser ke kiri untuk memunculkan tombol hapus (seperti WhatsApp / Telegram).
 */
export const ExcuseListItem: React.FC<ExcuseListItemProps> = ({
  entry,
  rank,
  onDelete,
  theme = LIGHT_TOKENS,
  disableBlur = false,
}) => {
  const isHighLogic = entry.logic_score >= 55;
  const tierLabel = getLogicTierLabel(entry.logic_score);

  const translateX = useRef(new Animated.Value(0)).current;
  const pressScale = useRef(new Animated.Value(1)).current;

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) =>
        gesture.dx < -16 && Math.abs(gesture.dy) < 12,
      onPanResponderMove: (_, gesture) => {
        if (gesture.dx <= 0 && gesture.dx >= -110) {
          translateX.setValue(gesture.dx);
        }
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx < SWIPE_THRESHOLD) {
          triggerImpactHaptic();
          Animated.spring(translateX, {
            toValue: -76,
            useNativeDriver: true,
            speed: 22,
            bounciness: 8,
          }).start();
        } else {
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
            speed: 22,
            bounciness: 10,
          }).start();
        }
      },
      onPanResponderTerminate: () => {
        Animated.spring(translateX, {
          toValue: 0,
          useNativeDriver: true,
        }).start();
      },
    })
  ).current;

  const handlePressIn = () => {
    Animated.spring(pressScale, {
      toValue: 0.982,
      useNativeDriver: true,
      speed: 32,
      bounciness: 6,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressScale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 24,
      bounciness: 10,
    }).start();
  };

  const handleConfirmDelete = () => {
    triggerImpactHaptic();
    onDelete(entry.ticket_code);
  };

  return (
    <View style={styles.swipeContainer}>
      {/* Aksi Hapus di belakang kartu saat digeser ke kiri */}
      <View style={styles.behindActions}>
        <TouchableOpacity
          onPress={handleConfirmDelete}
          style={[
            styles.swipeDeleteBtn,
            {
              backgroundColor: theme.color.errorBg,
              borderColor: theme.color.errorBorder,
            },
          ]}
          activeOpacity={0.8}
        >
          <Ionicons name="trash-outline" size={20} color={theme.color.errorInk} />
          <Text style={[styles.swipeDeleteLabel, { color: theme.color.errorInk }]}>
            Hapus
          </Text>
        </TouchableOpacity>
      </View>

      <Animated.View
        {...panResponder.panHandlers}
        style={{
          transform: [{ translateX }, { scale: pressScale }],
        }}
      >
        <Pressable onPressIn={handlePressIn} onPressOut={handlePressOut}>
          <AdaptiveGlassCard
            style={styles.card}
            contentStyle={styles.cardContent}
            intensity={46}
            theme={theme}
            disableBlur={disableBlur}
          >
            <View style={styles.topRow}>
              <View style={styles.leftMeta}>
                <Text style={[styles.rankText, { color: theme.color.muted }]}>
                  #{rank}
                </Text>
                <View
                  style={[
                    styles.ticketTag,
                    {
                      backgroundColor: theme.color.inputBg,
                      borderColor: theme.color.ruleStrong,
                    },
                  ]}
                >
                  <Text style={[styles.ticketText, { color: theme.color.ink }]}>
                    {entry.ticket_code}
                  </Text>
                </View>
                <View
                  style={[
                    styles.durationTag,
                    {
                      backgroundColor: theme.color.paperMint,
                      borderColor: theme.color.rule,
                    },
                  ]}
                >
                  <Text style={[styles.durationText, { color: theme.color.inkSecondary }]}>
                    {entry.delay_minutes}m
                  </Text>
                </View>
                {entry.created_at ? (
                  <Text style={[styles.timeText, { color: theme.color.muted }]}>
                    {entry.created_at}
                  </Text>
                ) : null}
              </View>

              <TouchableOpacity
                onPress={handleConfirmDelete}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                style={styles.deleteBtn}
                accessibilityLabel={`Hapus ${entry.ticket_code}`}
              >
                <Ionicons name="trash-outline" size={16} color={theme.color.muted} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.excuseText, { color: theme.color.ink }]}>
              {entry.excuse_text}
            </Text>

            {entry.ai_reasoning ? (
              <Text style={[styles.aiReasonText, { color: theme.color.muted }]}>
                AI: {entry.ai_reasoning}
              </Text>
            ) : null}

            <View style={[styles.footerRule, { borderTopColor: theme.color.rule }]}>
              <View
                style={[
                  styles.scoreTag,
                  {
                    backgroundColor: isHighLogic
                      ? theme.color.accentSoft
                      : theme.color.neutralTagBg,
                    borderColor: isHighLogic ? theme.color.ruleStrong : theme.color.rule,
                  },
                ]}
              >
                <Ionicons
                  name="lock-closed"
                  size={10}
                  color={isHighLogic ? theme.color.accent : theme.color.neutralTagInk}
                />
                <Text
                  style={[
                    styles.scoreValue,
                    {
                      color: isHighLogic ? theme.color.accent : theme.color.neutralTagInk,
                    },
                  ]}
                >
                  Akurasi AI {entry.logic_score}%
                </Text>
              </View>
              <Text style={[styles.tierText, { color: theme.color.inkSecondary }]}>
                {tierLabel}
              </Text>
            </View>
          </AdaptiveGlassCard>
        </Pressable>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  swipeContainer: {
    position: 'relative',
    marginBottom: 10,
  },
  behindActions: {
    position: 'absolute',
    right: 0,
    top: 2,
    bottom: 2,
    width: 70,
    justifyContent: 'center',
    alignItems: 'center',
  },
  swipeDeleteBtn: {
    width: 64,
    height: '100%',
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  swipeDeleteLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  card: {
    marginBottom: 0,
  },
  cardContent: {
    padding: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  leftMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  rankText: {
    fontFamily: MONO_FONT,
    fontVariant: ['tabular-nums'],
    fontSize: 12.5,
    fontWeight: '700',
    marginRight: 2,
  },
  ticketTag: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  ticketText: {
    fontFamily: MONO_FONT,
    fontSize: 11.5,
    fontWeight: '600',
  },
  durationTag: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  durationText: {
    fontFamily: MONO_FONT,
    fontVariant: ['tabular-nums'],
    fontSize: 11.5,
    fontWeight: '600',
  },
  timeText: {
    fontFamily: MONO_FONT,
    fontSize: 11,
  },
  deleteBtn: {
    padding: 4,
  },
  excuseText: {
    fontSize: 15,
    lineHeight: 21,
    marginBottom: 6,
  },
  aiReasonText: {
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 10,
  },
  footerRule: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 9,
    borderTopWidth: 1,
    borderStyle: 'dashed',
    gap: 8,
  },
  scoreTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
  },
  scoreValue: {
    fontFamily: MONO_FONT,
    fontVariant: ['tabular-nums'],
    fontSize: 12,
    fontWeight: '700',
  },
  tierText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
});
