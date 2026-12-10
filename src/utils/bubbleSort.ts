import { ExcuseEntry, SortOrder } from '../types/excuse';

/**
 * Modul Algoritma Bubble Sort (Konsep UTS #3).
 * Mengimplementasikan pengurutan eksplisit tanpa mutasi array asli dan dengan early-exit flag.
 */

/**
 * Mengurutkan daftar catatan alasan berdasarkan `logic_score` menggunakan algoritma **Bubble Sort**.
 *
 * Karakteristik implementasi:
 * - Membandingkan elemen bersebelahan `current_index` dan `current_index + 1` secara eksplisit
 *   (tidak menggunakan `Array.prototype.sort`).
 * - Menggunakan flag `isSwapped` untuk menghentikan iterasi lebih awal (*early exit*) jika
 *   dalam satu lintasan penuh tidak terjadi pertukaran.
 * - Tidak memutasi array asli (`entries`); bekerja pada salinan baru (*shallow copy*).
 *
 * @param entries - Daftar catatan `ExcuseEntry` yang akan diurutkan.
 * @param order - Mode pengurutan: `'asc'` (tidak masuk akal -> logis) atau `'desc'` (logis -> klise). Default `'desc'`.
 * @returns Array baru berisi salinan catatan yang sudah terurut sesuai `order`.
 * @throws {Error} Jika parameter `entries` bukan berupa array.
 */
export function sortExcusesByLogic(
  entries: ExcuseEntry[],
  order: SortOrder = 'desc'
): ExcuseEntry[] {
  if (!Array.isArray(entries)) {
    throw new Error('Daftar catatan untuk pengurutan harus berupa array.');
  }

  // Salin array asli agar tidak terjadi mutasi data sumber
  const sortedCopy: ExcuseEntry[] = entries.map((item) => ({ ...item }));
  const totalItems = sortedCopy.length;

  if (totalItems <= 1) {
    return sortedCopy;
  }

  for (let pass = 0; pass < totalItems - 1; pass += 1) {
    let isSwapped = false;

    for (let current_index = 0; current_index < totalItems - 1 - pass; current_index += 1) {
      const currentItem = sortedCopy[current_index];
      const nextItem = sortedCopy[current_index + 1];

      const shouldSwap =
        order === 'asc'
          ? currentItem.logic_score > nextItem.logic_score
          : currentItem.logic_score < nextItem.logic_score;

      if (shouldSwap) {
        sortedCopy[current_index] = nextItem;
        sortedCopy[current_index + 1] = currentItem;
        isSwapped = true;
      }
    }

    // Early exit: jika tidak ada pertukaran dalam satu lintasan, array sudah terurut
    if (!isSwapped) {
      break;
    }
  }

  return sortedCopy;
}
