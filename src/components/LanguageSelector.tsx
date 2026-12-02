import React from 'react';
import { Globe } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUPPORTED_LANGUAGES, Language } from '../i18n/languages';

interface LanguageSelectorProps {
  variant?: 'header' | 'portal' | 'admin';
  className?: string;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  variant = 'header',
  className = '',
}) => {
  const { language, setLanguage, t } = useApp();

  const stylesByVariant: Record<NonNullable<LanguageSelectorProps['variant']>, string> = {
    header:
      'flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-bold transition shadow-xs',
    portal:
      'flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/95 hover:bg-white text-emerald-900 border border-emerald-200 text-xs sm:text-sm font-bold transition shadow-xs',
    admin:
      'flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs font-bold transition',
  };

  const selectClass =
    variant === 'admin'
      ? 'bg-transparent text-white font-bold outline-none cursor-pointer pr-1 [&>option]:text-slate-900 [&>option]:bg-white'
      : 'bg-transparent text-emerald-950 font-bold outline-none cursor-pointer pr-1';

  return (
    <div
      className={`${stylesByVariant[variant]} ${className}`}
      title={t.common.selectLanguage}
    >
      <Globe className={`w-4 h-4 shrink-0 ${variant === 'admin' ? 'text-emerald-200' : 'text-emerald-700'}`} />
      <label htmlFor={`lang-select-${variant}`} className="sr-only">
        {t.common.selectLanguage}
      </label>
      <select
        id={`lang-select-${variant}`}
        aria-label={t.common.selectLanguage}
        value={language}
        onChange={(e) => setLanguage(e.target.value as Language)}
        className={selectClass}
      >
        {SUPPORTED_LANGUAGES.map((langMeta) => (
          <option key={langMeta.code} value={langMeta.code}>
            {langMeta.nativeName}
          </option>
        ))}
      </select>
    </div>
  );
};
