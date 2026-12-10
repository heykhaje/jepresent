import { Platform } from 'react-native';

/**
 * Hallmark · v2.0.0 — Theme: Studio (1/3, seed student-attendance-excuse-evaluator-fec3·8c11ccf4·2026-12-10·r0)
 * Cool studio-white proof paper (#F7F8FA), blue-black ink (#0F172A),
 * editorial serif display heads, tabular mono measurements, and one cadmium-orange signal (#E85D24).
 */

export const DISPLAY_SERIF_FONT = Platform.OS === 'ios' ? 'Georgia' : 'serif';
export const MONO_FONT = Platform.OS === 'ios' ? 'Menlo' : 'monospace';

export interface AppThemeTokens {
  isDark: boolean;
  color: {
    paper: string;
    paperMint: string;
    paperDeep: string;
    ink: string;
    inkSecondary: string;
    muted: string;
    rule: string;
    ruleStrong: string;
    accent: string;
    accentDeep: string;
    accentSoft: string;
    accentInk: string;
    errorBg: string;
    errorBorder: string;
    errorInk: string;
    neutralTagBg: string;
    neutralTagInk: string;
    glassSurface: string;
    glassMintSurface: string;
    glassBorder: string;
    glint: string;
    androidSurface: string;
    androidNavBg: string;
    inputBg: string;
  };
  radius: {
    card: number;
    input: number;
    pill: number;
    label: number;
  };
  space: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  type: {
    displayWeight: '700';
    mediumWeight: '600';
    bodyWeight: '400';
  };
}

export const LIGHT_TOKENS: AppThemeTokens = {
  isDark: false,
  color: {
    paper: '#F7F8FA',
    paperMint: '#EFF2F7',
    paperDeep: '#E3E8F0',
    ink: '#0F172A',
    inkSecondary: '#334155',
    muted: '#64748B',
    rule: '#DCE2EC',
    ruleStrong: '#BFC9D9',
    accent: '#E85D24',
    accentDeep: '#C74714',
    accentSoft: '#FCECE5',
    accentInk: '#FFFFFF',
    errorBg: '#FEF2F2',
    errorBorder: '#E5989B',
    errorInk: '#991B1B',
    neutralTagBg: '#ECEFF4',
    neutralTagInk: '#475569',
    glassSurface: 'rgba(255, 255, 255, 0.66)',
    glassMintSurface: 'rgba(252, 236, 229, 0.56)',
    glassBorder: 'rgba(15, 23, 42, 0.10)',
    glint: 'rgba(255, 255, 255, 0.94)',
    androidSurface: '#FFFFFF',
    androidNavBg: '#FFFFFF',
    inputBg: '#F9FAFC',
  },
  radius: { card: 16, input: 10, pill: 999, label: 6 },
  space: { xs: 4, sm: 8, md: 12, lg: 16, xl: 22 },
  type: { displayWeight: '700', mediumWeight: '600', bodyWeight: '400' },
};

export const DARK_TOKENS: AppThemeTokens = {
  isDark: true,
  color: {
    paper: '#0B101B',
    paperMint: '#111827',
    paperDeep: '#182235',
    ink: '#F1F5F9',
    inkSecondary: '#CBD5E1',
    muted: '#94A3B8',
    rule: '#232F46',
    ruleStrong: '#33425E',
    accent: '#FF7847',
    accentDeep: '#E05B2B',
    accentSoft: 'rgba(255, 120, 71, 0.18)',
    accentInk: '#0B101B',
    errorBg: 'rgba(220, 38, 38, 0.16)',
    errorBorder: 'rgba(248, 113, 113, 0.45)',
    errorInk: '#FCA5A5',
    neutralTagBg: '#1E293B',
    neutralTagInk: '#CBD5E1',
    glassSurface: 'rgba(17, 24, 39, 0.66)',
    glassMintSurface: 'rgba(42, 27, 24, 0.58)',
    glassBorder: 'rgba(255, 255, 255, 0.14)',
    glint: 'rgba(255, 255, 255, 0.40)',
    androidSurface: '#111827',
    androidNavBg: '#0F1624',
    inputBg: '#0F1624',
  },
  radius: { card: 16, input: 10, pill: 999, label: 6 },
  space: { xs: 4, sm: 8, md: 12, lg: 16, xl: 22 },
  type: { displayWeight: '700', mediumWeight: '600', bodyWeight: '400' },
};

export function getThemeTokens(isDark: boolean): AppThemeTokens {
  return isDark ? DARK_TOKENS : LIGHT_TOKENS;
}

export const DOSE_TOKENS = LIGHT_TOKENS;
