import React, { useMemo, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StudentProfile } from '../types/excuse';
import { AppThemeTokens, DISPLAY_SERIF_FONT } from '../theme/tokens';
import { getPlatformGlassCapabilities } from '../utils/platformGlass';
import { lookupStudentByNimOnline } from '../services/studentDatabase';
import { AdaptiveGlassCard } from '../components/AdaptiveGlassCard';
import { AdaptiveButton } from '../components/AdaptiveButton';

export interface LoginScreenProps {
  onLoginSuccess: (profile: StudentProfile) => void;
  theme: AppThemeTokens;
  liquidGlassEnabled: boolean;
}

const NIM_REGEX = /^\d{6,15}$/;
const MONO_FONT = Platform.OS === 'ios' ? undefined : 'monospace';

/**
 * Layar Login Identitas Mahasiswa:
 * Mendukung masuk melalui Input NIM atau Scan Barcode/QR Kartu Tanda Mahasiswa (KTM).
 */
export const LoginScreen: React.FC<LoginScreenProps> = ({
  onLoginSuccess,
  theme,
  liquidGlassEnabled,
}) => {
  const [mode, setMode] = useState<'nim' | 'scan'>('nim');
  const [nim, setNim] = useState('');
  const [name, setName] = useState('');
  const [program, setProgram] = useState('Teknik Informatika');
  const [error, setError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(true);

  const [permission, requestPermission] = useCameraPermissions();
  const caps = useMemo(() => getPlatformGlassCapabilities(), []);

  const handleNimLogin = async () => {
    try {
      const cleanNim = nim.trim();
      const cleanProgram = program.trim() || 'Teknik Informatika';

      if (!NIM_REGEX.test(cleanNim)) {
        throw new Error('NIM harus berupa 6–15 digit angka (contoh: 251011400124).');
      }

      const registered = await lookupStudentByNimOnline(cleanNim);
      if (!registered) {
        throw new Error(`NIM "${cleanNim}" tidak terdaftar di database mahasiswa.`);
      }

      setError(null);
      onLoginSuccess({
        nim: registered.nim,
        name: registered.name,
        program: cleanProgram || registered.program,
        loginMethod: 'nim',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memverifikasi identitas.');
    }
  };

  const handleDemoLogin = () => {
    setError(null);
    onLoginSuccess({
      nim: '251011400124',
      name: 'Adji Prasetyo',
      program: 'Teknik Informatika',
      loginMethod: 'nim',
    });
  };

  const handleBarcodeScanned = async ({ data }: { data: string }) => {
    if (!isScanning) return;
    setIsScanning(false);

    try {
      const trimmed = data.trim();
      if (!trimmed) {
        throw new Error('QR/Barcode KTM kosong.');
      }

      // Mendukung format JSON, "NIM|Nama|Prodi", atau NIM angka langsung
      if (trimmed.startsWith('{')) {
        const parsed = JSON.parse(trimmed) as Partial<StudentProfile>;
        if (!parsed.nim || !NIM_REGEX.test(String(parsed.nim))) {
          throw new Error('Data NIM pada QR KTM tidak valid.');
        }
        onLoginSuccess({
          nim: String(parsed.nim),
          name: parsed.name?.trim() || 'Mahasiswa Terverifikasi',
          program: parsed.program?.trim() || 'Program Sarjana',
          loginMethod: 'scan',
        });
        return;
      }

      if (trimmed.includes('|')) {
        const [scannedNim, scannedName, scannedProgram] = trimmed.split('|');
        if (!NIM_REGEX.test((scannedNim ?? '').trim())) {
          throw new Error('Format NIM pada barcode KTM tidak valid.');
        }
        onLoginSuccess({
          nim: scannedNim.trim(),
          name: (scannedName ?? '').trim() || 'Mahasiswa Terverifikasi',
          program: (scannedProgram ?? '').trim() || 'Program Sarjana',
          loginMethod: 'scan',
        });
        return;
      }

      const digitsOnly = trimmed.replace(/\D/g, '');
      if (!NIM_REGEX.test(digitsOnly)) {
        throw new Error(`Barcode "${trimmed}" tidak mengandung NIM 6–15 digit.`);
      }

      const foundStudent = await lookupStudentByNimOnline(digitsOnly);
      if (!foundStudent) {
        throw new Error(`NIM "${digitsOnly}" pada QR/Barcode tidak terdaftar.`);
      }

      onLoginSuccess({
        nim: foundStudent.nim,
        name: foundStudent.name,
        program: foundStudent.program,
        loginMethod: 'scan',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membaca kartu mahasiswa.');
      setTimeout(() => setIsScanning(true), 1500);
    }
  };

  const handleSimulateKtmScan = () => {
    setError(null);
    onLoginSuccess({
      nim: '251011400109',
      name: 'Arya Putra Sadewa',
      program: 'Teknik Informatika',
      loginMethod: 'scan',
    });
  };

  return (
    <LinearGradient
      colors={[theme.color.paper, theme.color.paperMint, theme.color.paper]}
      style={styles.gradientBg}
    >
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          style={styles.flexOne}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Header Brand */}
            <View style={styles.brandHeader}>
              <View style={styles.brandTopRow}>
                <Image
                  source={require('../../assets/icon.png')}
                  style={styles.brandLogo}
                  resizeMode="cover"
                />
                <View style={[styles.osPill, { backgroundColor: theme.color.accentSoft }]}>
                  <Ionicons
                    name={caps.useLiquidGlass ? 'layers-outline' : 'phone-portrait-outline'}
                    size={13}
                    color={theme.color.accent}
                  />
                  <Text style={[styles.osPillText, { color: theme.color.accent }]}>
                    {caps.osLabel}
                  </Text>
                </View>
              </View>

              <Text style={[styles.appTitle, { color: theme.color.ink }]}>jePresent</Text>
              <Text style={[styles.appSubtitle, { color: theme.color.muted }]}>
                Portal catatan keterlambatan mahasiswa dengan penilaian akurasi AI otomatis.
              </Text>
            </View>

            {/* Switcher Mode Login: NIM vs Scan KTM */}
            <View
              style={[
                styles.modeSwitcher,
                {
                  backgroundColor: theme.color.paperDeep,
                  borderColor: theme.color.rule,
                },
              ]}
            >
              <Pressable
                onPress={() => {
                  setError(null);
                  setMode('nim');
                }}
                style={[
                  styles.modeTab,
                  mode === 'nim' && { backgroundColor: theme.color.androidSurface },
                ]}
              >
                <Ionicons
                  name="keypad-outline"
                  size={16}
                  color={mode === 'nim' ? theme.color.accent : theme.color.muted}
                />
                <Text
                  style={[
                    styles.modeTabText,
                    { color: mode === 'nim' ? theme.color.ink : theme.color.muted },
                  ]}
                >
                  Input NIM
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setError(null);
                  setMode('scan');
                }}
                style={[
                  styles.modeTab,
                  mode === 'scan' && { backgroundColor: theme.color.androidSurface },
                ]}
              >
                <Ionicons
                  name="qr-code-outline"
                  size={16}
                  color={mode === 'scan' ? theme.color.accent : theme.color.muted}
                />
                <Text
                  style={[
                    styles.modeTabText,
                    { color: mode === 'scan' ? theme.color.ink : theme.color.muted },
                  ]}
                >
                  Scan KTM
                </Text>
              </Pressable>
            </View>

            <AdaptiveGlassCard theme={theme} disableBlur={!liquidGlassEnabled}>
              {mode === 'nim' ? (
                <View>
                  <Text style={[styles.cardTitle, { color: theme.color.ink }]}>
                    Masuk dengan NIM Mahasiswa
                  </Text>

                  <View style={styles.fieldGroup}>
                    <Text style={[styles.label, { color: theme.color.inkSecondary }]}>
                      Nomor Induk Mahasiswa (NIM)
                    </Text>
                    <TextInput
                      value={nim}
                      onChangeText={(t) => {
                        setError(null);
                        setNim(t);
                      }}
                      placeholder="Contoh: 2024081027"
                      placeholderTextColor={theme.color.muted}
                      keyboardType="numeric"
                      style={[
                        styles.input,
                        styles.monoInput,
                        {
                          backgroundColor: theme.color.inputBg,
                          borderColor: theme.color.ruleStrong,
                          color: theme.color.ink,
                        },
                      ]}
                    />
                  </View>

                  <View style={styles.fieldGroup}>
                    <Text style={[styles.label, { color: theme.color.inkSecondary }]}>
                      Nama Lengkap
                    </Text>
                    <TextInput
                      value={name}
                      onChangeText={(t) => {
                        setError(null);
                        setName(t);
                      }}
                      placeholder="Contoh: Adji Prasetyo"
                      placeholderTextColor={theme.color.muted}
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.color.inputBg,
                          borderColor: theme.color.ruleStrong,
                          color: theme.color.ink,
                        },
                      ]}
                    />
                  </View>

                  <View style={styles.fieldGroup}>
                    <Text style={[styles.label, { color: theme.color.inkSecondary }]}>
                      Program Studi
                    </Text>
                    <TextInput
                      value={program}
                      onChangeText={setProgram}
                      placeholder="Teknik Informatika"
                      placeholderTextColor={theme.color.muted}
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.color.inputBg,
                          borderColor: theme.color.ruleStrong,
                          color: theme.color.ink,
                        },
                      ]}
                    />
                  </View>

                  {error ? (
                    <View
                      style={[
                        styles.errorBanner,
                        {
                          backgroundColor: theme.color.errorBg,
                          borderColor: theme.color.errorBorder,
                        },
                      ]}
                    >
                      <Text style={[styles.errorText, { color: theme.color.errorInk }]}>
                        {error}
                      </Text>
                    </View>
                  ) : null}

                  <AdaptiveButton
                    label="Masuk ke Dashboard"
                    iconName="log-in-outline"
                    onPress={handleNimLogin}
                    theme={theme}
                    style={styles.loginBtn}
                  />

                  <AdaptiveButton
                    label="Masuk Cepat (Akun Demo)"
                    iconName="person-outline"
                    variant="secondary"
                    onPress={handleDemoLogin}
                    theme={theme}
                    style={styles.demoBtn}
                  />
                </View>
              ) : (
                <View>
                  <Text style={[styles.cardTitle, { color: theme.color.ink }]}>
                    Scan Kartu Tanda Mahasiswa (KTM)
                  </Text>
                  <Text style={[styles.scanDesc, { color: theme.color.muted }]}>
                    Arahkan kamera ke QR Code atau Barcode yang tertera pada kartu pelajar/KTM kamu.
                  </Text>

                  {!permission ? (
                    <Text style={[styles.scanDesc, { color: theme.color.muted }]}>
                      Memeriksa izin kamera...
                    </Text>
                  ) : !permission.granted ? (
                    <View style={styles.permissionBox}>
                      <Ionicons name="camera-outline" size={34} color={theme.color.muted} />
                      <Text style={[styles.permissionText, { color: theme.color.inkSecondary }]}>
                        Izin kamera diperlukan untuk memindai barcode KTM secara langsung.
                      </Text>
                      <AdaptiveButton
                        label="Izinkan Kamera"
                        iconName="camera"
                        onPress={requestPermission}
                        theme={theme}
                        style={styles.loginBtn}
                      />
                    </View>
                  ) : (
                    <View style={[styles.cameraContainer, { borderColor: theme.color.accent }]}>
                      <CameraView
                        style={styles.camera}
                        facing="back"
                        barcodeScannerSettings={{
                          barcodeTypes: ['qr', 'code128', 'code39', 'ean13'],
                        }}
                        onBarcodeScanned={isScanning ? handleBarcodeScanned : undefined}
                      />
                      <View pointerEvents="none" style={styles.scanFrameOverlay}>
                        <View style={[styles.scanFrameBox, { borderColor: theme.color.accent }]} />
                      </View>
                    </View>
                  )}

                  {error ? (
                    <View
                      style={[
                        styles.errorBanner,
                        {
                          backgroundColor: theme.color.errorBg,
                          borderColor: theme.color.errorBorder,
                        },
                      ]}
                    >
                      <Text style={[styles.errorText, { color: theme.color.errorInk }]}>
                        {error}
                      </Text>
                    </View>
                  ) : null}

                  <AdaptiveButton
                    label="Simulasi Scan KTM (Demo)"
                    iconName="scan-outline"
                    variant="secondary"
                    onPress={handleSimulateKtmScan}
                    theme={theme}
                    style={styles.demoBtn}
                  />
                </View>
              )}
            </AdaptiveGlassCard>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradientBg: { flex: 1 },
  safeArea: { flex: 1 },
  flexOne: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 24,
    paddingBottom: 36,
  },
  brandHeader: {
    marginBottom: 20,
  },
  brandTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  brandLogo: {
    width: 52,
    height: 52,
    borderRadius: 14,
  },
  osPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 10,
  },
  osPillText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  appTitle: {
    fontFamily: DISPLAY_SERIF_FONT,
    fontSize: 34,
    fontWeight: '700',
    letterSpacing: -0.6,
  },
  appSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 4,
  },
  modeSwitcher: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
    gap: 4,
  },
  modeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  modeTabText: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 12,
    letterSpacing: -0.3,
  },
  fieldGroup: {
    marginBottom: 12,
  },
  label: {
    fontSize: 12.5,
    fontWeight: '600',
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14.5,
  },
  monoInput: {
    fontFamily: MONO_FONT,
    fontVariant: ['tabular-nums'],
  },
  loginBtn: {
    marginTop: 4,
  },
  demoBtn: {
    marginTop: 10,
  },
  scanDesc: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 12,
  },
  permissionBox: {
    alignItems: 'center',
    paddingVertical: 20,
    gap: 10,
  },
  permissionText: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  cameraContainer: {
    height: 230,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 2,
    marginBottom: 12,
  },
  camera: {
    flex: 1,
  },
  scanFrameOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanFrameBox: {
    width: 170,
    height: 110,
    borderRadius: 14,
    borderWidth: 2.5,
    backgroundColor: 'transparent',
  },
  errorBanner: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
  },
  errorText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
});
