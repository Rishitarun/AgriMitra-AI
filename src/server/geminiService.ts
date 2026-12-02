import { GoogleGenAI } from '@google/genai';
import { getLanguageMeta, normalizeLanguage, type Language } from '../i18n/languages.ts';
import {
  getAgronomicFallback,
  getCropsFallback,
  getFertilizerAIFallback,
  getSoilVisualFallback,
  getWaterFallback,
  getYieldFallback,
} from './i18nFallbacks.ts';

// Initialize server-side Gemini client
const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.startsWith('MY_')) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

const PRIMARY_MODEL = 'gemini-4-hydrogen';
const BACKUP_MODEL = 'gemini-3.1-flash-lite';
const TTS_MODEL_NAME = 'gemini-3.8-flash-lite-tts';

const modelCooldownUntil: Record<string, number> = {};
const summaryCache = new Map<string, { expiresAt: number; value: any }>();

export function isQuotaOrRateLimitError(err: any): boolean {
  const status = err?.status ?? err?.code;
  const msg = String(err?.message || '').toUpperCase();
  return (
    status === 429 ||
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('QUOTA') ||
    msg.includes('RATE LIMIT')
  );
}

export function isAuthOrKeyError(err: any): boolean {
  const status = err?.status ?? err?.code;
  const msg = String(err?.message || '').toUpperCase();
  return (
    status === 400 ||
    status === 403 ||
    msg.includes('API_KEY_INVALID') ||
    msg.includes('PERMISSION_DENIED') ||
    msg.includes('API KEY NOT VALID')
  );
}

function isTransientError(err: any): boolean {
  const status = err?.status ?? err?.code;
  const msg = String(err?.message || '').toUpperCase();
  return (
    status === 500 ||
    status === 502 ||
    status === 503 ||
    status === 504 ||
    msg.includes('TIMEOUT') ||
    msg.includes('ECONNRESET') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('FETCH FAILED')
  );
}

function markModelCooldown(model: string, durationMs = 15 * 60 * 1000) {
  modelCooldownUntil[model] = Date.now() + durationMs;
}

function isModelInCooldown(model: string): boolean {
  const until = modelCooldownUntil[model] || 0;
  if (Date.now() >= until) {
    delete modelCooldownUntil[model];
    return false;
  }
  return true;
}

export async function callGeminiWithResilience(
  ai: GoogleGenAI,
  buildRequest: (model: string) => any,
  timeoutMs = 15000
): Promise<any> {
  const candidateModels = [PRIMARY_MODEL, BACKUP_MODEL].filter((m) => !isModelInCooldown(m));
  if (candidateModels.length === 0) {
    throw new Error('GEMINI_QUOTA_EXCEEDED');
  }

  let lastError: any = null;
  for (const model of candidateModels) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Gemini request timeout')), timeoutMs)
        );
        const call = ai.models.generateContent(buildRequest(model));
        return await Promise.race([call, timeoutPromise]);
      } catch (err: any) {
        lastError = err;
        if (isQuotaOrRateLimitError(err)) {
          markModelCooldown(model);
          break; // Switch to next candidate model immediately without spamming retries/logs
        }
        if (isAuthOrKeyError(err)) {
          throw err;
        }
        if (attempt === 0 && isTransientError(err)) {
          await new Promise((r) => setTimeout(r, 450));
          continue;
        }
        break;
      }
    }
  }

  if (isQuotaOrRateLimitError(lastError) || String(lastError?.message) === 'GEMINI_QUOTA_EXCEEDED') {
    throw new Error('GEMINI_QUOTA_EXCEEDED');
  }
  throw lastError || new Error('Gemini request failed');
}

export function cleanJsonResponse(rawText?: string): any {
  const cleaned = String(rawText || '{}')
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  return JSON.parse(cleaned || '{}');
}

export { getAiClient };

function languageDirective(lang: Language): string {
  const meta = getLanguageMeta(lang);
  if (lang === 'en') {
    return 'Mandatory Output Language: Clear, practical Indian agricultural English.';
  }
  return `Mandatory Output Language: ${meta.geminiLabel} written in ${meta.scriptName}. Every human-readable field, description, list item, crop name, symptom, and instruction MUST be strictly in ${meta.geminiLabel}. Only keep JSON keys in English, standard chemical formulas/dosage units (NPK, pH, EC, ml/L, g/L, kg/acre), or Latin species names in parentheses where essential. Do NOT write English explanations.`;
}

function wrapPcmInWavHeader(pcmBuffer: Buffer, sampleRate = 24000, channels = 1, bitsPerSample = 16): Buffer {
  const byteRate = (sampleRate * channels * bitsPerSample) / 8;
  const blockAlign = (channels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcmBuffer.length, 40);
  return Buffer.concat([header, pcmBuffer]);
}

function cleanTextForSpeech(rawText: string): string {
  return String(rawText || '')
    .replace(/[*_`#>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 1800);
}

export async function generateSpeechAudio(text: string, langInput: unknown = 'kn') {
  const lang = normalizeLanguage(langInput, 'kn');
  const meta = getLanguageMeta(lang);
  const cleanedText = cleanTextForSpeech(text);
  if (!cleanedText) {
    return { error: 'EMPTY_TEXT', message: 'Text is required for speech generation.' };
  }

  const ai = getAiClient();
  if (!ai) {
    return { error: 'TTS_UNAVAILABLE', message: 'Gemini TTS service is not configured.' };
  }

  try {
    let response: any;
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Gemini TTS timeout')), 15000)
    );

    try {
      const ttsCall = ai.models.generateContent({
        model: TTS_MODEL_NAME,
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: cleanedText,
                speechMetadata: {
                  style: `${meta.voicePromptHint} Speak clearly, calmly, and warmly for a farmer.`,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });
      response = await Promise.race([ttsCall, timeoutPromise]);
    } catch (primaryErr: any) {
      const errMsg = String(primaryErr?.message || '');
      if (errMsg.includes('INVALID_ARGUMENT') || errMsg.includes('Unknown name')) {
        const fallbackCall = ai.models.generateContent({
          model: TTS_MODEL_NAME,
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `${meta.voicePromptHint}\n\n${cleanedText}`,
                },
              ],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
          },
        });
        response = await Promise.race([fallbackCall, timeoutPromise]);
      } else {
        throw primaryErr;
      }
    }

    const inlineData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    const rawBase64 = inlineData?.data;
    if (!rawBase64) {
      return { error: 'TTS_EMPTY_AUDIO', message: 'No audio returned by speech model.' };
    }

    const buf = Buffer.from(rawBase64, 'base64');
    const hasRiffHeader = buf.length >= 4 && buf.subarray(0, 4).toString('ascii') === 'RIFF';
    const mime = String(inlineData?.mimeType || '').toLowerCase();
    const wavBuffer = hasRiffHeader || mime.includes('wav') ? buf : wrapPcmInWavHeader(buf);

    return {
      audioBase64: wavBuffer.toString('base64'),
      mimeType: 'audio/wav',
      lang,
    };
  } catch (error: any) {
    if (isQuotaOrRateLimitError(error)) {
      return {
        error: 'TTS_QUOTA_EXCEEDED',
        message: 'Daily Gemini speech quota exceeded. Please try again later or select a billing-enabled API key in Settings > Secrets.',
      };
    }
    return {
      error: 'TTS_FAILED',
      message: 'Speech synthesis is temporarily unavailable.',
    };
  }
}

export async function detectPlantDisease(
  imageBase64: string,
  mimeType: string,
  userNotes?: string,
  langInput: unknown = 'kn'
) {
  const lang = normalizeLanguage(langInput, 'kn');
  const cleanBase64 = String(imageBase64 || '').replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '').trim();
  if (!cleanBase64) {
    return {
      error: 'INVALID_IMAGE',
      message: 'Please capture or upload a clear crop photograph before analyzing.',
    };
  }
  const ai = getAiClient();
  if (!ai) {
    return {
      error: 'GEMINI_API_KEY_NOT_CONFIGURED',
      message: 'Gemini AI vision service is not configured on the server.',
    };
  }

  const prompt = `You are an expert plant pathologist and agronomist specializing in Indian and Karnataka crops (such as Tomato, Ragi, Paddy, Maize, Sugarcane, Cotton, Arecanut, Chilli, Groundnut, etc.).
Analyze this crop leaf/plant photograph carefully.
User notes: "${userNotes || 'None'}".
${languageDirective(lang)}

Respond strictly in valid JSON matching this schema:
{
  "cropName": "Identified crop name in the target language",
  "conditionType": "MUST be exact enum in English: 'Fungal Disease' | 'Bacterial Disease' | 'Viral / Pest Infestation' | 'Nutrient Deficiency' | 'Healthy' | 'Unclear'",
  "detectedDisease": "Specific disease, pest, nutrient deficiency, or healthy status in the target language",
  "confidenceLevel": "e.g. 92%",
  "uncertaintyNote": "Honest confidence/limitation note in target language (e.g. lab microscopy or KVK check needed if spots overlap)",
  "nutrientDeficiency": "Observed Nitrogen/Potassium/Magnesium/Iron deficiency in target language, or 'None observed' in target language",
  "pestInfestation": "Observed insect/vector damage in target language, or 'None observed' in target language",
  "pesticideNeeded": true,
  "diseaseDescription": "Clear explanation in simple farmer-friendly language",
  "symptoms": ["Symptom 1", "Symptom 2", "Symptom 3"],
  "possibleCauses": ["Cause 1", "Cause 2", "Cause 3"],
  "recommendedTreatment": [
    "Biological / Organic practice with dosage",
    "Cultural management step",
    "Targeted active ingredient guidance ONLY if needed (no pesticide if Healthy or pure Nutrient Deficiency)"
  ],
  "chemicalPrecautions": [
    "Safe label usage, PPE, and Pre-Harvest Interval (PHI) warning in target language"
  ],
  "preventiveMeasures": [
    "Preventive step 1",
    "Preventive step 2",
    "Preventive step 3"
  ],
  "furtherInstructions": "Field monitoring instructions for the next 7-14 days",
  "isClearImage": true
}

STRICT AGRONOMY RULES:
1. Distinguish carefully between Fungal Disease, Bacterial Disease, Viral / Pest Infestation, and Nutrient Deficiency.
2. NEVER recommend chemical pesticides for Healthy crops, Unclear images, or pure Nutrient Deficiencies (set "pesticideNeeded": false).
3. NEVER present fertilizers as a substitute for pesticides/fungicides on true infectious diseases.
4. For viral diseases, clarify that virus cannot be cured by fungicides—focus on vector control and roguing.
5. If the photo is blurry, out of focus, dark, or not a plant, set "isClearImage": false, "conditionType": "Unclear", "pesticideNeeded": false, and ask the farmer to upload a clear daylight photo.
6. Only suggest safe, India CIB&RC registered active ingredients with standard Indian field precautions.`;

  try {
    const imagePart = {
      inlineData: {
        mimeType: mimeType || 'image/jpeg',
        data: cleanBase64,
      },
    };

    const response = await callGeminiWithResilience(
      ai,
      (model) => ({
        model,
        contents: { parts: [imagePart, { text: prompt }] },
        config: {
          responseMimeType: 'application/json',
        },
      }),
      20000
    );

    const parsed = cleanJsonResponse(response.text);
    if (!parsed || !parsed.detectedDisease) {
      return {
        error: 'GEMINI_INVALID_RESPONSE',
        message: 'AI vision returned an incomplete diagnosis. Please retake a clear photo and try again.',
      };
    }
    return parsed;
  } catch (error: any) {
    if (error?.message === 'GEMINI_QUOTA_EXCEEDED' || isQuotaOrRateLimitError(error)) {
      return {
        error: 'GEMINI_QUOTA_EXCEEDED',
        message: 'Daily free-tier Gemini AI quota exceeded. Please retry later or select a billing-enabled API key in Settings > Secrets.',
      };
    }
    if (isAuthOrKeyError(error)) {
      return {
        error: 'GEMINI_API_KEY_INVALID',
        message: 'Gemini API key is invalid or lacks permission. Please verify your API key in Settings > Secrets.',
      };
    }
    return {
      error: 'GEMINI_ANALYSIS_FAILED',
      message: 'Unable to analyze the crop image right now. Please try again.',
    };
  }
}

export async function detectPest(imageBase64: string, mimeType: string, langInput: unknown = 'kn') {
  const lang = normalizeLanguage(langInput, 'kn');
  const cleanBase64 = String(imageBase64 || '').replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '').trim();
  if (!cleanBase64) {
    return {
      error: 'INVALID_IMAGE',
      message: 'Please capture or upload a clear pest photograph before analyzing.',
    };
  }
  const ai = getAiClient();
  if (!ai) {
    return {
      error: 'GEMINI_API_KEY_NOT_CONFIGURED',
      message: 'Gemini AI vision service is not configured on the server.',
    };
  }

  const prompt = `You are an expert agricultural entomologist for Indian farming.
Analyze this image to identify the insect, larva, or pest damage.
${languageDirective(lang)}

Respond strictly in valid JSON matching this schema:
{
  "pestName": "Common Name in the target language",
  "scientificName": "Latin scientific name",
  "confidenceLevel": "e.g. 94%",
  "damageDescription": "Detailed description of how this pest feeds and harms the crop",
  "affectedCrops": ["Crop 1", "Crop 2", "Crop 3"],
  "biologicalControl": ["Step 1", "Step 2", "Step 3"],
  "chemicalControl": ["Safe chemical control guidance with dosage"],
  "preventiveMeasures": ["Step 1", "Step 2", "Step 3"],
  "furtherInstructions": "Surveillance schedule and threshold advice"
}`;

  try {
    const response = await callGeminiWithResilience(
      ai,
      (model) => ({
        model,
        contents: {
          parts: [
            { inlineData: { mimeType: mimeType || 'image/jpeg', data: cleanBase64 } },
            { text: prompt },
          ],
        },
        config: { responseMimeType: 'application/json' },
      }),
      20000
    );
    const parsed = cleanJsonResponse(response.text);
    if (!parsed || !parsed.pestName) {
      return {
        error: 'GEMINI_INVALID_RESPONSE',
        message: 'AI vision could not identify the pest clearly. Please retake a close-up photo and try again.',
      };
    }
    return parsed;
  } catch (error: any) {
    if (error?.message === 'GEMINI_QUOTA_EXCEEDED' || isQuotaOrRateLimitError(error)) {
      return {
        error: 'GEMINI_QUOTA_EXCEEDED',
        message: 'Daily free-tier Gemini AI quota exceeded. Please retry later or select a billing-enabled API key in Settings > Secrets.',
      };
    }
    if (isAuthOrKeyError(error)) {
      return {
        error: 'GEMINI_API_KEY_INVALID',
        message: 'Gemini API key is invalid or lacks permission. Please verify your API key in Settings > Secrets.',
      };
    }
    return {
      error: 'GEMINI_ANALYSIS_FAILED',
      message: 'Unable to analyze the pest image right now. Please try again.',
    };
  }
}

export async function analyzeSoilVisual(imageBase64: string, mimeType: string, langInput: unknown = 'kn') {
  const lang = normalizeLanguage(langInput, 'kn');
  const ai = getAiClient();
  if (!ai) {
    return getSoilVisualFallback(lang);
  }

  const prompt = `You are an agricultural soil scientist.
Analyze this photograph of agricultural soil.
${languageDirective(lang)}

CRITICAL: Emphasize in the target language that visual inspection alone CANNOT measure chemical pH, Nitrogen, Phosphorus, Potassium (NPK) or micronutrients, and that an official laboratory soil test is always required.

Respond strictly in valid JSON matching this schema:
{
  "visibleTexture": "Soil texture classification in target language",
  "colorObservation": "Visual description of soil color and aggregate structure",
  "moistureState": "Moisture status description",
  "organicMatterClues": "Presence of organic matter or residue",
  "structuralAssessment": "Soil tilth, clod formation, aeration assessment",
  "visualObservation": "Comprehensive summary of the soil surface",
  "suggestedPreliminaryCrops": ["Crop 1", "Crop 2", "Crop 3"],
  "laboratoryTestGuidance": "Step-by-step guidance on collecting soil samples and sending them to KVK/RSK for Soil Health Card lab testing."
}`;

  try {
    const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z]+;base64,/, '');
    const response = await callGeminiWithResilience(ai, (model) => ({
      model,
      contents: {
        parts: [
          { inlineData: { mimeType: mimeType || 'image/jpeg', data: cleanBase64 } },
          { text: prompt },
        ],
      },
      config: { responseMimeType: 'application/json' },
    }));
    return cleanJsonResponse(response.text);
  } catch {
    return getSoilVisualFallback(lang);
  }
}

export async function monitorGrowth(
  imageBase64: string,
  mimeType: string,
  cropName: string,
  previousStage: string,
  langInput: unknown = 'kn'
) {
  const lang = normalizeLanguage(langInput, 'kn');
  const cleanBase64 = String(imageBase64 || '').replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '').trim();
  if (!cleanBase64) {
    return {
      error: 'INVALID_IMAGE',
      message: 'Please capture or upload a crop photograph before analyzing growth.',
    };
  }
  const ai = getAiClient();
  if (!ai) {
    return {
      error: 'GEMINI_API_KEY_NOT_CONFIGURED',
      message: 'Gemini AI vision service is not configured on the server.',
    };
  }

  const prompt = `You are a crop growth monitoring specialist.
Crop name: ${cropName || 'Farm crop'}.
Previous recorded stage: ${previousStage || 'Seedling'}.
Analyze this current crop picture.
${languageDirective(lang)}

Return JSON:
{
  "estimatedStage": "Growth stage in target language",
  "healthScore": 88,
  "canopyCoverage": "e.g. 75% canopy coverage in target language",
  "foliageVigor": "Description of leaf color, chlorosis presence or vigor",
  "visibleGrowthChanges": "Comparison and visible development milestones",
  "nutritionalIndicators": "Signs of nitrogen, iron, or magnesium status",
  "nextStageCareTips": ["Tip 1", "Tip 2", "Tip 3"]
}`;

  try {
    const response = await callGeminiWithResilience(
      ai,
      (model) => ({
        model,
        contents: {
          parts: [
            { inlineData: { mimeType: mimeType || 'image/jpeg', data: cleanBase64 } },
            { text: prompt },
          ],
        },
        config: { responseMimeType: 'application/json' },
      }),
      20000
    );
    const parsed = cleanJsonResponse(response.text);
    if (!parsed || !parsed.estimatedStage) {
      return {
        error: 'GEMINI_INVALID_RESPONSE',
        message: 'AI vision could not assess growth stage clearly. Please upload a clearer crop photo.',
      };
    }
    return parsed;
  } catch (error: any) {
    if (error?.message === 'GEMINI_QUOTA_EXCEEDED' || isQuotaOrRateLimitError(error)) {
      return {
        error: 'GEMINI_QUOTA_EXCEEDED',
        message: 'Daily free-tier Gemini AI quota exceeded. Please retry later or select a billing-enabled API key in Settings > Secrets.',
      };
    }
    if (isAuthOrKeyError(error)) {
      return {
        error: 'GEMINI_API_KEY_INVALID',
        message: 'Gemini API key is invalid or lacks permission. Please verify your API key in Settings > Secrets.',
      };
    }
    return {
      error: 'GEMINI_ANALYSIS_FAILED',
      message: 'Unable to analyze crop growth image right now. Please try again.',
    };
  }
}

export async function askFarmingChatbot(
  message: string,
  history: Array<{ role: 'user' | 'model'; text: string }>,
  langInput: unknown = 'kn'
) {
  const lang = normalizeLanguage(langInput, 'kn');
  const meta = getLanguageMeta(lang);
  const ai = getAiClient();

  const systemInstruction = `You are AgriMitra AI, an intelligent, empathetic, practical agricultural expert dedicated to Indian farmers, with specialized expertise in Karnataka agriculture (UAS Bengaluru, UAS Dharwad, KSNUAHS Shivamogga practices).
You assist farmers with crop cultivation, soil fertility, Jeevamrutha, IPM/IDM, micro-irrigation, government schemes (Raitha Siri, Krishi Bhagya, PMFBY), weather advisories, and APMC markets.

CRITICAL LANGUAGE RULE:
Respond ENTIRELY and STRICTLY in ${meta.geminiLabel} using ${meta.scriptName}.
- ${meta.voicePromptHint}
- Never switch to English sentences if the selected language is not English. Keep only standard chemical formulations/dosage units (ml/L, g/L, kg/acre) or Latin species names in parentheses when necessary.
- Format cleanly with friendly bullet points, per-acre dosages, and safety warnings. Never recommend banned chemicals.`;

  if (ai) {
    try {
      const contents: any[] = [];
      if (history && history.length > 0) {
        const validHistory = history.filter((h) => h.role === 'user' || h.role === 'model');
        const firstUserIdx = validHistory.findIndex((h) => h.role === 'user');
        if (firstUserIdx !== -1) {
          let expectedRole: 'user' | 'model' = 'user';
          for (let i = firstUserIdx; i < validHistory.length; i++) {
            const item = validHistory[i];
            if (item.role === expectedRole && item.text && item.text.trim()) {
              contents.push({
                role: item.role,
                parts: [{ text: item.text.trim() }],
              });
              expectedRole = expectedRole === 'user' ? 'model' : 'user';
            }
          }
          if (contents.length > 0 && contents[contents.length - 1].role === 'user') {
            contents.pop();
          }
        }
      }
      contents.push({
        role: 'user',
        parts: [{ text: message }],
      });

      const response = await callGeminiWithResilience(
        ai,
        (model) => ({
          model,
          contents,
          config: {
            systemInstruction,
          },
        }),
        12000
      );

      if (response.text) {
        return { reply: response.text, source: 'gemini' };
      }
    } catch {
      // Fall back to curated agronomy knowledge cleanly
    }
  }

  return getAgronomicFallback(message, lang);
}

export async function recommendCrops(params: any, langInput: unknown = 'kn') {
  const lang = normalizeLanguage(langInput, 'kn');
  const ai = getAiClient();
  if (ai) {
    const prompt = `You are an expert crop planner for Karnataka.
Given the farmer's parameters:
- Location / District: ${params.district || 'Karnataka'}
- Soil Type: ${params.soilType || 'Red Sandy Loam'}
- Soil pH: ${params.soilPh || '6.5'}
- Nitrogen (N): ${params.nitrogen || 'Medium'} kg/ha
- Phosphorus (P): ${params.phosphorus || 'Medium'} kg/ha
- Potassium (K): ${params.potassium || 'Medium'} kg/ha
- Water Availability: ${params.waterAvailability || 'Borewell'}
- Season: ${params.season || 'Kharif'}
- Land Area: ${params.landArea || '2'} acres

Recommend the top 3-4 most suitable, profitable crops.
${languageDirective(lang)}

Respond strictly in valid JSON:
{
  "crops": [
    {
      "cropName": "Crop Name in target language",
      "variety": "Recommended high-yielding variety",
      "suitabilityScore": 95,
      "reason": "Detailed agronomic reason in target language",
      "season": "Best sowing window in target language",
      "waterRequirement": "e.g. 450-550 mm",
      "durationDays": "e.g. 110-120 days in target language",
      "expectedYield": "e.g. 18-22 quintals/acre in target language",
      "cultivationTips": ["Tip 1", "Tip 2", "Tip 3"]
    }
  ],
  "soilSuitabilityNotes": "Overall soil evaluation and amendment notes in target language."
}`;

    try {
      const response = await callGeminiWithResilience(ai, (model) => ({
        model,
        contents: prompt,
        config: { responseMimeType: 'application/json' },
      }));
      return cleanJsonResponse(response.text);
    } catch {
      // Fall back cleanly to agronomic model
    }
  }

  return getCropsFallback(params, lang);
}

export async function predictYield(params: any, langInput: unknown = 'kn') {
  const lang = normalizeLanguage(langInput, 'kn');
  const ai = getAiClient();
  if (ai) {
    const prompt = `You are an agricultural yield estimation model for Karnataka.
Parameters:
- Crop: ${params.crop}
- Land Area: ${params.landArea} acres
- Soil Type: ${params.soilType}
- Expected Rainfall: ${params.rainfall} mm
- Average Temperature: ${params.temperature} °C
- Irrigation: ${params.irrigation}
- Fertilizer Applied: ${params.fertilizer}

${languageDirective(lang)}

Return JSON:
{
  "estimatedYieldTotal": "Total estimated yield in target language",
  "estimatedYieldPerAcre": "Yield per acre in target language",
  "confidenceScore": 89,
  "marketValueEstimate": "e.g. ₹2,10,000 - ₹2,40,000",
  "positiveFactors": ["Factor 1", "Factor 2"],
  "limitingFactors": ["Factor 1", "Factor 2"],
  "recommendationsToImprove": ["Tip 1", "Tip 2", "Tip 3"]
}`;

    try {
      const response = await callGeminiWithResilience(ai, (model) => ({
        model,
        contents: prompt,
        config: { responseMimeType: 'application/json' },
      }));
      return cleanJsonResponse(response.text);
    } catch {
      // Fall back cleanly to agronomic model
    }
  }

  return getYieldFallback(params, lang);
}

export async function predictWater(params: any, langInput: unknown = 'kn') {
  const lang = normalizeLanguage(langInput, 'kn');
  const ai = getAiClient();
  if (ai) {
    const prompt = `Agricultural irrigation water requirement model.
- Crop: ${params.crop}
- Stage: ${params.stage}
- Land Area: ${params.landArea} acres
- Soil Type: ${params.soilType}
- Weather: ${params.weather || 'Warm sunny, 31°C'}
- Irrigation Method: ${params.method || 'Drip'}

${languageDirective(lang)}

Return JSON:
{
  "dailyWaterLiters": 12500,
  "weeklyWaterLiters": 87500,
  "waterPerAcreDaily": "Water per acre daily with localized units",
  "irrigationIntervalDays": "Interval advice in target language",
  "criticalStageNotice": "Explanation of whether current stage is moisture sensitive",
  "waterSavingTechniques": ["Technique 1", "Technique 2", "Technique 3"]
}`;

    try {
      const response = await callGeminiWithResilience(ai, (model) => ({
        model,
        contents: prompt,
        config: { responseMimeType: 'application/json' },
      }));
      return cleanJsonResponse(response.text);
    } catch {
      // Fall back cleanly to agronomic model
    }
  }

  return getWaterFallback(params, lang);
}

export async function recommendFertilizerAI(params: any, langInput: unknown = 'kn') {
  const lang = normalizeLanguage(langInput, 'kn');
  const ai = getAiClient();
  if (ai) {
    const prompt = `Calculate precision fertilizer schedule for Indian farmer:
- Crop: ${params.crop}
- Growth Stage: ${params.stage}
- Soil pH: ${params.soilPh}
- NPK: N=${params.n}, P=${params.p}, K=${params.k}

${languageDirective(lang)}

Return JSON:
{
  "nutrientStatus": "Evaluation of soil NPK balance in target language",
  "primaryFertilizers": [
    { "name": "Fertilizer name in target language", "dosage": "Dosage per acre", "stage": "Stage", "method": "Application method" }
  ],
  "micronutrientRecommendations": ["Recommendation 1", "Recommendation 2"],
  "organicAlternatives": ["Organic option 1", "Organic option 2", "Organic option 3"],
  "safetyPrecautions": ["Precaution 1", "Precaution 2", "Precaution 3"]
}`;

    try {
      const response = await callGeminiWithResilience(ai, (model) => ({
        model,
        contents: prompt,
        config: { responseMimeType: 'application/json' },
      }));
      return cleanJsonResponse(response.text);
    } catch {
      // Fall back cleanly to agronomic model
    }
  }

  return getFertilizerAIFallback(params, lang);
}

export async function analyzeBorewellPotential(
  params: {
    locationName: string;
    lat: number;
    lng: number;
    elevationStats: {
      minMeters: number;
      maxMeters: number;
      reliefMeters: number;
      estimatedSlopePercent: number;
      source: string;
    };
    nearbyWaterFeatures: Array<{ name: string; type: string; distanceKm: number }>;
    candidateZones: Array<{
      label: string;
      potentialLevel: string;
      elevationMeters: number;
      distanceToWaterKm: number | null;
      score: number;
    }>;
  },
  langInput: unknown = 'kn'
): Promise<{ hydrogeologySummary: string; fieldRecommendations: string[] }> {
  const lang = normalizeLanguage(langInput, 'kn');
  const ai = getAiClient();
  const hasTerrainData =
    params.candidateZones.length > 0 &&
    params.elevationStats.source !== 'Elevation service unavailable';

  const cacheKey = `borewell:${lang}:${params.locationName}:${params.elevationStats.minMeters}-${params.elevationStats.maxMeters}:${params.candidateZones.length}`;
  const cached = summaryCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  if (ai && hasTerrainData) {
    const prompt = `You are an agricultural hydrogeology advisor familiar with Karnataka's hard-rock basalt/granite-gneiss aquifers and CGWB/Bhuvan terrain principles.
Analyze these real measured terrain & water measurements (do NOT invent unseen aquifers or guarantee water yield):
- Location: ${params.locationName} (${params.lat.toFixed(4)}, ${params.lng.toFixed(4)})
- Elevation range: ${params.elevationStats.minMeters}m to ${params.elevationStats.maxMeters}m (relief ${params.elevationStats.reliefMeters}m, slope ${params.elevationStats.estimatedSlopePercent}%)
- Nearby water bodies: ${params.nearbyWaterFeatures.length > 0 ? params.nearbyWaterFeatures.map((w) => `${w.name} (${w.type}, ${w.distanceKm} km)`).join('; ') : 'None mapped within 4.5 km radius'}
- Preliminary candidate zones: ${params.candidateZones.map((z) => `${z.label} [${z.potentialLevel}, elev ${z.elevationMeters}m, score ${z.score}]`).join('; ')}

${languageDirective(lang)}

Return strict JSON:
{
  "hydrogeologySummary": "2-3 concise sentences explaining how lower elevation drainage lines, gentle slope recharge, and local water proximity influence preliminary groundwater exploration.",
  "fieldRecommendations": [
    "Recommendation 1: Conduct geophysical Vertical Electrical Sounding (VES) resistivity test before drilling",
    "Recommendation 2: Recharge pit / farm pond rainwater harvesting advice",
    "Recommendation 3: Maintain safe distance from existing active borewells & check local groundwater permissions"
  ]
}`;

    try {
      const response = await callGeminiWithResilience(
        ai,
        (model) => ({
          model,
          contents: prompt,
          config: { responseMimeType: 'application/json' },
        }),
        12000
      );
      const parsed = cleanJsonResponse(response.text);
      if (parsed?.hydrogeologySummary && Array.isArray(parsed?.fieldRecommendations)) {
        summaryCache.set(cacheKey, { expiresAt: Date.now() + 5 * 60 * 1000, value: parsed });
        return parsed;
      }
    } catch {
      // Quietly use terrain-based 7-language summary when Gemini quota/network is unavailable
    }
  }

  if (!hasTerrainData) {
    const unavailableFallbacks: Record<Language, { hydrogeologySummary: string; fieldRecommendations: string[] }> = {
      kn: {
        hydrogeologySummary: `${params.locationName} ಪ್ರದೇಶಕ್ಕೆ ದೃಢೀಕೃತ ಭೂಮಿಯ ಎತ್ತರದ ಡೇಟಾ ಪ್ರಸ್ತುತ ಲಭ್ಯವಿಲ್ಲದ ಕಾರಣ ಯಾವುದೇ ಕೊಳವೆಬಾವಿ ಸ್ಥಳಗಳನ್ನು ಊಹಿಸಿ ತೋರಿಸಲಾಗಿಲ್ಲ. ನಕ್ಷೆಯಲ್ಲಿರುವ ಹತ್ತಿರದ ಜಲಮೂಲಗಳ ಮಾಹಿತಿ ಮತ್ತು ಸ್ಥಳೀಯ ಭೂವಿಜ್ಞಾನಿಗಳ ಪರೀಕ್ಷೆಯನ್ನು ಆಧರಿಸಿ ಮುಂದುವರಿಯಿರಿ.`,
        fieldRecommendations: [
          'ಕೊಳವೆಬಾವಿ ಕೊರೆಯುವ ಮೊದಲು ಅರ್ಹ ಭೂವಿಜ್ಞಾನಿಗಳಿಂದ VES (ಜಿಯೋ-ಎಲೆಕ್ಟ್ರಿಕಲ್ ರೆಸಿಸ್ಟಿವಿಟಿ) ಪರೀಕ್ಷೆ ಕಡ್ಡಾಯವಾಗಿ ಮಾಡಿಸಿ.',
          'ಹತ್ತಿರದ ಸಕ್ರಿಯ ಬೋರ್‌ವೆಲ್‌ಗಳಿಂದ ಕನಿಷ್ಠ ೧೫೦–೨೦೦ ಮೀಟರ್ ಅಂತರ ಕಾಯ್ದುಕೊಳ್ಳಿ.',
          'ಭೂಗರ್ಭ ಜಲಮಟ್ಟ ಉಳಿಸಿಕೊಳ್ಳಲು ಕೃಷಿ ಹೊಂಡ ಮತ್ತು ಮಳೆನೀರು ಇಂಗು ಗುಂಡಿಗಳನ್ನು ನಿರ್ಮಿಸಿ.',
        ],
      },
      en: {
        hydrogeologySummary: `Verified elevation data was temporarily unavailable for ${params.locationName}, so candidate borewell coordinates were intentionally omitted rather than fabricated. Use the mapped water-feature context (if available) and commission an on-site resistivity survey.`,
        fieldRecommendations: [
          'Always commission a Vertical Electrical Sounding (VES) geophysical resistivity survey by a certified hydrogeologist before drilling.',
          'Maintain safe spacing (150–200 m where feasible) from neighbouring active borewells to avoid interference.',
          'Build a farm pond or recharge trench upslope to sustain long-term groundwater recovery.',
        ],
      },
      hi: {
        hydrogeologySummary: `${params.locationName} के लिए सत्यापित ऊंचाई डेटा अस्थायी रूप से उपलब्ध नहीं होने के कारण कोई काल्पनिक बोरवेल बिंदु नहीं बनाए गए हैं। कृपया आस-पास के जल स्रोतों की जांच करें और स्थलीय VES सर्वे कराएं।`,
        fieldRecommendations: [
          'बोरवेल खुदाई से पहले प्रमाणित भू-जल विशेषज्ञ से VES विद्युत प्रतिरोधकता सर्वेक्षण अवश्य कराएं।',
          'आस-पास के सक्रिय बोरवेल से सुरक्षित दूरी बनाए रखें।',
          'भूजल रिचार्ज के लिए खेत में सोख्ता गड्ढा या फार्म पॉन्ड बनाएं।',
        ],
      },
      te: {
        hydrogeologySummary: `${params.locationName} కోసం ధృవీకరించబడిన ఎత్తు డేటా తాత్కాలికంగా అందుబాటులో లేనందున కల్పిత బోర్‌వెల్ పాయింట్లు చూపబడలేదు. దయచేసి సమీప నీటి వనరులను గమనించి క్షేత్ర స్థాయి VES సర్వే చేయించండి.`,
        fieldRecommendations: [
          'బోరు వేసే ముందు అర్హత కలిగిన హైడ్రోజియాలజిస్ట్‌తో VES నిరోధకత సర్వే తప్పనిసరిగా చేయించండి.',
          'పక్కనే ఉన్న బోర్ల నుండి తగినంత దూరం పాటించండి.',
          'భూగర్భ జలాల రీఛార్జ్ కోసం ఇంకుడు గుంతలు నిర్మండి.',
        ],
      },
      ta: {
        hydrogeologySummary: `${params.locationName} பகுதிக்கு சரிபார்க்கப்பட்ட உயரத் தரவு தற்காலிகமாக கிடைக்காததால் போலியான ஆழ்துளை புள்ளிகள் உருவாக்கப்படவில்லை. நேரடி VES நிலத்தடி நீர் ஆய்வு மூலம் உறுதிப்படுத்தவும்.`,
        fieldRecommendations: [
          'ஆழ்துளை கிணறு தோண்டுவதற்கு முன் தகுதியான நீரியல் வல்லுநர் மூலம் VES மின்தடை ஆய்வு செய்யவும்.',
          'அருகிலுள்ள செயலில் உள்ள ஆழ்துளை கிணறுகளிலிருந்து பாதுகாப்பான இடைவெளியை கடைபிடிக்கவும்.',
          'நிலத்தடி நீரை மேம்படுத்த பண்ணைக்குட்டை மற்றும் மழைநீர் சேகரிப்பு அமைக்கவும்.',
        ],
      },
      ml: {
        hydrogeologySummary: `${params.locationName} പ്രദേശത്തിന് അംഗീകൃത ഉയര വിവരം താൽക്കാലികമായി ലഭ്യമല്ലാത്തതിനാൽ സാങ്കൽപ്പിക കുഴൽക്കിണർ സ്ഥാനങ്ങൾ സൃഷ്ടിച്ചിട്ടില്ല. നേരിട്ടുള്ള VES ഭൂഗർഭജല പരിശോധന നടത്തുക.`,
        fieldRecommendations: [
          'കുഴൽക്കിണർ കുഴിക്കുന്നതിന് മുമ്പ് അംഗീകൃത ഹൈഡ്രോജിയോളജിസ്റ്റിനെക്കൊണ്ട് VES സർവേ നിർബന്ധമായും നടത്തുക.',
          'സമീപത്തുള്ള മറ്റ് കുഴൽക്കിണറുകളിൽ നിന്ന് സുരക്ഷിത അകലം പാലിക്കുക.',
          'ഭൂഗർഭജല റീചാർജിനായി മഴവെള്ള സംഭരണ കുഴികൾ നിർമ്മിക്കുക.',
        ],
      },
      mr: {
        hydrogeologySummary: `${params.locationName} साठी पडताळलेला उंची डेटा तात्पुरता उपलब्ध नसल्याने कोणतेही काल्पनिक बोअरवेल बिंदू तयार केलेले नाहीत. कृपया प्रत्यक्ष स्थळावर VES सर्वेक्षण करून घ्या.`,
        fieldRecommendations: [
          'बोअरवेल खोदण्यापूर्वी तज्ज्ञ भूजलशास्त्रज्ञाकडून VES भू-विद्युत सर्वेक्षण अवश्य करून घ्या.',
          'जवळील चालू बोअरवेलपासून सुरक्षित अंतर राखा.',
          'भूजल पुनर्भरणासाठी शेततळे किंवा शोषखड्डे तयार करा.',
        ],
      },
    };
    return unavailableFallbacks[lang];
  }

  const fallbacks: Record<Language, { hydrogeologySummary: string; fieldRecommendations: string[] }> = {
    kn: {
      hydrogeologySummary: `${params.locationName} ಪ್ರದೇಶದಲ್ಲಿ ಸಮುದ್ರ ಮಟ್ಟದಿಂದ ${params.elevationStats.minMeters}–${params.elevationStats.maxMeters} ಮೀ ಎತ್ತರದ ವ್ಯತ್ಯಾಸ ಮತ್ತು ${params.elevationStats.estimatedSlopePercent}% ಇಳಿಜಾರು ಕಂಡುಬಂದಿದೆ. ತಗ್ಗು ಪ್ರದೇಶಗಳು ಮತ್ತು ಹತ್ತಿರದ ಜಲಮೂಲಗಳ ಸಮೀಪ ಮಳೆನೀರು ಇಂಗುವಿಕೆ ಹೆಚ್ಚಿರುವುದರಿಂದ ಪ್ರಾಥಮಿಕ ಪರಿಶೀಲನೆಗೆ ಸೂಕ್ತವಾಗಿವೆ.`,
      fieldRecommendations: [
        'ಕೊಳವೆಬಾವಿ ಕೊರೆಯುವ ಮೊದಲು ಅರ್ಹ ಭೂವಿಜ್ಞಾನಿಗಳಿಂದ VES (ಜಿಯೋ-ಎಲೆಕ್ಟ್ರಿಕಲ್ ರೆಸಿಸ್ಟಿವಿಟಿ) ಪರೀಕ್ಷೆ ಕಡ್ಡಾಯವಾಗಿ ಮಾಡಿಸಿ.',
        'ಹತ್ತಿರದ ಸಕ್ರಿಯ ಬೋರ್‌ವೆಲ್‌ಗಳಿಂದ ಕನಿಷ್ಠ ೧೫೦–೨೦೦ ಮೀಟರ್ ಅಂತರ ಕಾಯ್ದುಕೊಳ್ಳಿ.',
        'ಭೂಗರ್ಭ ಜಲಮಟ್ಟ ಉಳಿಸಿಕೊಳ್ಳಲು ಕೃಷಿ ಹೊಂಡ ಮತ್ತು ಮಳೆನೀರು ಇಂಗು ಗುಂಡಿಗಳನ್ನು ನಿರ್ಮಿಸಿ.',
      ],
    },
    en: {
      hydrogeologySummary: `Elevation across ${params.locationName} ranges from ${params.elevationStats.minMeters}m to ${params.elevationStats.maxMeters}m with ~${params.elevationStats.estimatedSlopePercent}% slope. Lower-lying valley segments near drainage lines tend to hold higher recharge potential for preliminary exploration.`,
      fieldRecommendations: [
        'Always commission a Vertical Electrical Sounding (VES) geophysical resistivity survey by a certified hydrogeologist before drilling.',
        'Maintain safe spacing (150–200 m where feasible) from neighbouring active borewells to avoid interference.',
        'Build a farm pond or recharge trench upslope to sustain long-term groundwater recovery.',
      ],
    },
    hi: {
      hydrogeologySummary: `${params.locationName} क्षेत्र में ऊंचाई ${params.elevationStats.minMeters}–${params.elevationStats.maxMeters} मीटर और ढलान ~${params.elevationStats.estimatedSlopePercent}% है। निचले जल-निकासी क्षेत्र और नजदीकी जल स्रोतों के पास प्रारंभिक भूजल जांच अधिक अनुकूल होती है।`,
      fieldRecommendations: [
        'बोरवेल खुदाई से पहले प्रमाणित भू-जल विशेषज्ञ से VES विद्युत प्रतिरोधकता सर्वेक्षण अवश्य कराएं।',
        'आस-पास के सक्रिय बोरवेल से सुरक्षित दूरी बनाए रखें।',
        'भूजल रिचार्ज के लिए खेत में सोख्ता गड्ढा या फार्म पॉन्ड बनाएं।',
      ],
    },
    te: {
      hydrogeologySummary: `${params.locationName} ప్రాంతంలో ఎత్తు ${params.elevationStats.minMeters}–${params.elevationStats.maxMeters} మీటర్లు మరియు వాలు ~${params.elevationStats.estimatedSlopePercent}% గా ఉంది. లోతట్టు ప్రాంతాలు మరియు నీటి వనరుల సమీప ప్రదేశాలు ప్రాథమిక భూగర్భజల అన్వేషణకు అనుకూలంగా ఉంటాయి.`,
      fieldRecommendations: [
        'బోరు వేసే ముందు అర్హత కలిగిన హైడ్రోజియాలజిస్ట్‌తో VES నిరోధకత సర్వే తప్పనిసరిగా చేయించండి.',
        'పక్కనే ఉన్న బోర్ల నుండి తగినంత దూరం పాటించండి.',
        'భూగర్భ జలాల రీఛార్జ్ కోసం ఇంకుడు గుంతలు నిర్మండి.',
      ],
    },
    ta: {
      hydrogeologySummary: `${params.locationName} பகுதியில் உயரம் ${params.elevationStats.minMeters}–${params.elevationStats.maxMeters} மீ மற்றும் சாய்வு ~${params.elevationStats.estimatedSlopePercent}% ஆக உள்ளது. தாழ்வான நீர்வழிப் பகுதிகள் முதற்கட்ட நிலத்தடி நீர் ஆய்வுக்கு உகந்தவை.`,
      fieldRecommendations: [
        'ஆழ்துளை கிணறு தோண்டுவதற்கு முன் தகுதியான நீரியல் வல்லுநர் மூலம் VES மின்தடை ஆய்வு செய்யவும்.',
        'அருகிலுள்ள செயலில் உள்ள ஆழ்துளை கிணறுகளிலிருந்து பாதுகாப்பான இடைவெளியை கடைபிடிக்கவும்.',
        'நிலத்தடி நீரை மேம்படுத்த பண்ணைக்குட்டை மற்றும் மழைநீர் சேகரிப்பு அமைக்கவும்.',
      ],
    },
    ml: {
      hydrogeologySummary: `${params.locationName} പ്രദേശത്ത് സമുദ്രനിരപ്പിൽ നിന്നുള്ള ഉയരം ${params.elevationStats.minMeters}–${params.elevationStats.maxMeters} മീറ്ററും ചരിവ് ~${params.elevationStats.estimatedSlopePercent}% ഉം ആണ്. താഴ്ന്ന നീരൊഴുക്ക് പ്രദേശങ്ങൾ പ്രാഥമിക ഭൂഗർഭജല പരിശോധനയ്ക്ക് അനുയോജ്യമാണ്.`,
      fieldRecommendations: [
        'കുഴൽക്കിണർ കുഴിക്കുന്നതിന് മുമ്പ് അംഗീകൃത ഹൈഡ്രോജിയോളജിസ്റ്റിനെക്കൊണ്ട് VES സർവേ നിർബന്ധമായും നടത്തുക.',
        'സമീപത്തുള്ള മറ്റ് കുഴൽക്കിണറുകളിൽ നിന്ന് സുരക്ഷിത അകലം പാലിക്കുക.',
        'ഭൂഗർഭജല റീചാർജിനായി മഴവെള്ള സംഭരണ കുഴികൾ നിർമ്മിക്കുക.',
      ],
    },
    mr: {
      hydrogeologySummary: `${params.locationName} परिसरात उंची ${params.elevationStats.minMeters}–${params.elevationStats.maxMeters} मीटर व उतार ~${params.elevationStats.estimatedSlopePercent}% आहे. सखल भाग व जलस्रोतांजवळील क्षेत्रे प्राथमिक भूजल तपासणीसाठी अधिक अनुकूल असतात.`,
      fieldRecommendations: [
        'बोअरवेल खोदण्यापूर्वी तज्ज्ञ भूजलशास्त्रज्ञाकडून VES भू-विद्युत सर्वेक्षण अवश्य करून घ्या.',
        'जवळील चालू बोअरवेलपासून सुरक्षित अंतर राखा.',
        'भूजल पुनर्भरणासाठी शेततळे किंवा शोषखड्डे तयार करा.',
      ],
    },
  };

  return fallbacks[lang];
}

export async function searchAgronomyInsights(
  query: string,
  langInput: unknown = 'kn'
): Promise<{
  summary: string;
  detectedIntent: string;
  recommendedCategory: string;
  actionTips: string[];
}> {
  const lang = normalizeLanguage(langInput, 'kn');
  const ai = getAiClient();

  const searchCacheKey = `search:${lang}:${query.trim().toLowerCase()}`;
  const cachedSearch = summaryCache.get(searchCacheKey);
  if (cachedSearch && cachedSearch.expiresAt > Date.now()) {
    return cachedSearch.value;
  }

  if (ai && query.trim().length >= 2) {
    const prompt = `You are AgriMitra AI agronomy search helper for Indian farmers.
A farmer searched: "${query}"
${languageDirective(lang)}

Return strict JSON:
{
  "summary": "2 clear helpful sentences answering what this crop issue/input means and how to handle it safely.",
  "detectedIntent": "Short 2-4 word topic label in target language",
  "recommendedCategory": "One of: Fertilizer, Organic Fertilizer, Pesticide, Insecticide, Herbicide, Seeds, Equipment",
  "actionTips": ["Practical tip 1 in target language", "Practical tip 2 in target language"]
}`;

    try {
      const response = await callGeminiWithResilience(
        ai,
        (model) => ({
          model,
          contents: prompt,
          config: { responseMimeType: 'application/json' },
        }),
        10000
      );
      const parsed = cleanJsonResponse(response.text);
      if (parsed?.summary && Array.isArray(parsed?.actionTips)) {
        summaryCache.set(searchCacheKey, { expiresAt: Date.now() + 5 * 60 * 1000, value: parsed });
        return parsed;
      }
    } catch {
      // Quietly use localized agronomy search insights when Gemini quota/network is unavailable
    }
  }

  const qLower = query.toLowerCase();
  const isWeed = /weed|grass|herbicide|ಕಳೆ|खरपतवार/.test(qLower);
  const isPest = /pest|armyworm|borer|whitefly|aphid|thrips|insect|ಕೀಟ|ಹುಳು|कीट/.test(qLower);
  const isDisease = /blight|fungus|rust|mildew|rot|spot|disease|ರೋಗ|ಚುಕ್ಕೆ|झुलसा/.test(qLower);
  const recommendedCategory = isWeed
    ? 'Herbicide'
    : isPest
      ? 'Insecticide'
      : isDisease
        ? 'Pesticide'
        : 'Fertilizer';

  const summaryMap: Record<Language, string> = {
    kn: `"${query}" ಕುರಿತು ಕೃಷಿ ಮಾಹಿತಿ ಮತ್ತು ಸೂಕ್ತ ಕೃಷಿ ಉತ್ಪನ್ನಗಳನ್ನು ಕೆಳಗೆ ನೀಡಲಾಗಿದೆ. ಸಿಂಪಡಣೆ ಅಥವಾ ಗೊಬ್ಬರ ಬಳಕೆಯ ಮುನ್ನ ಬೆಳೆ ಹಂತ ಮತ್ತು ಪ್ರಮಾಣವನ್ನು ಪರಿಶೀಲಿಸಿ.`,
    en: `Agronomic guidance and matching agricultural inputs for "${query}". Always verify crop stage and label dosage before field application.`,
    hi: `"${query}" के लिए कृषि सलाह और उपयुक्त कृषि उत्पाद नीचे दिए गए हैं। उपयोग से पहले फसल अवस्था और सही मात्रा की जांच अवश्य करें।`,
    te: `"${query}" కోసం వ్యవసాయ సలహా మరియు సంబంధిత వ్యవసాయ ఉత్పత్తులు క్రింద ఇవ్వబడ్డాయి. వాడే ముందు మోతాదును తప్పక సరిచూడండి.`,
    ta: `"${query}" தொடர்பான வேளாண் வழிகாட்டுதல் மற்றும் பொருத்தமான உள்ளீடுகள் கீழே கொடுக்கப்பட்டுள்ளன.`,
    ml: `"${query}" സംബന്ധിച്ച കാർഷിക നിർദ്ദേശങ്ങളും അനുയോജ്യമായ ഉൽപ്പന്നങ്ങളും താഴെ നൽകുന്നു.`,
    mr: `"${query}" साठी कृषी मार्गदर्शन आणि योग्य कृषी निविष्ठा खाली दिल्या आहेत. वापरण्यापूर्वी पिकाची अवस्था व प्रमाण तपासा.`,
  };

  const tipsMap: Record<Language, string[]> = {
    kn: ['ಬೆಳಗ್ಗೆ ಅಥವಾ ಸಂಜೆ ತಂಪಾದ ಸಮಯದಲ್ಲಿ ಸಿಂಪಡಣೆ ಮಾಡಿ.', 'ಕೃಷಿ ಇಲಾಖೆ ಅಥವಾ KVK ಸಲಹೆಯ ಪ್ರಕಾರ ಪ್ರಮಾಣ ಅನುಸರಿಸಿ.'],
    en: ['Apply sprays or foliar feeds during cool morning or evening hours.', 'Follow CIB&RC label dosages and pre-harvest intervals strictly.'],
    hi: ['सुबह या शाम के ठंडे समय में ही छिड़काव करें।', 'लेबल पर दी गई मात्रा और सुरक्षा निर्देशों का पालन करें।'],
    te: ['ఉదయం లేదా సాయంత్రం చల్లని వేళల్లో మాత్రమే పిచికారీ చేయండి.', 'లేబుల్ పై ఉన్న మోతాదు సూచనలను తప్పక పాటించండి.'],
    ta: ['காலை அல்லது மாலை குளிர்ந்த நேரத்தில் தெளிக்கவும்.', 'பரிந்துரைக்கப்பட்ட அளவு மற்றும் பாதுகாப்பு வழிமுறைகளைப் பின்பற்றவும்.'],
    ml: ['രാവിലെയോ വൈകുന്നേരമോ തണുത്ത സമയത്ത് മാത്രം തളിക്കുക.', 'ലേബലിലെ അളവും സുരക്ഷാ നിർദ്ദേശങ്ങളും പാലിക്കുക.'],
    mr: ['सकाळी किंवा संध्याकाळी थंड वेळेतच फवारणी करा.', 'लेबलवरील प्रमाण व सुरक्षा नियम काटेकोर पाळा.'],
  };

  return {
    summary: summaryMap[lang],
    detectedIntent: query.trim() || 'Agronomy',
    recommendedCategory,
    actionTips: tipsMap[lang],
  };
}
