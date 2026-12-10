import { ExcuseEntry, RawExcuseInput } from '../types/excuse';
import { isValidDurationFormat, isValidTicketFormat } from './validators';

/**
 * Modul Penanganan Error & Try-Exception (Konsep UTS #2).
 * Mengelola parsing entri dengan validasi domain ketat serta perhitungan statistik yang aman.
 */

/**
 * Memparsing dan memvalidasi input mentah menjadi objek `ExcuseEntry` yang siap disimpan.
 *
 * Menggunakan blok `try / catch` dan melempar `Error` dengan pesan yang informatif apabila:
 * - `ticket_code` tidak memenuhi Regex `^ALSN-[A-Z]{3}-\d{2}$`
 * - `duration_input` tidak memenuhi Regex `^\d{1,3}m$`
 * - Hasil ekstraksi `delay_minutes` bernilai `NaN` atau `<= 0`
 * - `excuse_text` kosong setelah `.trim()`
 * - `logic_score` bukan bilangan bulat valid atau berada di luar rentang inklusif `1–100`
 *
 * @param rawInput - Objek input mentah dari pengguna atau sumber eksternal.
 * @returns Objek `ExcuseEntry` tervalidasi dengan 4 atribut utama.
 * @throws {Error} Jika salah satu aturan format, konversi angka, atau batas domain dilanggar.
 */
export function parseExcuseEntry(rawInput: RawExcuseInput): ExcuseEntry {
  try {
    if (!rawInput || typeof rawInput !== 'object') {
      throw new Error('Data input catatan tidak boleh kosong.');
    }

    const normalizedTicket = String(rawInput.ticket_code ?? '').trim();
    if (!isValidTicketFormat(normalizedTicket)) {
      throw new Error(
        `Format kode tiket tidak valid ("${normalizedTicket || '-'}"). Wajib mengikuti pola ALSN-XXX-00 (contoh: ALSN-KLS-01).`
      );
    }

    const normalizedDuration = String(rawInput.duration_input ?? '').trim();
    if (!isValidDurationFormat(normalizedDuration)) {
      throw new Error(
        `Format durasi tidak valid ("${normalizedDuration || '-'}"). Gunakan 1–3 digit angka diikuti huruf kecil "m" (contoh: 25m).`
      );
    }

    const numericDurationText = normalizedDuration.slice(0, -1);
    const parsedDelayMinutes = Number.parseInt(numericDurationText, 10);

    if (Number.isNaN(parsedDelayMinutes) || !Number.isFinite(parsedDelayMinutes)) {
      throw new Error('Durasi keterlambatan gagal dikonversi menjadi angka.');
    }

    if (parsedDelayMinutes <= 0) {
      throw new Error('Durasi keterlambatan harus lebih besar dari 0 menit (contoh: 1m atau 25m).');
    }

    const normalizedExcuseText = String(rawInput.excuse_text ?? '').trim();
    if (normalizedExcuseText.length === 0) {
      throw new Error('Ringkasan alasan keterlambatan tidak boleh kosong.');
    }

    const rawScoreText = String(rawInput.logic_score_input ?? '').trim();
    if (rawScoreText.length === 0) {
      throw new Error('Skor logika wajib diisi dengan angka bulat antara 1 sampai 100.');
    }

    const parsedScoreNumber = Number(rawScoreText);
    if (Number.isNaN(parsedScoreNumber) || !Number.isFinite(parsedScoreNumber)) {
      throw new Error(`Skor logika "${rawScoreText}" bukan angka yang valid.`);
    }

    if (!Number.isInteger(parsedScoreNumber)) {
      throw new Error(`Skor logika (${rawScoreText}) harus berupa bilangan bulat (integer).`);
    }

    if (parsedScoreNumber < 1 || parsedScoreNumber > 100) {
      throw new Error(
        `Skor logika (${parsedScoreNumber}) di luar batas domain. Masukkan nilai antara 1 hingga 100.`
      );
    }

    return {
      ticket_code: normalizedTicket,
      delay_minutes: parsedDelayMinutes,
      excuse_text: normalizedExcuseText,
      logic_score: parsedScoreNumber,
    };
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Terjadi kesalahan tak terduga saat memproses catatan alasan.');
  }
}

/**
 * Menghitung rata-rata durasi keterlambatan (dalam menit) dari daftar catatan.
 *
 * Dilindungi dengan `try / catch` dan penjagaan daftar kosong agar aman dari
 * pembagian dengan nol (`0 / 0 = NaN`). Mengembalikan `0` apabila daftar kosong
 * atau tidak valid.
 *
 * @param entries - Daftar catatan `ExcuseEntry` yang akan dihitung rata-ratanya.
 * @returns Rata-rata menit keterlambatan yang dibulatkan 1 desimal, atau `0` jika daftar kosong.
 */
export function calculateAverageDelay(entries: ExcuseEntry[]): number {
  try {
    if (!Array.isArray(entries) || entries.length === 0) {
      return 0;
    }

    let totalMinutes = 0;
    let validCount = 0;

    for (let i = 0; i < entries.length; i += 1) {
      const entry = entries[i];
      if (
        entry &&
        typeof entry.delay_minutes === 'number' &&
        Number.isFinite(entry.delay_minutes) &&
        entry.delay_minutes > 0
      ) {
        totalMinutes += entry.delay_minutes;
        validCount += 1;
      }
    }

    if (validCount === 0) {
      return 0;
    }

    const average = totalMinutes / validCount;
    return Math.round(average * 10) / 10;
  } catch {
    return 0;
  }
}
