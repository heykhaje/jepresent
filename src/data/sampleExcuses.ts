import { DemoTestCase, ExcuseEntry, RawExcuseInput } from '../types/excuse';
import { analyzeExcuseWithAI, parseExcuseEntry } from '../utils';

/**
 * Kumpulan input valid awal (skor dihitung otomatis oleh AI Analyzer).
 */
export const VALID_SAMPLE_INPUTS: Omit<RawExcuseInput, 'logic_score_input'>[] = [
  {
    ticket_code: 'ALSN-KLS-01',
    duration_input: '25m',
    excuse_text: 'Ban motor bocor di jalan menuju kampus depan halte',
  },
  {
    ticket_code: 'ALSN-RPT-02',
    duration_input: '15m',
    excuse_text: 'Macet total karena perbaikan jalan protokol',
  },
  {
    ticket_code: 'ALSN-JNJ-03',
    duration_input: '45m',
    excuse_text: 'Ketiduran karena alarm HP tidak berbunyi',
  },
  {
    ticket_code: 'ALSN-KLS-04',
    duration_input: '60m',
    excuse_text: 'Kucing peliharaan sembunyi membawa kunci motor',
  },
  {
    ticket_code: 'ALSN-RPT-05',
    duration_input: '10m',
    excuse_text: 'Menunggu hujan deras reda di halte depan stasiun',
  },
];

/**
 * Mengembalikan array `ExcuseEntry` valid dengan skor akurasi otomatis dari AI.
 */
export function buildSampleExcuses(): ExcuseEntry[] {
  const sampleTimes = ['07:45', '08:10', '09:05', '10:20', '13:15'];
  return VALID_SAMPLE_INPUTS.map((raw, index) => {
    const minutes = Number.parseInt(raw.duration_input.slice(0, -1), 10) || 15;
    const aiResult = analyzeExcuseWithAI(raw.excuse_text, minutes);
    const entry = parseExcuseEntry({
      ...raw,
      logic_score_input: aiResult.score,
    });
    return {
      ...entry,
      ai_reasoning: aiResult.reasoning,
      created_at: sampleTimes[index % sampleTimes.length],
    };
  });
}

/**
 * Kasus uji demonstrasi UTS (gabungan kasus valid & kasus error untuk menguji Regex dan try/catch).
 */
export const UTS_DEMO_CASES: DemoTestCase[] = [
  {
    label: 'Valid: ALSN-KLS-09',
    description: 'Format tiket & durasi 20m valid; AI menilai otomatis.',
    isExpectedError: false,
    input: {
      ticket_code: 'ALSN-KLS-09',
      duration_input: '20m',
      excuse_text: 'Kereta komuter KRL mengalami gangguan sinyal di stasiun',
    },
  },
  {
    label: 'Error: Tiket Salah',
    description: 'Kode tiket "TIKET-123" gagal Regex ^ALSN-[A-Z]{3}-\\d{2}$.',
    isExpectedError: true,
    input: {
      ticket_code: 'TIKET-123',
      duration_input: '15m',
      excuse_text: 'Terjebak lampu merah di perempatan',
    },
  },
  {
    label: 'Error: Durasi "-15m"',
    description: 'Durasi negatif "-15m" ditolak Regex ^\\d{1,3}m$.',
    isExpectedError: true,
    input: {
      ticket_code: 'ALSN-RPT-07',
      duration_input: '-15m',
      excuse_text: 'Salah jadwal rapat',
    },
  },
  {
    label: 'Error: Durasi "120"',
    description: 'Tanpa akhiran huruf kecil "m" ditolak Regex.',
    isExpectedError: true,
    input: {
      ticket_code: 'ALSN-JNJ-08',
      duration_input: '120',
      excuse_text: 'Menunggu ojek online di depan gang',
    },
  },
  {
    label: 'Error: Alasan Kosong',
    description: 'Alasan kosong setelah .trim() memicu Exception domain.',
    isExpectedError: true,
    input: {
      ticket_code: 'ALSN-KLS-11',
      duration_input: '10m',
      excuse_text: '   ',
    },
  },
];
