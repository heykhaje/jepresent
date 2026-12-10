# jePresent

> **Manajer Alasan Keterlambatan & Evaluator Logika Mahasiswa** — dibangun dengan **React Native + Expo (TypeScript)**, **Native iOS 26/27 Liquid Glass (`UITabBarController` & `UIGlassEffect`)**, dan **DeepSeek AI**.

---

## Fitur Utama

- **Login Identitas Mahasiswa (QR / Barcode KTM & Input NIM)**
  - Memverifikasi NIM terhadap daftar 29 mahasiswa terdaftar (`src/services/studentDatabase.ts`) dan otomatis menampilkan nama & program studi saat QR Code di-scan.
- **Evaluasi Akurasi Otomatis oleh DeepSeek AI (`Read-Only`)**
  - Mahasiswa hanya menuliskan alasan dan durasi keterlambatan (`25m`). Skor kelogisan (`1–100%`) dihitung otomatis oleh **DeepSeek API** (`deepseek-chat`) dengan fallback heuristik lokal jika offline—tidak dapat dimanipulasi oleh pengguna.
- **Native OS-Adaptive UI**
  - **iOS 26/27+:** Menggunakan `NativeTabs` (`UITabBarController` asli iOS) dan `GlassView` (`expo-glass-effect` / `UIGlassEffect`).
  - **Android:** Menggunakan permukaan *Material Adaptive* yang ringan GPU dengan kontras tinggi.
- **4 Konsep Utama UTS (Modular & Terdokumentasi)**
  1. **Validasi Regex** (`src/utils/validators.ts`): `isValidTicketFormat`, `isValidDurationFormat`.
  2. **Penanganan Error / Try-Catch** (`src/utils/excuseParser.ts`): `parseExcuseEntry`, `calculateAverageDelay`.
  3. **Algoritma Bubble Sort** (`src/utils/bubbleSort.ts`): `sortExcusesByLogic` (eksplisit tanpa `.sort()`, *early exit* `isSwapped`, non-mutasi).
  4. **Formatting & Ringkasan Laporan** (`src/utils/reportFormatter.ts`): `formatExcuseReport`.

---

## Struktur Proyek

```text
adaptive-glass-app/
├── src/
│   ├── app/                  # Expo Router NativeTabs (_layout, index, activity, settings)
│   ├── components/           # AdaptiveGlassCard, AdaptiveButton, ExcuseForm, ExcuseListItem, StatsSummaryCard
│   ├── context/              # AppStateContext (state global mahasiswa, catatan, tema)
│   ├── data/                 # Data contoh & kasus uji demo UTS
│   ├── screens/              # LoginScreen, DashboardScreen, ActivityScreen, SettingsScreen
│   ├── services/             # studentDatabase.ts (29 mahasiswa terdaftar)
│   ├── theme/                # tokens.ts (Hallmark Dose Light & Dark tokens)
│   ├── types/                # excuse.ts (TypeScript interfaces)
│   └── utils/                # validators, excuseParser, bubbleSort, reportFormatter, aiExcuseAnalyzer, haptics
├── app.json
├── eas.json
└── package.json
```

---

## Menjalankan Secara Lokal

```bash
# 1. Instal dependensi
npm install

# 2. Buat file .env untuk DeepSeek API
echo "EXPO_PUBLIC_DEEPSEEK_API_KEY=your_deepseek_api_key" > .env

# 3. Jalankan Expo Dev Server
npx expo start --clear
```

## Build & Rilis (EAS)

```bash
# Build APK Android (profile preview)
npx eas-cli@latest build -p android --profile preview

# Build iOS via EAS Cloud Build
npx eas-cli@latest build -p ios --profile preview
```
