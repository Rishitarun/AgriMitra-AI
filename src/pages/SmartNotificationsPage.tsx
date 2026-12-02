import React, { useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { useApp } from '../context/AppContext';
import { getLocalizedNotification, translateDbTerm } from '../i18n/domainData';
import {
  BellRing,
  CloudRain,
  Droplets,
  Sparkles,
  Bug,
  Landmark,
  TrendingUp,
  CheckCheck,
} from 'lucide-react';

export const SmartNotificationsPage: React.FC = () => {
  const {
    language,
    t,
    notifications,
    unreadCount,
    markNotificationRead,
    navigateTo,
  } = useApp();

  const [activeTab, setActiveTab] = useState<string>('all');

  const filteredNotifs = notifications.filter((n) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'unread') return !n.isRead;
    return n.category === activeTab;
  });

  const handleMarkAllRead = () => {
    notifications.filter((n) => !n.isRead).forEach((n) => markNotificationRead(n.id));
  };

  const getTabLabel = (tab: string) => {
    if (tab === 'all') return t.common.all;
    if (tab === 'unread') return t.notificationsPage.newBadge;
    return translateDbTerm(tab, language);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'weather':
        return <CloudRain className="w-5 h-5 text-sky-600" />;
      case 'irrigation':
        return <Droplets className="w-5 h-5 text-teal-600" />;
      case 'fertilizer':
        return <Sparkles className="w-5 h-5 text-emerald-600" />;
      case 'pest':
        return <Bug className="w-5 h-5 text-amber-600" />;
      case 'scheme':
        return <Landmark className="w-5 h-5 text-purple-600" />;
      case 'market':
        return <TrendingUp className="w-5 h-5 text-green-600" />;
      default:
        return <BellRing className="w-5 h-5 text-emerald-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <Breadcrumb currentFeatureTitle={t.notificationsPage.title} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 mb-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-200">
                <BellRing className="w-8 h-8" />
              </div>
              <div>
                <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  {t.notificationsPage.badge}
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 mt-1">
                  {t.notificationsPage.title}
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
                  {t.notificationsPage.subtitle}
                </p>
                {unreadCount > 0 && (
                  <p className="text-xs font-semibold text-emerald-700 mt-2">
                    {t.notificationsPage.unreadPrefix} {unreadCount} {t.notificationsPage.unreadSuffix}
                  </p>
                )}
              </div>
            </div>

            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold rounded-xl border border-emerald-200 transition cursor-pointer shrink-0 self-start sm:self-center"
              >
                <CheckCheck className="w-4 h-4" />
                <span>{t.notificationsPage.markAllRead}</span>
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="bg-white rounded-2xl border border-emerald-100 p-3 mb-6 shadow-xs flex flex-wrap items-center gap-2">
          {['all', 'unread', 'weather', 'irrigation', 'fertilizer', 'scheme', 'market'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === tab
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-emerald-50'
              }`}
            >
              {getTabLabel(tab)}
            </button>
          ))}
        </div>

        {/* Notifications List */}
        <div className="space-y-3">
          {filteredNotifs.length === 0 ? (
            <div className="bg-white rounded-3xl border border-dashed border-emerald-200 p-12 text-center text-slate-400">
              <BellRing className="w-10 h-10 mx-auto text-emerald-300 mb-2" />
              <p className="text-sm font-semibold">{t.notificationsPage.empty}</p>
            </div>
          ) : (
            filteredNotifs.map((notif) => {
              const loc = getLocalizedNotification(notif, language);
              return (
                <div
                  key={notif.id}
                  onClick={() => {
                    markNotificationRead(notif.id);
                    if (notif.actionFeature) {
                      navigateTo(notif.actionFeature);
                    }
                  }}
                  className={`p-5 rounded-3xl border transition cursor-pointer flex items-start gap-4 ${
                    !notif.isRead
                      ? 'bg-white border-emerald-300 shadow-sm ring-1 ring-emerald-400/20'
                      : 'bg-slate-50/80 border-slate-200 hover:bg-white'
                  }`}
                >
                  <div className="w-11 h-11 rounded-2xl bg-slate-100 flex items-center justify-center shrink-0 border border-slate-200/60">
                    {getCategoryIcon(notif.category)}
                  </div>

                  <div className="flex-1">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-900">{loc.title}</h4>
                        {!notif.isRead && (
                          <span className="text-[10px] font-bold bg-emerald-600 text-white px-1.5 py-0.5 rounded">
                            {t.notificationsPage.newBadge}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 font-medium">{loc.timestamp}</span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">{loc.message}</p>

                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/60">
                        {translateDbTerm(notif.category, language)}
                      </span>

                      {notif.actionFeature && (
                        <span className="text-xs font-bold text-emerald-700 hover:underline">
                          {t.notificationsPage.openTool} →
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
