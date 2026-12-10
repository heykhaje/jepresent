/**
 * Modul Validasi Regex (Konsep UTS #1).
 * Menyediakan fungsi independen untuk memvalidasi pola string sebelum konversi tipe data.
 */

/**
 * Pola Regex untuk kode tiket alasan keterlambatan:
 * - Awalan wajib `ALSN-`
 * - 3 huruf kapital kategori (misalnya `KLS`, `RPT`, `JNJ`)
 * - Tanda hubung `-`
 * - 2 digit angka (`00`–`99`)
 */
export const TICKET_CODE_REGEX = /^ALSN-[A-Z]{3}-\d{2}$/;

/**
 * Pola Regex untuk format durasi keterlambatan awal:
 * - 1 hingga 3 digit angka positif (`0`–`999`)
 * - Diikuti langsung oleh huruf kecil `m` tanpa spasi
 */
export const DURATION_FORMAT_REGEX = /^\d{1,3}m$/;

/**
 * Memeriksa apakah string kode tiket memenuhi pola `^ALSN-[A-Z]{3}-\d{2}$`.
 *
 * Fungsi ini tidak melempar error secara langsung; mengembalikan `false`
 * jika input bukan string atau tidak cocok dengan pola yang ditetapkan.
 *
 * @param ticketCode - String kode tiket yang akan divalidasi (contoh valid: `"ALSN-KLS-01"`).
 * @returns `true` jika format kode tiket valid, `false` jika tidak sesuai.
 */
export function isValidTicketFormat(ticketCode: string): boolean {
  if (typeof ticketCode !== 'string') {
    return false;
  }
  return TICKET_CODE_REGEX.test(ticketCode.trim());
}

/**
 * Memeriksa apakah string durasi keterlambatan memenuhi pola `^\d{1,3}m$`.
 *
 * Menolak input tidak valid seperti `"dua jam"`, `"-15m"`, `"120"` (tanpa `m`),
 * atau `"1200m"` (lebih dari 3 digit).
 *
 * @param durationInput - String durasi mentah dari input pengguna (contoh valid: `"25m"`).
 * @returns `true` jika format durasi valid, `false` jika tidak sesuai.
 */
export function isValidDurationFormat(durationInput: string): boolean {
  if (typeof durationInput !== 'string') {
    return false;
  }
  return DURATION_FORMAT_REGEX.test(durationInput.trim());
}
