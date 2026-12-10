import { ExcuseEntry, ExcuseReportSummary } from '../types/excuse';
import { calculateAverageDelay } from './excuseParser';

/**
 * Modul Formatting & Ringkasan Laporan (Konsep UTS #4).
 * Merangkum statistik keterlambatan dan memformat daftar catatan secara rapi.
 */

/**
 * Mengembalikan label kategori tingkat kelogisan berdasarkan skor `1–100`.
 *
 * @param score - Skor kelogisan (1–100).
 * @returns Label deskriptif kategori kelogisan.
 */
export function getLogicTierLabel(score: number): string {
  if (score >= 80) {
    return 'Sangat Logis';
  }
  if (score >= 55) {
    return 'Cukup Masuk Akal';
  }
  if (score >= 30) {
    return 'Meragukan';
  }
  return 'Sangat Klise';
}

/**
 * Merangkum statistik keterlambatan (jumlah entri, rata-rata keterlambatan,
 * skor tertinggi & terendah) serta memformat daftar entri menjadi laporan terstruktur.
 *
 * Aman dipanggil saat daftar catatan kosong (mengembalikan statistik nol dan pesan kosong yang rapi).
 *
 * @param entries - Daftar catatan `ExcuseEntry` yang akan dirangkum.
 * @returns Objek `ExcuseReportSummary` berisi metrik statistik, baris terformat, dan teks laporan lengkap.
 * @throws {Error} Jika parameter `entries` bukan berupa array.
 */
export function formatExcuseReport(entries: ExcuseEntry[]): ExcuseReportSummary {
  if (!Array.isArray(entries)) {
    throw new Error('Parameter entries untuk formatExcuseReport harus berupa array.');
  }

  const totalEntries = entries.length;
  const averageDelayMinutes = calculateAverageDelay(entries);

  if (totalEntries === 0) {
    return {
      totalEntries: 0,
      averageDelayMinutes: 0,
      highestLogicScore: null,
      lowestLogicScore: null,
      formattedEntries: [],
      reportText: [
        '=== LAPORAN RINGKASAN jePresent ===',
        'Total Catatan       : 0 entri',
        'Rata-rata Telat     : 0 menit',
        'Skor Tertinggi      : -',
        'Skor Terendah       : -',
        '-----------------------------------',
        'Belum ada catatan alasan keterlambatan.',
      ].join('\n'),
    };
  }

  let highestLogicScore = entries[0].logic_score;
  let lowestLogicScore = entries[0].logic_score;

  const formattedEntries: string[] = entries.map((entry, index) => {
    if (entry.logic_score > highestLogicScore) {
      highestLogicScore = entry.logic_score;
    }
    if (entry.logic_score < lowestLogicScore) {
      lowestLogicScore = entry.logic_score;
    }

    const tierLabel = getLogicTierLabel(entry.logic_score);
    return `${index + 1}. [${entry.ticket_code}] (${entry.delay_minutes}m) | Skor: ${entry.logic_score}/100 (${tierLabel}) — ${entry.excuse_text}`;
  });

  const reportText = [
    '=== LAPORAN RINGKASAN jePresent ===',
    `Total Catatan       : ${totalEntries} entri`,
    `Rata-rata Telat     : ${averageDelayMinutes} menit`,
    `Skor Tertinggi      : ${highestLogicScore}/100`,
    `Skor Terendah       : ${lowestLogicScore}/100`,
    '-----------------------------------',
    ...formattedEntries,
  ].join('\n');

  return {
    totalEntries,
    averageDelayMinutes,
    highestLogicScore,
    lowestLogicScore,
    formattedEntries,
    reportText,
  };
}
