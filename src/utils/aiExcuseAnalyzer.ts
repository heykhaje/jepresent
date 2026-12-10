import { AIAnalysisResult } from '../types/excuse';
import { getLogicTierLabel } from './reportFormatter';

/**
 * Modul AI Analyzer (DeepSeek API + Offline Heuristic Fallback).
 * Menghitung persentase akurasi/kelogisan alasan keterlambatan secara otomatis
 * (1–100%, read-only, tidak dapat diubah oleh mahasiswa).
 */

const DEEPSEEK_API_URL = 'https://api.deepseek.com/chat/completions';

interface KeywordSignal {
  pattern: RegExp;
  delta: number;
  reason: string;
}

const HIGH_CREDIBILITY_SIGNALS: KeywordSignal[] = [
  {
    pattern: /\b(rumah sakit|igd|klinik|dokter|sakit|demam|rawat|kecelakaan|tabrakan)\b/i,
    delta: 26,
    reason: 'Faktor medis/darurat terdeteksi',
  },
  {
    pattern: /\b(ban\s+(?:motor|mobil)?\s*bocor|pecah\s+ban|mogok|bensin\s+habis|rantai\s+putus|bengkel)\b/i,
    delta: 22,
    reason: 'Kendala teknis kendaraan spesifik',
  },
  {
    pattern: /\b(kereta|krl|transjakarta|bus|angkot|gangguan sinyal|ojol|ojek)\b/i,
    delta: 18,
    reason: 'Faktor transportasi umum di luar kendali',
  },
  {
    pattern: /\b(hujan|banjir|genangan|pohon tumbang|mati lampu|listrik padam)\b/i,
    delta: 16,
    reason: 'Faktor cuaca/infrastruktur',
  },
  {
    pattern: /\b(macet|perbaikan jalan|pengalihan arus|demo|lampu merah)\b/i,
    delta: 12,
    reason: 'Kepadatan lalu lintas wajar',
  },
  {
    pattern: /\b(foto|bukti|surat|struk|nota|halte|stasiun|jl\.|jalan)\b/i,
    delta: 8,
    reason: 'Detail lokasi/bukti pendukung jelas',
  },
];

const LOW_CREDIBILITY_SIGNALS: KeywordSignal[] = [
  {
    pattern: /\b(ketiduran|bangun kesiangan|alarm|ngantuk|begadang)\b/i,
    delta: -28,
    reason: 'Pola kelalaian manajemen waktu (alarm/tidur)',
  },
  {
    pattern: /\b(kucing|anjing|hewan|alien|hantu|mimpi|santet)\b/i,
    delta: -35,
    reason: 'Alasan tidak lazim / sulit diverifikasi',
  },
  {
    pattern: /\b(mager|malas|lupa|ga tau|gak tau|pokoknya|terserah|main game|push rank)\b/i,
    delta: -38,
    reason: 'Indikasi kurangnya urgensi atau kejelasan',
  },
  {
    pattern: /\b(macet banget|sibuk|urusan|macet aja)\b/i,
    delta: -8,
    reason: 'Kalimat terlalu umum tanpa konteks lokasi',
  },
];

/**
 * Evaluasi cepat lokal (digunakan untuk pratinjau langsung & fallback jika offline).
 */
export function analyzeExcuseWithAI(
  excuseText: string,
  delayMinutes: number
): AIAnalysisResult {
  const cleaned = (excuseText ?? '').trim();
  if (cleaned.length === 0) {
    return {
      score: 1,
      reasoning: 'Alasan kosong tidak dapat dianalisis.',
      verdict: 'Sangat Klise',
    };
  }

  let score = 58;
  const reasons: string[] = [];

  for (const signal of HIGH_CREDIBILITY_SIGNALS) {
    if (signal.pattern.test(cleaned)) {
      score += signal.delta;
      reasons.push(signal.reason);
    }
  }

  for (const signal of LOW_CREDIBILITY_SIGNALS) {
    if (signal.pattern.test(cleaned)) {
      score += signal.delta;
      reasons.push(signal.reason);
    }
  }

  const wordCount = cleaned.split(/\s+/).filter(Boolean).length;
  if (wordCount >= 6) {
    score += 7;
  } else if (wordCount <= 2) {
    score -= 14;
    reasons.push('Penjelasan terlalu singkat');
  }

  if (delayMinutes > 90 && score < 70) {
    score -= 10;
    reasons.push('Durasi > 90 menit kurang seimbang dengan alasan');
  } else if (delayMinutes <= 15 && score >= 55) {
    score += 5;
  }

  const finalScore = Math.max(1, Math.min(100, Math.round(score)));
  const tier = getLogicTierLabel(finalScore) as AIAnalysisResult['verdict'];

  const summaryReason =
    reasons.length > 0
      ? reasons.slice(0, 2).join(' · ')
      : 'Evaluasi konteks standar berdasarkan panjang & kejelasan alasan';

  return {
    score: finalScore,
    reasoning: summaryReason,
    verdict: tier,
  };
}

/**
 * Mengevaluasi alasan keterlambatan menggunakan DeepSeek API (`deepseek-chat`).
 * Jika API key tidak tersedia atau koneksi gagal, otomatis fallback ke `analyzeExcuseWithAI`.
 */
export async function analyzeExcuseWithDeepSeek(
  excuseText: string,
  delayMinutes: number
): Promise<AIAnalysisResult> {
  const apiKey = process.env.EXPO_PUBLIC_DEEPSEEK_API_KEY;
  if (!apiKey) {
    return analyzeExcuseWithAI(excuseText, delayMinutes);
  }

  try {
    const response = await fetch(DEEPSEEK_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        temperature: 0.2,
        max_tokens: 120,
        messages: [
          {
            role: 'system',
            content:
              'Kamu adalah evaluator kelogisan alasan keterlambatan mahasiswa. Jawab HANYA dalam format JSON valid: {"score": <integer 1-100>, "reasoning": "<1 kalimat singkat bahasa Indonesia>"}.',
          },
          {
            role: 'user',
            content: `Durasi telat: ${delayMinutes} menit. Alasan: "${excuseText.trim()}"`,
          },
        ],
      }),
    });

    if (!response.ok) {
      return analyzeExcuseWithAI(excuseText, delayMinutes);
    }

    const data = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const rawContent = data.choices?.[0]?.message?.content?.trim() ?? '';
    const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return analyzeExcuseWithAI(excuseText, delayMinutes);
    }

    const parsed = JSON.parse(jsonMatch[0]) as {
      score?: number;
      reasoning?: string;
    };

    if (typeof parsed.score !== 'number' || Number.isNaN(parsed.score)) {
      return analyzeExcuseWithAI(excuseText, delayMinutes);
    }

    const clampedScore = Math.max(1, Math.min(100, Math.round(parsed.score)));
    return {
      score: clampedScore,
      reasoning:
        typeof parsed.reasoning === 'string' && parsed.reasoning.trim().length > 0
          ? parsed.reasoning.trim()
          : 'Dinilai oleh DeepSeek AI',
      verdict: getLogicTierLabel(clampedScore) as AIAnalysisResult['verdict'],
    };
  } catch {
    return analyzeExcuseWithAI(excuseText, delayMinutes);
  }
}
