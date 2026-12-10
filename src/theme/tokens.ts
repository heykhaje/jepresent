import { Platform } from 'react-native';

/**
 * Hallmark · Custom Apple Pro Direction (Titanium & Alabaster)
 * Dirancang untuk kesan mewah, bersih, dan presisi khas iPhone, Mac, dan iPad:
 * - Light: Alabaster & Platinum (#FAFAFC / #F2F2F7), tinta Obsidian (#111114), aksen Champagne Titanium (#9A7B4F).
 * - Dark: Deep Titanium (#09090B / #141417), tinta Platinum (#F5F5F7), aksen Warm Champagne (#C8A97E).
 */

export const DISPLAY_SERIF_FONT = Platform.OS === 'ios' ? undefined : 'sans-serif';
export const MONO_FONT = Platform.OS === 'ios' ? undefined : 'monospace';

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
    paper: '#FAFAFC',
    paperMint: '#F2F2F7',
    paperDeep: '#E8E8EE',
    ink: '#111114',
    inkSecondary: '#3A3A40',
    muted: '#71717A',
    rule: '#E4E4EA',
    ruleStrong: '#CFCFD8',
    accent: '#8F6E3E',
    accentDeep: '#6E522B',
    accentSoft: '#F3EDE3',
    accentInk: '#FFFFFF',
    errorBg: '#FDF2F2',
    errorBorder: '#E5A3A3',
    errorInk: '#8C2626',
    neutralTagBg: '#EFEFF3',
    neutralTagInk: '#52525B',
    glassSurface: 'rgba(255, 255, 255, 0.68)',
    glassMintSurface: 'rgba(243, 237, 227, 0.58)',
    glassBorder: 'rgba(17, 17, 20, 0.08)',
    glint: 'rgba(255, 255, 255, 0.96)',
    androidSurface: '#FFFFFF',
    androidNavBg: '#FFFFFF',
    inputBg: '#F7F7FA',
  },
  radius: { card: 20, input: 12, pill: 999, label: 8 },
  space: { xs: 4, sm: 8, md: 12, lg: 16, xl: 22 },
  type: { displayWeight: '700', mediumWeight: '600', bodyWeight: '400' },
};

export const DARK_TOKENS: AppThemeTokens = {
  isDark: true,
  color: {
    paper: '#09090B',
    paperMint: '#121215',
    paperDeep: '#1B1B20',
    ink: '#F5F5F7',
    inkSecondary: '#D4D4D8',
    muted: '#8E8E93',
    rule: '#26262C',
    ruleStrong: '#383842',
    accent: '#C8A97E',
    accentDeep: '#A8895E',
    accentSoft: 'rgba(200, 169, 126, 0.16)',
    accentInk: '#09090B',
    errorBg: 'rgba(220, 38, 38, 0.16)',
    errorBorder: 'rgba(248, 113, 113, 0.42)',
    errorInk: '#FCA5A5',
    neutralTagBg: '#1C1C21',
    neutralTagInk: '#D4D4D8',
    glassSurface: 'rgba(22, 22, 26, 0.68)',
    glassMintSurface: 'rgba(38, 33, 27, 0.60)',
    glassBorder: 'rgba(255, 255, 255, 0.14)',
    glint: 'rgba(255, 255, 255, 0.38)',
    androidSurface: '#141417',
    androidNavBg: '#111114',
    inputBg: '#111114',
  },
  radius: { card: 20, input: 12, pill: 999, label: 8 },
  space: { xs: 4, sm: 8, md: 12, lg: 16, xl: 22 },
  type: { displayWeight: '700', mediumWeight: '600', bodyWeight: '400' },
};

export function getThemeTokens(isDark: boolean): AppThemeTokens {
  return isDark ? DARK_TOKENS : LIGHT_TOKENS;
}

export const DOSE_TOKENS = LIGHT_TOKENS;
