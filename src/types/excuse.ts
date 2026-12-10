/**
 * Tipe data inti untuk aplikasi jePresent v2.0 (Student Portal + AI Logic Evaluator).
 */

/**
 * Representasi satu entri alasan keterlambatan yang sudah tervalidasi.
 * Mempertahankan 4 atribut utama + metadata AI opsional.
 */
export interface ExcuseEntry {
  /** Kode tiket unik dengan format `^ALSN-[A-Z]{3}-\d{2}$`, contoh: `ALSN-KLS-01`. */
  ticket_code: string;
  /** Durasi keterlambatan dalam menit (integer positif > 0). */
  delay_minutes: number;
  /** Ringkasan alasan keterlambatan (tidak kosong setelah `.trim()`). */
  excuse_text: string;
  /** Skor akurasi/kelogisan otomatis dari AI pada skala inklusif 1 sampai 100 (read-only). */
  logic_score: number;
  /** Penjelasan singkat dari AI mengenai penilaian akurasi alasan. */
  ai_reasoning?: string;
  /** Waktu pencatatan singkat (misal: "08:15"). */
  created_at?: string;
}

/**
 * Input mentah dari form UI atau sumber eksternal sebelum diparsing dan divalidasi.
 */
export interface RawExcuseInput {
  ticket_code: string;
  duration_input: string;
  excuse_text: string;
  logic_score_input: string | number;
}

/**
 * Profil mahasiswa yang sedang login (via Input NIM atau Scan KTM).
 */
export interface StudentProfile {
  nim: string;
  name: string;
  program: string;
  loginMethod: 'nim' | 'scan';
}

/**
 * Hasil evaluasi otomatis dari mesin AI jePresent.
 */
export interface AIAnalysisResult {
  /** Skor akurasi kelogisan 1–100 (tidak dapat diubah user). */
  score: number;
  /** Penjelasan singkat alasan skor tersebut diberikan. */
  reasoning: string;
  /** Kategori tingkat akurasi. */
  verdict: 'Sangat Logis' | 'Cukup Masuk Akal' | 'Meragukan' | 'Sangat Klise';
}

/**
 * Arah pengurutan untuk algoritma Bubble Sort.
 */
export type SortOrder = 'asc' | 'desc';

/**
 * Tab navigasi utama setelah login.
 */
export type AppTab = 'dashboard' | 'activity' | 'settings';

/**
 * Preferensi tema tampilan.
 */
export type ThemePreference = 'system' | 'light' | 'dark';

/**
 * Hasil ringkasan statistik dan laporan terformat dari `formatExcuseReport`.
 */
export interface ExcuseReportSummary {
  totalEntries: number;
  averageDelayMinutes: number;
  highestLogicScore: number | null;
  lowestLogicScore: number | null;
  formattedEntries: string[];
  reportText: string;
}

/**
 * Contoh kasus uji untuk demonstrasi UTS (baik kasus valid maupun kasus error).
 */
export interface DemoTestCase {
  label: string;
  description: string;
  isExpectedError: boolean;
  input: Omit<RawExcuseInput, 'logic_score_input'> & { logic_score_input?: string | number };
}
