export type Language = 'kn' | 'en' | 'hi' | 'te' | 'ta' | 'ml' | 'mr';

export interface LanguageMeta {
  code: Language;
  nativeName: string;
  englishName: string;
  speechLang: string;
  localeCode: string;
  geminiLabel: string;
  scriptName: string;
  voicePromptHint: string;
}

export const DEFAULT_LANGUAGE: Language = 'kn';

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  {
    code: 'kn',
    nativeName: 'ಕನ್ನಡ',
    englishName: 'Kannada',
    speechLang: 'kn-IN',
    localeCode: 'kn-IN',
    geminiLabel: 'Kannada (ಕನ್ನಡ)',
    scriptName: 'Kannada script (ಕನ್ನಡ ಲಿಪಿ)',
    voicePromptHint: 'Respond naturally in simple spoken Kannada (ಕನ್ನಡ) using Kannada script.',
  },
  {
    code: 'en',
    nativeName: 'English',
    englishName: 'English',
    speechLang: 'en-IN',
    localeCode: 'en-IN',
    geminiLabel: 'English',
    scriptName: 'English',
    voicePromptHint: 'Respond in clear, simple Indian agricultural English.',
  },
  {
    code: 'hi',
    nativeName: 'हिन्दी',
    englishName: 'Hindi',
    speechLang: 'hi-IN',
    localeCode: 'hi-IN',
    geminiLabel: 'Hindi (हिन्दी)',
    scriptName: 'Devanagari script (देवनागरी)',
    voicePromptHint: 'Respond naturally in simple spoken Hindi (हिन्दी) using Devanagari script.',
  },
  {
    code: 'te',
    nativeName: 'తెలుగు',
    englishName: 'Telugu',
    speechLang: 'te-IN',
    localeCode: 'te-IN',
    geminiLabel: 'Telugu (తెలుగు)',
    scriptName: 'Telugu script (తెలుగు లిపి)',
    voicePromptHint: 'Respond naturally in simple spoken Telugu (తెలుగు) using Telugu script.',
  },
  {
    code: 'ta',
    nativeName: 'தமிழ்',
    englishName: 'Tamil',
    speechLang: 'ta-IN',
    localeCode: 'ta-IN',
    geminiLabel: 'Tamil (தமிழ்)',
    scriptName: 'Tamil script (தமிழ் எழுத்து)',
    voicePromptHint: 'Respond naturally in simple spoken Tamil (தமிழ்) using Tamil script.',
  },
  {
    code: 'ml',
    nativeName: 'മലയാളം',
    englishName: 'Malayalam',
    speechLang: 'ml-IN',
    localeCode: 'ml-IN',
    geminiLabel: 'Malayalam (മലയാളം)',
    scriptName: 'Malayalam script (മലയാളം ലിപി)',
    voicePromptHint: 'Respond naturally in simple spoken Malayalam (മലയാളം) using Malayalam script.',
  },
  {
    code: 'mr',
    nativeName: 'मराठी',
    englishName: 'Marathi',
    speechLang: 'mr-IN',
    localeCode: 'mr-IN',
    geminiLabel: 'Marathi (मराठी)',
    scriptName: 'Devanagari script (देवनागरी)',
    voicePromptHint: 'Respond naturally in simple spoken Marathi (मराठी) using Devanagari script.',
  },
];

export const VALID_LANGUAGE_CODES: Language[] = SUPPORTED_LANGUAGES.map((l) => l.code);

export function isValidLanguage(value: unknown): value is Language {
  return typeof value === 'string' && VALID_LANGUAGE_CODES.includes(value as Language);
}

export function normalizeLanguage(value: unknown, fallback: Language = DEFAULT_LANGUAGE): Language {
  if (typeof value === 'string') {
    const trimmed = value.trim().toLowerCase();
    if (isValidLanguage(trimmed)) return trimmed;
  }
  return fallback;
}

export function getLanguageMeta(lang: Language): LanguageMeta {
  return SUPPORTED_LANGUAGES.find((l) => l.code === lang) || SUPPORTED_LANGUAGES[0];
}
