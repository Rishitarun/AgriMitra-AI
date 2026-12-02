import { getLanguageMeta, normalizeLanguage } from '../i18n/languages.ts';
import { callGeminiWithResilience, getAiClient } from './geminiService.ts';
import { getAnalyticsFallbackSummary } from './i18nFallbacks.ts';

export interface AnalyticsStatsInput {
  totalReportsAnalyzed: number;
  dateRangeStart: string;
  dateRangeEnd: string;
  byCategory: Array<{ category: string; count: number }>;
  byDistrict: Array<{ district: string; count: number }>;
  byCrop: Array<{ crop: string; count: number }>;
  topDiseases: Array<{ disease: string; count: number }>;
  topPests: Array<{ pest: string; count: number }>;
  commonQuestions: Array<{ category: string; question: string }>;
}

export async function generateAiAnalyticsSummary(stats: AnalyticsStatsInput, langInput: unknown = 'kn') {
  const lang = normalizeLanguage(langInput, 'kn');
  const meta = getLanguageMeta(lang);
  const ai = getAiClient();

  if (ai) {
    try {
      const prompt = `You are an agricultural data analyst for Karnataka's AgriMitra AI Admin Console.
Analyze ONLY the following real database statistics. NEVER invent numbers, districts, or crops not present in this JSON:
${JSON.stringify(stats, null, 2)}

Mandatory Output Language: ${meta.geminiLabel} using ${meta.scriptName}.
Write every single word, district label, crop name, category name, bullet point, and disclaimer strictly in ${meta.geminiLabel}. Do NOT write English sentences when a non-English language is requested.

Write a concise 3-4 bullet point observation summary highlighting:
1. Prominent crop/disease clusters by district.
2. Water shortage or pest hotspots present in the data.
3. Common farmer question themes.
End with a clear note in ${meta.geminiLabel} stating that these are AI-generated observations from submitted reports, not verified field diagnoses.`;

      const response = await callGeminiWithResilience(
        ai,
        (model) => ({
          model,
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
        }),
        10000
      );

      if (response.text) {
        return {
          summary: response.text,
          generatedBy: 'gemini',
          isObservationOnly: true,
        };
      }
    } catch {
      // Quietly fall back to deterministic database-derived summary on quota/network issues
    }
  }

  return getAnalyticsFallbackSummary(stats, lang);
}
