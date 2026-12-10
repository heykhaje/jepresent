import React, { useMemo } from 'react';
import { Platform, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StudentProfile, ThemePreference } from '../types/excuse';
import { AppThemeTokens, DISPLAY_SERIF_FONT } from '../theme/tokens';
import { getPlatformGlassCapabilities } from '../utils/platformGlass';
import { AdaptiveGlassCard } from '../components/AdaptiveGlassCard';
import { AdaptiveButton } from '../components/AdaptiveButton';

export interface SettingsScreenProps {
  student: StudentProfile;
  themePreference: ThemePreference;
  onChangeTheme: (pref: ThemePreference) => void;
  liquidGlassEnabled: boolean;
  onToggleLiquidGlass: (enabled: boolean) => void;
  onLogout: () => void;
  theme: AppThemeTokens;
}

const MONO_FONT = Platform.OS === 'ios' ? undefined : 'monospace';

/**
 * Halaman Pengaturan:
 * Menampilkan profil mahasiswa, deteksi fitur UI perangkat (iOS Liquid Glass / Android Material),
 * pengaturan tema, serta tombol keluar akun.
 */
export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  student,
  themePreference,
  onChangeTheme,
  liquidGlassEnabled,
  onToggleLiquidGlass,
  onLogout,
  theme,
}) => {
  const caps = useMemo(() => getPlatformGlassCapabilities(), []);

  return (
    <View>
      <View style={[styles.header, { borderBottomColor: theme.color.rule }]}>
        <Text style={[styles.title, { color: theme.color.ink }]}>Pengaturan</Text>
        <Text style={[styles.subtitle, { color: theme.color.muted }]}>
          Profil mahasiswa, adaptasi OS, dan sistem penilaian AI
        </Text>
      </View>

      {/* Kartu Profil Mahasiswa */}
      <AdaptiveGlassCard
        style={styles.card}
        theme={theme}
        disableBlur={!liquidGlassEnabled}
      >
        <View style={styles.profileRow}>
          <View style={[styles.avatarCircle, { backgroundColor: theme.color.accentSoft }]}>
            <Ionicons name="school-outline" size={24} color={theme.color.accent} />
          </View>
          <View style={styles.profileText}>
            <Text style={[styles.profileName, { color: theme.color.ink }]}>
              {student.name}
            </Text>
            <Text style={[styles.profileMeta, { color: theme.color.muted }]}>
              NIM: {student.nim} · {student.program}
            </Text>
            <Text style={[styles.loginMethodText, { color: theme.color.accent }]}>
              Masuk via {student.loginMethod === 'scan' ? 'Scan KTM' : 'Input NIM'}
            </Text>
          </View>
        </View>

        <AdaptiveButton
          label="Keluar / Ganti Mahasiswa"
          iconName="log-out-outline"
          variant="danger"
          onPress={onLogout}
          theme={theme}
          style={styles.logoutBtn}
        />
      </AdaptiveGlassCard>

      {/* Adaptasi Tampilan OS */}
      <AdaptiveGlassCard
        style={styles.card}
        theme={theme}
        disableBlur={!liquidGlassEnabled}
      >
        <Text style={[styles.sectionTitle, { color: theme.color.ink }]}>
          Adaptasi UI Perangkat
        </Text>
        <Text style={[styles.deviceDetectText, { color: theme.color.inkSecondary }]}>
          Terdeteksi: {caps.osLabel}
        </Text>
        <Text style={[styles.deviceHint, { color: theme.color.muted }]}>
          {caps.useLiquidGlass
            ? 'Perangkat Apple mendukung efek Liquid Glass (BlurView berlapis, refraksi cahaya, dan navigasi kapsul melayang).'
            : 'Perangkat Android menggunakan permukaan Material Adaptive yang ringan secara GPU dengan kontras tinggi.'}
        </Text>

        {/* Pilihan Tema */}
        <Text style={[styles.subLabel, { color: theme.color.inkSecondary }]}>
          Mode Tampilan
        </Text>
        <View style={styles.themeRow}>
          {(['system', 'light', 'dark'] as ThemePreference[]).map((opt) => {
            const active = themePreference === opt;
            const label =
              opt === 'system' ? 'Otomatis' : opt === 'light' ? 'Terang' : 'Gelap';
            return (
              <Pressable
                key={opt}
                onPress={() => onChangeTheme(opt)}
                style={[
                  styles.themeChip,
                  {
                    backgroundColor: active
                      ? theme.color.accentSoft
                      : theme.color.inputBg,
                    borderColor: active ? theme.color.accent : theme.color.rule,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.themeChipText,
                    { color: active ? theme.color.accent : theme.color.inkSecondary },
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Switch Efek Liquid Glass */}
        <View style={[styles.switchRow, { borderTopColor: theme.color.rule }]}>
          <View style={styles.switchTextWrap}>
            <Text style={[styles.switchLabel, { color: theme.color.ink }]}>
              Efek Liquid Glass (iOS)
            </Text>
            <Text style={[styles.switchSub, { color: theme.color.muted }]}>
              {liquidGlassEnabled
                ? 'Aktif pada navbar bawah, header, dan kartu kaca buram'
                : 'Nonaktif — memakai permukaan elevated standar'}
            </Text>
          </View>
          <Switch
            value={liquidGlassEnabled}
            onValueChange={onToggleLiquidGlass}
            trackColor={{ false: theme.color.rule, true: theme.color.accent }}
          />
        </View>
      </AdaptiveGlassCard>

      {/* Info Mesin AI & Modul UTS */}
      <AdaptiveGlassCard
        style={styles.card}
        tintVariant="mint"
        theme={theme}
        disableBlur={!liquidGlassEnabled}
      >
        <Text style={[styles.sectionTitle, { color: theme.color.ink }]}>
          Sistem Penilaian & Arsitektur UTS
        </Text>
        <Text style={[styles.infoBody, { color: theme.color.inkSecondary }]}>
          • AI Evaluator: Membaca konteks alasan & menghitung akurasi 1–100% secara otomatis (terkunci bagi mahasiswa).{'\n'}
          • Validasi Regex: Kode tiket & format durasi (`25m`).{'\n'}
          • Try / Catch: Penanganan error input & rata-rata aman saat kosong.{'\n'}
          • Bubble Sort: Pengurutan peringkat eksplisit tanpa mutasi array asli.
        </Text>
      </AdaptiveGlassCard>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingBottom: 12,
    marginBottom: 14,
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
  card: {
    marginBottom: 12,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  avatarCircle: {
    width: 50,
    height: 50,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileText: {
    flex: 1,
  },
  profileName: {
    fontSize: 16.5,
    fontWeight: '700',
  },
  profileMeta: {
    fontFamily: MONO_FONT,
    fontSize: 12,
    marginTop: 2,
  },
  loginMethodText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 3,
  },
  logoutBtn: {
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    marginBottom: 6,
  },
  deviceDetectText: {
    fontFamily: MONO_FONT,
    fontSize: 12.5,
    fontWeight: '600',
    marginBottom: 4,
  },
  deviceHint: {
    fontSize: 12.5,
    lineHeight: 18,
    marginBottom: 12,
  },
  subLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    marginBottom: 8,
  },
  themeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  themeChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  themeChipText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    gap: 10,
  },
  switchTextWrap: {
    flex: 1,
  },
  switchLabel: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  switchSub: {
    fontSize: 11.5,
    marginTop: 2,
  },
  infoBody: {
    fontSize: 12.5,
    lineHeight: 19,
  },
});
