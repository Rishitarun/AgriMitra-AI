import React, { useState } from 'react';
import {
  Sprout,
  Search,
  Bell,
  CloudSun,
  X,
  ChevronDown,
  AlertTriangle,
  LogOut,
  Star,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LanguageSelector } from './LanguageSelector';
import {
  getLocalizedDistrict,
  getLocalizedNotification,
  translateCropsList,
  translateDbTerm,
} from '../i18n/domainData';

export const Header: React.FC = () => {
  const {
    language,
    t,
    currentPage,
    navigateTo,
    searchQuery,
    setSearchQuery,
    farmer,
    setIsAuthModalOpen,
    notifications,
    unreadCount,
    markNotificationRead,
    logout
  } = useApp();

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-emerald-100 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 gap-3">
          {/* Logo & Brand */}
          <div
            onClick={() => navigateTo('home')}
            className="flex items-center gap-3 cursor-pointer group shrink-0"
          >
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-700 via-emerald-600 to-green-500 flex items-center justify-center text-white shadow-md shadow-emerald-200 group-hover:scale-105 transition-transform duration-200">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-emerald-950 font-sans">
                  {t.appName}
                </span>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 rounded-md">
                  {t.karnatakaState}
                </span>
              </div>
              <p className="text-[11px] text-emerald-700/80 font-medium hidden md:block">
                {t.appTagline}
              </p>
            </div>
          </div>

          {/* Search bar (Main Dashboard feature search) */}
          <div className="hidden lg:flex flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-emerald-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full pl-10 pr-9 py-2 text-sm bg-emerald-50/50 hover:bg-emerald-50 focus:bg-white border border-emerald-200/80 focus:border-emerald-500 rounded-full outline-hidden transition shadow-2xs"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Quick Ratings & Reviews navigation */}
            <button
              onClick={() => navigateTo('ratings-reviews')}
              className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                currentPage === 'ratings-reviews'
                  ? 'bg-emerald-700 text-white border-emerald-700'
                  : 'bg-emerald-50/90 hover:bg-emerald-100 text-emerald-900 border-emerald-200'
              }`}
              title={t.header.ratingsReviewsTitle}
            >
              <Star className={`w-3.5 h-3.5 ${currentPage === 'ratings-reviews' ? 'text-amber-300 fill-amber-300' : 'text-amber-500 fill-amber-400'}`} />
              <span>{t.header.ratingsReviews}</span>
            </button>

            {/* Quick Report Problem link */}
            <button
              onClick={() => navigateTo('report-problem')}
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold border border-amber-200 transition cursor-pointer"
              title={t.header.reportProblemTitle}
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
              <span>{t.header.reportProblem}</span>
            </button>

            {/* Quick Weather link */}
            <button
              onClick={() => navigateTo('weather-forecast')}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50/80 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold border border-emerald-200/50 transition cursor-pointer"
              title={t.header.viewWeatherTitle}
            >
              <CloudSun className="w-4 h-4 text-emerald-600" />
              <span>{getLocalizedDistrict(farmer.district, language)}: 28°C</span>
            </button>

            {/* 7-Language Selector */}
            <LanguageSelector variant="header" />

            {/* Notifications Bell */}
            <div className="relative">
              <button
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className="relative p-2 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-full transition cursor-pointer"
                aria-label={t.header.notificationsTitle}
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-amber-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown */}
              {isNotifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-emerald-100 p-4 z-50">
                  <div className="flex items-center justify-between pb-3 border-b border-emerald-50">
                    <h4 className="font-bold text-sm text-emerald-950 flex items-center gap-1.5">
                      <Bell className="w-4 h-4 text-emerald-600" />
                      {t.header.notificationsTitle}
                    </h4>
                    <button
                      onClick={() => {
                        setIsNotifOpen(false);
                        navigateTo('smart-notifications');
                      }}
                      className="text-xs text-emerald-700 hover:underline font-medium cursor-pointer"
                    >
                      {t.viewAll}
                    </button>
                  </div>
                  <div className="divide-y divide-emerald-50 max-h-72 overflow-y-auto mt-2">
                    {notifications.slice(0, 4).map((n) => {
                      const locNotif = getLocalizedNotification(n, language);
                      return (
                        <div
                          key={n.id}
                          onClick={() => {
                            markNotificationRead(n.id);
                            if (n.actionFeature) {
                              setIsNotifOpen(false);
                              navigateTo(n.actionFeature);
                            }
                          }}
                          className={`py-2.5 px-1 hover:bg-emerald-50/50 rounded-lg cursor-pointer transition ${
                            !n.isRead ? 'bg-emerald-50/30' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-1">
                            <p className="text-xs font-semibold text-slate-900">
                              {locNotif.title}
                            </p>
                            <span className="text-[10px] text-slate-400 shrink-0">
                              {locNotif.timestamp}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-2">
                            {locNotif.message}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Farmer Profile / Logout Menu */}
            <div className="relative">
              <button
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full bg-slate-100 hover:bg-emerald-50 border border-slate-200/80 hover:border-emerald-300 text-slate-800 text-xs font-semibold transition cursor-pointer"
              >
                {farmer.profilePhotoUrl ? (
                  <img
                    src={farmer.profilePhotoUrl}
                    alt={farmer.name}
                    className="w-6 h-6 rounded-full object-cover border border-emerald-300"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold">
                    {farmer.name.charAt(0)}
                  </div>
                )}
                <span className="hidden sm:inline max-w-[100px] truncate">{farmer.name}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
              </button>

              {isProfileMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-emerald-100 p-4 z-50">
                  <div className="flex items-center gap-3 pb-3 border-b border-emerald-50">
                    {farmer.profilePhotoUrl ? (
                      <img
                        src={farmer.profilePhotoUrl}
                        alt={farmer.name}
                        className="w-10 h-10 rounded-full object-cover border border-emerald-200"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-sm">
                        {farmer.name.charAt(0)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{farmer.name}</p>
                      <p className="text-xs text-slate-500 truncate">
                        {farmer.village ? `${farmer.village}, ` : ''}{getLocalizedDistrict(farmer.district, language)}
                      </p>
                    </div>
                  </div>
                  <div className="py-2 space-y-1">
                    <div className="text-xs text-slate-600 py-1">
                      <span className="font-medium text-slate-400">{t.header.land}</span> {farmer.landAreaAcre} {translateDbTerm(farmer.landUnit || 'Acres', language)}
                    </div>
                    <div className="text-xs text-slate-600 py-1 truncate">
                      <span className="font-medium text-slate-400">{t.header.primary}</span> {translateCropsList(farmer.primaryCrops, language)}
                    </div>
                  </div>
                  <div className="pt-2 border-t border-emerald-50 flex flex-col gap-1">
                    <button
                      onClick={() => {
                        setIsProfileMenuOpen(false);
                        navigateTo('farmer-dashboard');
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 rounded-lg transition cursor-pointer"
                    >
                      {t.header.farmerDashboard}
                    </button>
                    <button
                      onClick={() => {
                        setIsProfileMenuOpen(false);
                        navigateTo('ratings-reviews');
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 rounded-lg transition cursor-pointer flex items-center gap-2"
                    >
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                      <span>{t.header.ratingsReviews}</span>
                    </button>
                    <button
                      onClick={() => {
                        setIsProfileMenuOpen(false);
                        navigateTo('report-problem');
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-50 rounded-lg transition cursor-pointer"
                    >
                      {t.header.reportProblemTitle}
                    </button>
                    <button
                      onClick={() => {
                        setIsProfileMenuOpen(false);
                        setIsAuthModalOpen(true);
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg transition cursor-pointer"
                    >
                      {t.header.editProfile}
                    </button>
                    <button
                      onClick={() => {
                        setIsProfileMenuOpen(false);
                        logout();
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 rounded-lg transition flex items-center gap-2 mt-1 border-t border-slate-100 pt-2.5 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{t.header.signOut}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile search bar */}
        <div className="lg:hidden pb-3">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-emerald-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full pl-10 pr-9 py-2 text-xs sm:text-sm bg-emerald-50/60 focus:bg-white border border-emerald-200 rounded-full outline-hidden"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
