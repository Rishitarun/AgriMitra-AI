import React, { useState } from 'react';
import { Bot, Send, Sparkles, Database, BarChart3 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { askAdminBusinessAssistantApi } from '../../services/api';
import { SimpleBarChart, SimpleLineChart, SimplePieChart } from '../AdminCharts';

interface AssistantMessage {
  role: 'user' | 'assistant';
  text: string;
  chartType?: 'bar' | 'line' | 'pie' | 'none';
  chartTitle?: string;
  chartData?: Array<{ label: string; value: number }>;
  highlights?: string[];
  groundedSource?: string;
}

const SUGGESTED_PROMPTS = [
  'Summarize total platform revenue, order commissions, annual fees, and qualifying referral fees.',
  'Which partner company generates the highest total revenue contribution?',
  'List all expired, soon-to-expire, and low-stock products requiring action.',
  'Which company partnership agreements are currently pending signatures?',
  'Show district-wise order demand breakdown across Karnataka.',
];

export const AdminBusinessAssistantPanel: React.FC = () => {
  const { language, t } = useApp();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      role: 'assistant',
      text: 'Welcome to AgriMitra Executive AI Business Assistant. Ask any natural-language question about company revenue, commissions, referral fees, digital agreements, product demand, or inventory alerts. All figures are retrieved strictly from live backend databases.',
      highlights: ['Zero Fabricated Metrics', 'SQL-Verified Revenue & Orders', 'Chart Generation Ready'],
      groundedSource: 'Live SQLite Database',
    },
  ]);

  const sendQuestion = async (qText: string) => {
    const clean = qText.trim();
    if (!clean || loading) return;

    const userMsg: AssistantMessage = { role: 'user', text: clean };
    const nextMsgs = [...messages, userMsg];
    setMessages(nextMsgs);
    setInput('');
    setLoading(true);

    try {
      const historyPayload = nextMsgs.slice(-6).map((m) => ({ role: m.role, text: m.text }));
      const res = await askAdminBusinessAssistantApi({
        question: clean,
        history: historyPayload,
        lang: language,
      });

      if (res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text: res.data.answer,
            chartType: res.data.chartType,
            chartTitle: res.data.chartTitle,
            chartData: res.data.chartData || [],
            highlights: res.data.highlights || [],
            groundedSource: res.data.groundedSource || 'Live SQLite Database',
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text: res.data?.message || t.common.errorGeneric,
            groundedSource: 'Error',
          },
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-emerald-950">
          {t.admin.enterprise.assistantTitle}
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          {t.admin.enterprise.assistantSub}
        </p>
      </div>

      {/* Quick Business Prompts */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2">
        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
          <span>Suggested Executive Queries</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {SUGGESTED_PROMPTS.map((p) => (
            <button
              key={p}
              onClick={() => sendQuestion(p)}
              disabled={loading}
              className="text-left px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-xs font-medium text-slate-700 cursor-pointer transition"
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Transcript */}
      <div className="bg-white border border-slate-200 rounded-2xl flex flex-col h-[540px]">
        <div className="flex-1 p-5 overflow-y-auto space-y-4">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-emerald-950 text-white'
                    : 'bg-slate-50 border border-slate-200 text-slate-800'
                }`}
              >
                {m.role === 'assistant' && (
                  <div className="flex items-center justify-between gap-3 mb-2 pb-1.5 border-b border-slate-200/80">
                    <span className="font-bold text-emerald-950 flex items-center gap-1.5 text-xs">
                      <Bot className="w-4 h-4 text-emerald-700" /> AgriMitra Business Intelligence
                    </span>
                    {m.groundedSource && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-900">
                        <Database className="w-3 h-3" /> {m.groundedSource}
                      </span>
                    )}
                  </div>
                )}

                <p className="whitespace-pre-line">{m.text}</p>

                {m.highlights && m.highlights.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {m.highlights.map((h) => (
                      <span
                        key={h}
                        className="px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-900 font-mono font-bold text-[11px]"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                )}

                {m.chartData && m.chartData.length > 0 && m.chartType && m.chartType !== 'none' && (
                  <div className="mt-4 p-4 bg-white border border-slate-200 rounded-xl">
                    <p className="text-xs font-bold text-emerald-950 mb-3 flex items-center gap-1.5">
                      <BarChart3 className="w-3.5 h-3.5 text-emerald-700" />
                      <span>{m.chartTitle || 'Verified Database Breakdown'}</span>
                    </p>
                    {m.chartType === 'pie' ? (
                      <SimplePieChart data={m.chartData} />
                    ) : m.chartType === 'line' ? (
                      <SimpleLineChart data={m.chartData} />
                    ) : (
                      <SimpleBarChart data={m.chartData} />
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-start">
              <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 font-medium">
                Querying agreements, orders, commissions & inventory database...
              </div>
            </div>
          )}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuestion(input);
          }}
          className="p-3.5 border-t border-slate-200 flex items-center gap-2.5 bg-slate-50 rounded-b-2xl"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about company revenue, commissions, pending agreements, stock expiry, or district demand..."
            className="flex-1 px-4 py-2.5 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl outline-hidden focus:border-emerald-600"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>Ask</span>
          </button>
        </form>
      </div>
    </div>
  );
};
