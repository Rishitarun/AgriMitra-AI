import { Language } from './languages';
import { TranslationBundle } from './types';
import { kn } from './locales/kn';
import { en } from './locales/en';
import { hi } from './locales/hi';
import { te } from './locales/te';
import { ta } from './locales/ta';
import { ml } from './locales/ml';
import { mr } from './locales/mr';

export type { TranslationBundle };
export * from './languages';

export const translations: Record<Language, TranslationBundle> = {
  kn,
  en,
  hi,
  te,
  ta,
  ml,
  mr,
};
