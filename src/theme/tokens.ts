/**
 * Token desain terpusat untuk jePresent v2.0.
 * Mendukung mode Light & Dark yang beradaptasi otomatis dengan fitur OS:
 * - iOS (termasuk iOS 26/27 Liquid Glass): permukaan kaca berlapis, refraksi cahaya, glint putih.
 * - Android: permukaan Material Adaptive yang ringan secara GPU dan kontras tajam.
 */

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
    paper: '#F7F6F1',
    paperMint: '#ECF5F0',
    paperDeep: '#DFECE5',
    ink: '#13231E',
    inkSecondary: '#2F433C',
    muted: '#5D7069',
    rule: '#D5DFD9',
    ruleStrong: '#B8C7BF',
    accent: '#187E57',
    accentDeep: '#106041',
    accentSoft: '#D5EFE3',
    accentInk: '#FCFEFD',
    errorBg: '#FBF1F1',
    errorBorder: '#D98E8E',
    errorInk: '#8C2D2D',
    neutralTagBg: '#ECEEEB',
    neutralTagInk: '#4A5752',
    glassSurface: 'rgba(255, 255, 255, 0.62)',
    glassMintSurface: 'rgba(222, 242, 232, 0.58)',
    glassBorder: 'rgba(19, 35, 30, 0.11)',
    glint: 'rgba(255, 255, 255, 0.92)',
    androidSurface: '#FFFFFF',
    androidNavBg: '#FBFBF9',
    inputBg: '#F9F8F4',
  },
  radius: { card: 16, input: 12, pill: 999, label: 8 },
  space: { xs: 4, sm: 8, md: 12, lg: 16, xl: 22 },
  type: { displayWeight: '700', mediumWeight: '600', bodyWeight: '400' },
};

export const DARK_TOKENS: AppThemeTokens = {
  isDark: true,
  color: {
    paper: '#0B1311',
    paperMint: '#111E1A',
    paperDeep: '#172923',
    ink: '#F0F5F2',
    inkSecondary: '#C9D6D0',
    muted: '#8DA199',
    rule: '#24352F',
    ruleStrong: '#344A42',
    accent: '#28A674',
    accentDeep: '#1B7B55',
    accentSoft: 'rgba(40, 166, 116, 0.20)',
    accentInk: '#061510',
    errorBg: 'rgba(220, 38, 38, 0.16)',
    errorBorder: 'rgba(248, 113, 113, 0.45)',
    errorInk: '#FCA5A5',
    neutralTagBg: '#1C2824',
    neutralTagInk: '#B5C4BE',
    glassSurface: 'rgba(22, 34, 30, 0.62)',
    glassMintSurface: 'rgba(24, 52, 42, 0.58)',
    glassBorder: 'rgba(255, 255, 255, 0.16)',
    glint: 'rgba(255, 255, 255, 0.42)',
    androidSurface: '#131E1B',
    androidNavBg: '#101A17',
    inputBg: '#101A17',
  },
  radius: { card: 16, input: 12, pill: 999, label: 8 },
  space: { xs: 4, sm: 8, md: 12, lg: 16, xl: 22 },
  type: { displayWeight: '700', mediumWeight: '600', bodyWeight: '400' },
};

export function getThemeTokens(isDark: boolean): AppThemeTokens {
  return isDark ? DARK_TOKENS : LIGHT_TOKENS;
}

/** Alias default untuk kompatibilitas modul yang belum menerima prop theme. */
export const DOSE_TOKENS = LIGHT_TOKENS;
