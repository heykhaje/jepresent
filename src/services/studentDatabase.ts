/**
 * Layanan Database Mahasiswa Terdaftar (Lookup NIM -> Nama & Program Studi).
 * Berisi 29 mahasiswa yang diizinkan login menggunakan QR Code / NIM.
 */

export interface StudentRecord {
  nim: string;
  name: string;
  program: string;
  faculty: string;
}

const DEFAULT_PROGRAM = 'Teknik Informatika';
const DEFAULT_FACULTY = 'Fakultas Ilmu Komputer';

/**
 * Daftar 29 mahasiswa terdaftar berdasarkan NIM.
 * Saat QR Code / Barcode KTM di-scan, aplikasi mencocokkan NIM dengan daftar ini
 * dan otomatis menampilkan nama mahasiswa yang bersangkutan.
 */
export const STUDENT_DATABASE: Record<string, StudentRecord> = {
  '251011400109': { nim: '251011400109', name: 'Arya Putra Sadewa', program: DEFAULT_PROGRAM, faculty: DEFAULT_FACULTY },
  '251011401560': { nim: '251011401560', name: 'Muhammad Sulta Hafiz', program: DEFAULT_PROGRAM, faculty: DEFAULT_FACULTY },
  '251011400095': { nim: '251011400095', name: 'Ahmad Rifaldo', program: DEFAULT_PROGRAM, faculty: DEFAULT_FACULTY },
  '251011401267': { nim: '251011401267', name: 'Rohmat Fajaruddin', program: DEFAULT_PROGRAM, faculty: DEFAULT_FACULTY },
  '251011400106': { nim: '251011400106', name: 'Gerry Yan', program: DEFAULT_PROGRAM, faculty: DEFAULT_FACULTY },
  '251011400118': { nim: '251011400118', name: 'Ulul Azmi', program: DEFAULT_PROGRAM, faculty: DEFAULT_FACULTY },
  '251011401274': { nim: '251011401274', name: 'Damar Alamsyah', program: DEFAULT_PROGRAM, faculty: DEFAULT_FACULTY },
  '251011400124': { nim: '251011400124', name: 'Adji Prasetyo', program: DEFAULT_PROGRAM, faculty: DEFAULT_FACULTY },
  '251011400120': { nim: '251011400120', name: 'Aisyah Alya Khumaira', program: DEFAULT_PROGRAM, faculty: DEFAULT_FACULTY },
  '251011400145': { nim: '251011400145', name: 'Tiara Ajeng Rachmawati Andryana', program: DEFAULT_PROGRAM, faculty: DEFAULT_FACULTY },
  '251011400108': { nim: '251011400108', name: 'Muhammad Alamsyah', program: DEFAULT_PROGRAM, faculty: DEFAULT_FACULTY },
  '251011401986': { nim: '251011401986', name: 'Arjuna Islami Putra', program: DEFAULT_PROGRAM, faculty: DEFAULT_FACULTY },
  '251011400130': { nim: '251011400130', name: 'Rakan Daffa Syadat', program: DEFAULT_PROGRAM, faculty: DEFAULT_FACULTY },
  '251011401276': { nim: '251011401276', name: 'Muhammad Rizqi Pratama', program: DEFAULT_PROGRAM, faculty: DEFAULT_FACULTY },
  '251011401687': { nim: '251011401687', name: 'Muhamad Fadel Annasyeh', program: DEFAULT_PROGRAM, faculty: DEFAULT_FACULTY },
  '221011403065': { nim: '221011403065', name: 'Affan Shuja', program: DEFAULT_PROGRAM, faculty: DEFAULT_FACULTY },
  '251011400133': { nim: '251011400133', name: 'Satrio Pambudi Sadewo', program: DEFAULT_PROGRAM, faculty: DEFAULT_FACULTY },
  '251011401268': { nim: '251011401268', name: 'Jaysen Syahputra Tibgsantoso', program: DEFAULT_PROGRAM, faculty: DEFAULT_FACULTY },
  '251011402533': { nim: '251011402533', name: 'Wikall Yurendy Pratama', program: DEFAULT_PROGRAM, faculty: DEFAULT_FACULTY },
  '251011400104': { nim: '251011400104', name: 'Kelvin Almustawa', program: DEFAULT_PROGRAM, faculty: DEFAULT_FACULTY },
  '251011401266': { nim: '251011401266', name: 'Nesya Lestari Handayani', program: DEFAULT_PROGRAM, faculty: DEFAULT_FACULTY },
  '251011400119': { nim: '251011400119', name: 'Ani Geatri', program: DEFAULT_PROGRAM, faculty: DEFAULT_FACULTY },
  '251011400245': { nim: '251011400245', name: 'Muhammad Afriansyah', program: DEFAULT_PROGRAM, faculty: DEFAULT_FACULTY },
  '251011401575': { nim: '251011401575', name: 'Muhamad Tirta Febi Fadilah', program: DEFAULT_PROGRAM, faculty: DEFAULT_FACULTY },
  '251011401402': { nim: '251011401402', name: 'Tiara', program: DEFAULT_PROGRAM, faculty: DEFAULT_FACULTY },
  '251011402050': { nim: '251011402050', name: 'Maya Evi Apriliya', program: DEFAULT_PROGRAM, faculty: DEFAULT_FACULTY },
  '251011400135': { nim: '251011400135', name: 'Eri Java Aryanto', program: DEFAULT_PROGRAM, faculty: DEFAULT_FACULTY },
  '251011401406': { nim: '251011401406', name: 'Muhamad Az Zahari', program: DEFAULT_PROGRAM, faculty: DEFAULT_FACULTY },
  '251011400701': { nim: '251011400701', name: 'Arjuna Zaidan Zidna Fann', program: DEFAULT_PROGRAM, faculty: DEFAULT_FACULTY },
};

/**
 * Mencari data mahasiswa terdaftar berdasarkan NIM (dari input manual atau hasil scan QR Code).
 *
 * @param nim - Nomor Induk Mahasiswa (6–15 digit).
 * @returns Data `StudentRecord` jika terdaftar, atau `null` jika tidak ditemukan.
 */
export function lookupStudentByNim(nim: string): StudentRecord | null {
  const cleanNim = nim.trim();
  return STUDENT_DATABASE[cleanNim] ?? null;
}
