import React, { useState, useRef, useEffect } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { RecommendedProductsSection } from '../components/RecommendedProductsSection';
import { useApp } from '../context/AppContext';
import { askChatbotApi } from '../services/api';
import { getLanguageMeta } from '../i18n/languages';
import {
  BotMessageSquare,
  Send,
  User,
  Sparkles,
  RefreshCw,
  AlertCircle
} from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

const CANONICAL_TOPICS = [
  'General Agronomy',
  'Plant Disease',
  'Pest Control',
  'Fertilizer',
  'Soil Health',
  'Government Schemes',
];

export const AIChatbotPage: React.FC = () => {
  const { language, t, farmer } = useApp();
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const langMeta = getLanguageMeta(language);

  const buildGreeting = (): ChatMessage => ({
    id: 'msg-init',
    role: 'model',
    text: `${t.hero.greetingPrefix}, ${farmer.name}! ${t.chatbot.welcomeGreeting}`,
    timestamp: t.community.justNow,
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => [buildGreeting()]);
  const [inputPrompt, setInputPrompt] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [saveConsent, setSaveConsent] = useState(true);
  const [questionCategory, setQuestionCategory] = useState(CANONICAL_TOPICS[0]);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'msg-init') {
        return [buildGreeting()];
      }
      return prev;
    });
  }, [language, farmer.name, t]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputPrompt).trim();
    if (!text || isTyping) return;

    setErrorNotice(null);
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputPrompt('');
    setIsTyping(true);

    try {
      const history = messages.map((m) => ({
        role: m.role,
        text: m.text
      }));

      const response = await askChatbotApi(text, history, language, saveConsent, questionCategory);

      if (response.error === 'GEMINI_API_KEY_NOT_CONFIGURED') {
        setErrorNotice(t.noApiKeyWarning);
      }

      const botReply = response.reply || t.chatbot.errorMsg;
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: 'model',
          text: botReply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch (err: any) {
      setErrorNotice(err?.message || t.chatbot.networkError);
    } finally {
      setIsTyping(false);
    }
  };

  const clearChat = () => {
    setMessages([buildGreeting()]);
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <Breadcrumb currentFeatureTitle={t.chatbot.title} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 mb-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md shrink-0">
              <BotMessageSquare className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                {t.chatbot.badge} • {langMeta.nativeName}
              </span>
              <h1 className="text-xl sm:text-2xl font-extrabold text-emerald-950 mt-1">
                {t.chatbot.title}
              </h1>
              <p className="text-xs text-slate-500">
                {t.chatbot.subtitle}
              </p>
            </div>
          </div>

          <button
            onClick={clearChat}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{t.clear}</span>
          </button>
        </div>

        {errorNotice && (
          <div className="p-4 mb-4 bg-amber-50 border border-amber-300 rounded-2xl text-xs sm:text-sm text-amber-900 flex items-start gap-2 shadow-xs">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>{errorNotice}</span>
          </div>
        )}

        {/* Chat Conversation Box */}
        <div className="bg-white rounded-3xl border border-emerald-100 shadow-sm flex flex-col h-[560px] overflow-hidden">
          {/* Messages scroll area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${
                  msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                    msg.role === 'user'
                      ? 'bg-emerald-700 text-white'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {msg.role === 'user' ? <User className="w-4 h-4" /> : <BotMessageSquare className="w-4 h-4" />}
                </div>

                <div
                  className={`max-w-[82%] sm:max-w-[75%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed shadow-2xs ${
                    msg.role === 'user'
                      ? 'bg-emerald-600 text-white rounded-tr-xs'
                      : 'bg-slate-50 text-slate-800 rounded-tl-xs border border-slate-200/80 whitespace-pre-wrap'
                  }`}
                >
                  {msg.text}
                  <span
                    className={`block text-[10px] mt-1 text-right ${
                      msg.role === 'user' ? 'text-emerald-200' : 'text-slate-400'
                    }`}
                  >
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                  <BotMessageSquare className="w-4 h-4" />
                </div>
                <div className="bg-slate-100 text-slate-500 rounded-2xl p-4 text-xs flex items-center gap-1.5 rounded-tl-xs">
                  <div className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce" />
                  <div className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce [animation-delay:0.2s]" />
                  <div className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce [animation-delay:0.4s]" />
                  <span className="ml-2 font-medium">{t.chatbot.typing}</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick suggestions */}
          <div className="px-4 py-2 bg-emerald-50/40 border-t border-emerald-50 overflow-x-auto flex items-center gap-2">
            <span className="text-[11px] font-bold text-emerald-800 shrink-0 flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              {t.chatbot.suggestedLabel}
            </span>
            {t.chatbot.prompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(prompt)}
                className="shrink-0 text-[11px] font-medium bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-200 px-3 py-1 rounded-full transition cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <div className="p-4 bg-white border-t border-emerald-100 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-500">
                  {t.chatbot.categoryLabel}
                </span>
                <select
                  value={questionCategory}
                  onChange={(e) => setQuestionCategory(e.target.value)}
                  className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium outline-hidden"
                >
                  {CANONICAL_TOPICS.map((topic, idx) => (
                    <option key={topic} value={topic}>
                      {t.chatbot.catOptions[idx] || topic}
                    </option>
                  ))}
                </select>
              </div>
              <label className="flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={saveConsent}
                  onChange={(e) => setSaveConsent(e.target.checked)}
                  className="accent-emerald-600 w-3.5 h-3.5 rounded"
                />
                <span>
                  {saveConsent ? t.chatbot.consentOn : t.chatbot.consentOff}
                </span>
              </label>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={inputPrompt}
                onChange={(e) => setInputPrompt(e.target.value)}
                placeholder={t.chatbot.placeholder}
                className="flex-1 px-4 py-3 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:border-emerald-600 outline-hidden transition"
              />
              <button
                type="submit"
                disabled={isTyping || !inputPrompt.trim()}
                aria-label={t.chatbot.sendBtn}
                className="px-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl shadow-sm transition disabled:bg-slate-200 disabled:text-slate-400 cursor-pointer flex items-center gap-1.5 text-xs font-bold"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">{t.chatbot.sendBtn}</span>
              </button>
            </form>
          </div>
        </div>

        {messages.some((m) => m.role === 'user') && (
          <RecommendedProductsSection
            query={messages
              .filter((m) => m.role === 'user' || m.id !== 'msg-init')
              .slice(-2)
              .map((m) => m.text)
              .join(' ')}
            pageContext="chatbot"
            maxResults={3}
          />
        )}
      </div>
    </div>
  );
};
