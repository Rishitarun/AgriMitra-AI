import React, { useState, useEffect, useRef } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { useApp } from '../context/AppContext';
import { askChatbotApi, textToSpeechApi } from '../services/api';
import { getLanguageMeta } from '../i18n/languages';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  BotMessageSquare,
  AlertCircle
} from 'lucide-react';

export const VoiceAssistantPage: React.FC = () => {
  const { language, t } = useApp();
  const langMeta = getLanguageMeta(language);

  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoRead, setAutoRead] = useState(true);
  const [transcript, setTranscript] = useState('');
  const [aiAnswer, setAiAnswer] = useState(t.voice.welcomeMsg);
  const [hasAsked, setHasAsked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stopSpeaking = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  useEffect(() => {
    if (!hasAsked) {
      setAiAnswer(t.voice.welcomeMsg);
    }
  }, [language, t, hasAsked]);

  useEffect(() => {
    stopSpeaking();
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechSupported(false);
    } else {
      setSpeechSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = langMeta.speechLang;

      recognition.onstart = () => {
        setIsListening(true);
        setErrorNotice(null);
      };

      recognition.onresult = (event: any) => {
        const spoken = event.results?.[0]?.[0]?.transcript || '';
        if (spoken) {
          setTranscript(spoken);
          handleProcessVoiceQuestion(spoken);
        }
      };

      recognition.onerror = (event: any) => {
        setIsListening(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setErrorNotice(t.voice.micBlocked);
        } else if (event.error === 'no-speech') {
          setErrorNotice(t.voice.noSpeech);
        } else {
          setErrorNotice(t.voice.micBlocked);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore stop errors
      }
      stopSpeaking();
    };
  }, [language, langMeta.speechLang, t]);

  const toggleListening = () => {
    setErrorNotice(null);
    if (!speechSupported || !recognitionRef.current) {
      setErrorNotice(t.voice.speechUnsupported);
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      stopSpeaking();
      setTranscript('');
      try {
        recognitionRef.current.lang = langMeta.speechLang;
        recognitionRef.current?.start();
      } catch {
        setErrorNotice(t.voice.micBlocked);
      }
    }
  };

  const speakText = async (text: string) => {
    if (!text.trim()) return;
    stopSpeaking();
    setErrorNotice(null);
    setIsSpeaking(true);

    // 1. Try Gemini TTS in active language first for natural pronunciation across all 7 languages
    try {
      const tts = await textToSpeechApi(text, language);
      if (tts.ok && tts.audioBase64) {
        const audio = new Audio(`data:${tts.mimeType || 'audio/wav'};base64,${tts.audioBase64}`);
        audioRef.current = audio;
        audio.onended = () => {
          audioRef.current = null;
          setIsSpeaking(false);
        };
        audio.onerror = () => {
          audioRef.current = null;
          setIsSpeaking(false);
          setErrorNotice(t.voice.ttsError);
        };
        await audio.play();
        return;
      }
    } catch {
      // Fall through to native voice check
    }

    // 2. Only use Web Speech Synthesis if browser has an actual matching voice for the selected language
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      const voices = window.speechSynthesis.getVoices() || [];
      const matchingVoice = voices.find(
        (v) =>
          v.lang.toLowerCase() === langMeta.speechLang.toLowerCase() ||
          v.lang.toLowerCase().startsWith(language.toLowerCase())
      );

      if (matchingVoice) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.voice = matchingVoice;
        utterance.lang = matchingVoice.lang;
        utterance.rate = 0.95;
        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => {
          setIsSpeaking(false);
          setErrorNotice(t.voice.ttsError);
        };
        window.speechSynthesis.speak(utterance);
        return;
      }
    }

    setIsSpeaking(false);
    setErrorNotice(t.voice.ttsError);
  };

  const handleProcessVoiceQuestion = async (questionText: string) => {
    setHasAsked(true);
    setTranscript(questionText);
    setIsLoading(true);
    setErrorNotice(null);
    try {
      const data = await askChatbotApi(questionText, [], language);
      const answer = data.reply || t.chatbot.errorMsg;
      setAiAnswer(answer);
      if (autoRead) {
        await speakText(answer);
      }
    } catch (e: any) {
      setErrorNotice(e?.message || t.chatbot.networkError);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <Breadcrumb currentFeatureTitle={t.voice.title} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 mb-8 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-600 to-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md">
                <Mic className="w-8 h-8" />
              </div>
              <div>
                <span className="text-xs font-bold text-purple-700 uppercase tracking-wider bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200">
                  {t.voice.badge}
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 mt-1">
                  {t.voice.title}
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
                  {t.voice.subtitle}
                </p>
              </div>
            </div>

            <div className="text-xs font-bold px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
              {t.voice.voiceLangBadge} {langMeta.nativeName} ({langMeta.speechLang})
            </div>
          </div>
        </div>

        {errorNotice && (
          <div className="bg-amber-50 border border-amber-300 text-amber-900 rounded-2xl p-4 mb-6 flex items-start gap-2 shadow-xs">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm">{errorNotice}</p>
          </div>
        )}

        {/* Big Interactive Microphone Hub */}
        <div className="bg-white rounded-3xl border border-emerald-100 p-8 sm:p-10 mb-8 shadow-sm flex flex-col items-center justify-center text-center">
          {/* Animated Wave Rings */}
          <div className="relative mb-6">
            {isListening && (
              <>
                <div className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-30" />
                <div className="absolute -inset-4 rounded-full bg-emerald-500 animate-pulse opacity-20" />
              </>
            )}

            {isSpeaking && (
              <div className="absolute -inset-3 rounded-full bg-purple-500 animate-pulse opacity-25" />
            )}

            <button
              onClick={toggleListening}
              aria-label={isListening ? t.voice.stopListening : t.voice.speakNow}
              className={`relative z-10 w-28 h-28 rounded-full flex items-center justify-center text-white shadow-xl transition-all duration-300 cursor-pointer ${
                isListening
                  ? 'bg-rose-600 scale-110 shadow-rose-200 animate-pulse'
                  : 'bg-emerald-600 hover:bg-emerald-700 hover:scale-105 shadow-emerald-200'
              }`}
            >
              {isListening ? (
                <MicOff className="w-12 h-12" />
              ) : (
                <Mic className="w-12 h-12" />
              )}
            </button>
          </div>

          <h3 className="text-lg font-bold text-slate-900 mb-1">
            {isListening ? t.voice.listening : t.voice.promptTitle}
          </h3>

          <label className="flex items-center gap-2 text-xs text-slate-600 mt-2 mb-6 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={autoRead}
              onChange={(e) => setAutoRead(e.target.checked)}
              className="accent-emerald-600 w-3.5 h-3.5 rounded"
            />
            <span>{t.voice.autoReadLabel}</span>
          </label>

          {/* Transcript box */}
          {transcript && (
            <div className="w-full max-w-xl bg-slate-50 p-4 rounded-2xl border border-slate-200 mb-6 text-left">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                {t.voice.heardLabel}
              </span>
              <p className="text-sm font-semibold text-slate-900">{transcript}</p>
            </div>
          )}

          {/* Loading indicator */}
          {isLoading && (
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 px-4 py-2 rounded-full mb-4">
              <div className="w-3 h-3 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
              <span>{t.voice.thinking}</span>
            </div>
          )}

          {/* Spoken AI Answer Box */}
          {aiAnswer && (
            <div className="w-full max-w-xl bg-emerald-50/60 p-6 rounded-3xl border border-emerald-200 text-left">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-emerald-100">
                <span className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                  <BotMessageSquare className="w-4 h-4 text-emerald-700" />
                  {t.voice.answerLabel}
                </span>

                {isSpeaking ? (
                  <button
                    onClick={stopSpeaking}
                    className="flex items-center gap-1 text-xs text-rose-600 font-bold hover:underline cursor-pointer"
                  >
                    <VolumeX className="w-3.5 h-3.5" />
                    <span>{t.voice.stopAudio}</span>
                  </button>
                ) : (
                  <button
                    onClick={() => speakText(aiAnswer)}
                    className="flex items-center gap-1 text-xs text-emerald-700 font-bold hover:underline cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{t.voice.playAudio}</span>
                  </button>
                )}
              </div>

              <p className="text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                {aiAnswer}
              </p>
            </div>
          )}

          {/* Quick Tap-to-Speak Sample Questions */}
          <div className="w-full max-w-xl mt-6 text-left">
            <p className="text-xs font-bold text-emerald-900 flex items-center gap-1.5 mb-2.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>{t.voice.quickPromptsTitle}</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {t.voice.quickPrompts.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleProcessVoiceQuestion(q)}
                  className="text-left p-3 rounded-xl bg-emerald-50/70 hover:bg-emerald-100 border border-emerald-200/80 text-xs font-semibold text-emerald-950 transition cursor-pointer disabled:opacity-60"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
