import React, { useState, useEffect, useRef } from 'react';
import {
  Sprout,
  ShieldCheck,
  UserCheck,
  Mail,
  Lock,
  Phone,
  MapPin,
  ArrowLeft,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Camera,
  KeyRound,
  Tractor,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  loginApi,
  registerFarmerApi,
  forgotPasswordApi,
  resetPasswordApi,
} from '../services/api';
import { KARNATAKA_DISTRICTS } from '../data/mockData';
import { LanguageSelector } from '../components/LanguageSelector';
import { SUPPORTED_LANGUAGES } from '../i18n/languages';
import { Language } from '../types';
import { getLocalizedDistrict, translateDbTerm } from '../i18n/domainData';
import heroIllustration from '../assets/images/agrimitra_login_hero_1794589498321.jpg';
import farmerIllustration from '../assets/images/farmer_portal_card_1794589498795.jpg';
import adminIllustration from '../assets/images/admin_portal_card_1794589499285.jpg';

type PortalMode = 'select' | 'farmer-login' | 'farmer-register' | 'admin-login' | 'forgot-password';

const INDIAN_STATES = [
  'Karnataka', 'Andhra Pradesh', 'Telangana', 'Tamil Nadu', 'Maharashtra', 'Kerala', 'Gujarat', 'Madhya Pradesh', 'Other'
];

const SOIL_TYPES = [
  'Red Sandy Loam', 'Black Cotton Soil', 'Red Loam Soil', 'Laterite Soil', 'Alluvial Soil', 'Clay Loam'
];

const IRRIGATION_OPTIONS = [
  'Canal & Borewell', 'Drip Irrigation', 'Borewell', 'Rainfed', 'Canal', 'Sprinkler Irrigation'
];

export const LoginPortalPage: React.FC = () => {
  const { language, t, setAuthSession, sessionError, clearSessionError } = useApp();

  const [mode, setMode] = useState<PortalMode>('select');
  const [forgotPortalContext, setForgotPortalContext] = useState<'farmer' | 'admin'>('farmer');

  // Login Form State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Farmer Registration State
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regState, setRegState] = useState('Karnataka');
  const [regDistrict, setRegDistrict] = useState('Mandya');
  const [regVillage, setRegVillage] = useState('');
  const [regPrefLang, setRegPrefLang] = useState<Language>(language);
  const prefLangTouched = useRef(false);
  const [regPhoto, setRegPhoto] = useState<string | null>(null);
  const [regFarmName, setRegFarmName] = useState('');
  const [regLandArea, setRegLandArea] = useState('2.5');
  const [regLandUnit, setRegLandUnit] = useState('Acres');
  const [regSoilType, setRegSoilType] = useState('Red Sandy Loam');
  const [regMainCrops, setRegMainCrops] = useState('Ragi, Maize');
  const [regIrrigation, setRegIrrigation] = useState('Canal & Borewell');

  useEffect(() => {
    if (!prefLangTouched.current) {
      setRegPrefLang(language);
    }
  }, [language]);

  // Forgot Password State
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetStep, setResetStep] = useState<'request' | 'verify'>('request');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [devCodeHint, setDevCodeHint] = useState<string | null>(null);

  // Feedback State
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const resetMessages = () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    clearSessionError();
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setRegPhoto(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleLoginSubmit = async (e: React.FormEvent, portal: 'farmer' | 'admin') => {
    e.preventDefault();
    resetMessages();

    const trimmedEmail = loginEmail.trim().toLowerCase();
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setErrorMsg(t.auth.validationMissing);
      return;
    }
    if (!loginPassword || loginPassword.length < 6) {
      setErrorMsg(t.auth.validationPassword);
      return;
    }

    setIsLoading(true);
    try {
      const res = await loginApi(trimmedEmail, loginPassword, portal);
      if (!res.ok) {
        setErrorMsg(res.data?.message || t.auth.loginFailed);
      } else {
        setAuthSession(res.data.token, res.data.user);
      }
    } catch {
      setErrorMsg(t.common.networkError);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    const trimmedEmail = regEmail.trim().toLowerCase();
    if (!EMAIL_REGEX.test(trimmedEmail) || !regFullName.trim() || !regMobile.trim()) {
      setErrorMsg(t.auth.validationMissing);
      return;
    }
    if (regPassword.length < 6) {
      setErrorMsg(t.auth.validationPassword);
      return;
    }

    setIsLoading(true);
    try {
      const res = await registerFarmerApi({
        fullName: regFullName.trim(),
        email: trimmedEmail,
        mobileNumber: regMobile.trim(),
        password: regPassword,
        state: regState,
        district: regDistrict,
        village: regVillage.trim(),
        preferredLanguage: regPrefLang,
        profilePhotoUrl: regPhoto,
        farmName: regFarmName.trim(),
        totalLandArea: parseFloat(regLandArea) || 1.0,
        landMeasurementUnit: regLandUnit,
        soilType: regSoilType,
        mainCrops: regMainCrops.trim(),
        irrigationAvailability: regIrrigation,
      });
      if (!res.ok) {
        setErrorMsg(res.data?.message || t.auth.regFailed);
      } else {
        setSuccessMsg(t.common.saved);
        setTimeout(() => {
          setAuthSession(res.data.token, res.data.user);
        }, 450);
      }
    } catch {
      setErrorMsg(t.common.networkError);
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    setIsLoading(true);
    try {
      const res = await forgotPasswordApi(forgotEmail);
      if (!res.ok) {
        setErrorMsg(res.data?.message || t.auth.resetFailed);
      } else {
        setSuccessMsg(res.data.message);
        if (res.data.devVerificationCode) {
          setDevCodeHint(res.data.devVerificationCode);
        }
        setResetStep('verify');
      }
    } catch {
      setErrorMsg(t.common.networkError);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    setIsLoading(true);
    try {
      const res = await resetPasswordApi(forgotEmail, resetCode, newPassword);
      if (!res.ok) {
        setErrorMsg(res.data?.message || t.auth.resetFailed);
      } else {
        setSuccessMsg(res.data.message || t.common.saved);
        setTimeout(() => {
          setMode(forgotPortalContext === 'admin' ? 'admin-login' : 'farmer-login');
          setLoginEmail(forgotEmail);
          setResetStep('request');
          setResetCode('');
          setNewPassword('');
          setDevCodeHint(null);
        }, 1200);
      }
    } catch {
      setErrorMsg(t.auth.resetFailed);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Top Bar */}
      <header className="border-b border-emerald-100 bg-white sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div
            onClick={() => {
              resetMessages();
              setMode('select');
            }}
            className="flex items-center gap-3 cursor-pointer shrink-0"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white flex items-center justify-center">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <span className="text-lg sm:text-xl font-extrabold tracking-tight text-emerald-950 whitespace-nowrap">
                {t.appName}
              </span>
              <span className="hidden sm:inline-block ml-2 text-xs text-slate-500">
                · {t.appTagline}
              </span>
            </div>
          </div>

          <LanguageSelector variant="portal" />
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {sessionError && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-700" />
              <span>{sessionError}</span>
            </div>
            <button
              type="button"
              onClick={clearSessionError}
              className="text-xs font-bold text-amber-800 hover:underline shrink-0 cursor-pointer"
            >
              {t.common.close}
            </button>
          </div>
        )}

        {mode === 'select' && (
          <div className="space-y-10">
            {/* Welcome Hero Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-emerald-50/50 border border-emerald-100 rounded-3xl overflow-hidden">
              <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-center">
                <p className="text-xs font-semibold text-emerald-700 tracking-wide mb-2">
                  {t.auth.portalBadge}
                </p>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-emerald-950 tracking-tight leading-tight text-balance">
                  {t.auth.portalTitle}
                </h1>
                <p className="text-sm sm:text-base text-slate-600 mt-4 leading-relaxed max-w-xl">
                  {t.auth.portalSub}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                  <span>{t.supportedLanguagesLabel}</span>
                </div>
              </div>

              <div className="lg:col-span-6 relative min-h-[240px] lg:min-h-[320px] bg-emerald-900">
                <img
                  src={heroIllustration}
                  alt={t.appName}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

            {/* Two Large Portal Options */}
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-emerald-950 mb-5">
                {t.auth.dbBannerTitle}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                {/* OPTION 1: FARMER / USER LOGIN */}
                <div className="bg-white border border-emerald-200 rounded-3xl overflow-hidden flex flex-col justify-between transition hover:border-emerald-500">
                  <div>
                    <div className="h-52 bg-emerald-50 overflow-hidden border-b border-emerald-100">
                      <img
                        src={farmerIllustration}
                        alt={t.auth.farmerCardTitle}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="p-6 sm:p-8">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                          <UserCheck className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-xl font-extrabold text-emerald-950">
                            {t.auth.farmerCardTitle}
                          </h3>
                        </div>
                      </div>

                      <p className="text-sm text-slate-600 leading-relaxed mb-5">
                        {t.auth.farmerCardSub}
                      </p>

                      <div className="text-xs text-slate-500 space-y-1.5 mb-6">
                        {t.auth.farmerCardBullets.map((b, i) => (
                          <p key={i}>• {b}</p>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="px-6 sm:px-8 pb-6 sm:pb-8 flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={() => {
                        resetMessages();
                        setLoginEmail('');
                        setLoginPassword('');
                        setMode('farmer-login');
                      }}
                      className="flex-1 py-3 px-4 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm rounded-xl transition cursor-pointer whitespace-nowrap"
                    >
                      {t.auth.farmerLoginBtn}
                    </button>
                    <button
                      onClick={() => {
                        resetMessages();
                        setMode('farmer-register');
                      }}
                      className="flex-1 py-3 px-4 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 font-bold text-sm rounded-xl transition cursor-pointer whitespace-nowrap"
                    >
                      {t.auth.newFarmerBtn}
                    </button>
                  </div>
                </div>

                {/* OPTION 2: ADMIN LOGIN */}
                <div className="bg-white border border-emerald-200 rounded-3xl overflow-hidden flex flex-col justify-between transition hover:border-emerald-700">
                  <div>
                    <div className="h-52 bg-emerald-950 overflow-hidden border-b border-emerald-100">
                      <img
                        src={adminIllustration}
                        alt={t.auth.adminCardTitle}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="p-6 sm:p-8">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-950 text-white flex items-center justify-center shrink-0">
                          <ShieldCheck className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-xl font-extrabold text-emerald-950">
                            {t.auth.adminCardTitle}
                          </h3>
                        </div>
                      </div>

                      <p className="text-sm text-slate-600 leading-relaxed mb-5">
                        {t.auth.adminCardSub}
                      </p>

                      <div className="text-xs text-slate-500 space-y-1.5 mb-6">
                        {t.auth.adminCardBullets.map((b, i) => (
                          <p key={i}>• {b}</p>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="px-6 sm:px-8 pb-6 sm:pb-8">
                    <button
                      onClick={() => {
                        resetMessages();
                        setLoginEmail('');
                        setLoginPassword('');
                        setMode('admin-login');
                      }}
                      className="w-full py-3 px-4 bg-emerald-950 hover:bg-emerald-900 text-white font-bold text-sm rounded-xl transition cursor-pointer whitespace-nowrap"
                    >
                      {t.auth.adminLoginBtn}
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-emerald-50/70 border border-emerald-100 rounded-2xl text-xs text-slate-600">
                <p>{t.auth.dbBannerSub}</p>
              </div>
            </div>
          </div>
        )}

        {/* FARMER LOGIN VIEW */}
        {mode === 'farmer-login' && (
          <div className="max-w-lg mx-auto bg-white border border-emerald-200 rounded-3xl p-6 sm:p-8">
            <button
              onClick={() => {
                resetMessages();
                setMode('select');
              }}
              className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-900 mb-6 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.auth.backToSelection}</span>
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-emerald-700 text-white flex items-center justify-center">
                <UserCheck className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-extrabold text-emerald-950">
                  {t.auth.farmerLoginTitle}
                </h2>
                <p className="text-xs text-slate-500">
                  {t.auth.farmerLoginSub}
                </p>
              </div>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={(e) => handleLoginSubmit(e, 'farmer')} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.auth.emailLabel}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-emerald-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder={t.auth.emailPlaceholder}
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    {t.auth.passwordLabel}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      resetMessages();
                      setForgotPortalContext('farmer');
                      setForgotEmail(loginEmail);
                      setResetStep('request');
                      setMode('forgot-password');
                    }}
                    className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                  >
                    {t.auth.forgotPassword}
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-emerald-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder={t.auth.passwordPlaceholder}
                    className="w-full pl-10 pr-10 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm rounded-xl transition cursor-pointer disabled:opacity-60"
              >
                {isLoading ? t.auth.signingIn : t.auth.signInFarmer}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-100 text-center text-xs text-slate-600">
              {t.auth.alreadyHaveAccount}{' '}
              <button
                onClick={() => {
                  resetMessages();
                  setMode('farmer-register');
                }}
                className="font-bold text-emerald-700 hover:underline cursor-pointer"
              >
                {t.auth.newFarmerBtn}
              </button>
            </div>
          </div>
        )}

        {/* FARMER REGISTRATION VIEW */}
        {mode === 'farmer-register' && (
          <div className="max-w-3xl mx-auto bg-white border border-emerald-200 rounded-3xl p-6 sm:p-8">
            <button
              onClick={() => {
                resetMessages();
                setMode('select');
              }}
              className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-900 mb-6 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.auth.backToSelection}</span>
            </button>

            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-emerald-100">
              <div className="w-12 h-12 rounded-2xl bg-emerald-700 text-white flex items-center justify-center">
                <Tractor className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-extrabold text-emerald-950">
                  {t.auth.registerTitle}
                </h2>
                <p className="text-xs text-slate-500">
                  {t.auth.registerSub}
                </p>
              </div>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleRegisterSubmit} className="space-y-6">
              {/* Personal Info */}
              <div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{t.auth.fullName}</label>
                    <input
                      type="text"
                      required
                      value={regFullName}
                      onChange={(e) => setRegFullName(e.target.value)}
                      placeholder={t.auth.fullNamePlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{t.auth.emailLabel} *</label>
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder={t.auth.emailPlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{t.auth.mobile}</label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        required
                        value={regMobile}
                        onChange={(e) => setRegMobile(e.target.value)}
                        placeholder={t.auth.mobilePlaceholder}
                        className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{t.auth.passwordLabel} *</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder={t.auth.passwordPlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{t.auth.state}</label>
                    <select
                      value={regState}
                      onChange={(e) => setRegState(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                    >
                      {INDIAN_STATES.map((s) => (
                        <option key={s} value={s}>{translateDbTerm(s, language)}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{t.auth.district}</label>
                    {regState === 'Karnataka' ? (
                      <select
                        value={regDistrict}
                        onChange={(e) => setRegDistrict(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                      >
                        {KARNATAKA_DISTRICTS.map((d) => (
                          <option key={d} value={d}>{getLocalizedDistrict(d, language)}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        required
                        value={regDistrict}
                        onChange={(e) => setRegDistrict(e.target.value)}
                        placeholder={t.auth.district}
                        className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                      />
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{t.auth.village}</label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={regVillage}
                        onChange={(e) => setRegVillage(e.target.value)}
                        placeholder={t.auth.villagePlaceholder}
                        className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{t.auth.preferredLanguage}</label>
                    <select
                      value={regPrefLang}
                      onChange={(e) => {
                        prefLangTouched.current = true;
                        setRegPrefLang(e.target.value as Language);
                      }}
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                    >
                      {SUPPORTED_LANGUAGES.map((l) => (
                        <option key={l.code} value={l.code}>
                          {l.nativeName} ({l.englishName})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Optional Photo */}
                <div className="mt-4 flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center overflow-hidden shrink-0">
                    {regPhoto ? (
                      <img src={regPhoto} alt={t.auth.profilePhoto} className="w-full h-full object-cover" />
                    ) : (
                      <Camera className="w-5 h-5 text-emerald-600" />
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.auth.profilePhoto}
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-800 hover:file:bg-emerald-100 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Farm Information */}
              <div className="pt-4 border-t border-emerald-100">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{t.auth.farmName}</label>
                    <input
                      type="text"
                      value={regFarmName}
                      onChange={(e) => setRegFarmName(e.target.value)}
                      placeholder={t.auth.farmNamePlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">{t.auth.landArea}</label>
                      <input
                        type="number"
                        step="0.1"
                        min="0.1"
                        required
                        value={regLandArea}
                        onChange={(e) => setRegLandArea(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">{t.auth.landUnit}</label>
                      <select
                        value={regLandUnit}
                        onChange={(e) => setRegLandUnit(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                      >
                        <option value="Acres">{translateDbTerm('Acres', language)}</option>
                        <option value="Hectares">{translateDbTerm('Hectares', language)}</option>
                        <option value="Guntas">{translateDbTerm('Guntas', language)}</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{t.auth.soilType}</label>
                    <select
                      value={regSoilType}
                      onChange={(e) => setRegSoilType(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                    >
                      {SOIL_TYPES.map((s) => (
                        <option key={s} value={s}>{translateDbTerm(s, language)}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{t.auth.irrigationSource}</label>
                    <select
                      value={regIrrigation}
                      onChange={(e) => setRegIrrigation(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                    >
                      {IRRIGATION_OPTIONS.map((o) => (
                        <option key={o} value={o}>{translateDbTerm(o, language)}</option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{t.auth.mainCrops}</label>
                    <input
                      type="text"
                      required
                      value={regMainCrops}
                      onChange={(e) => setRegMainCrops(e.target.value)}
                      placeholder={t.auth.cropsPlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm rounded-xl transition cursor-pointer disabled:opacity-60"
              >
                {isLoading ? t.auth.creatingAccount : t.auth.createAccountBtn}
              </button>

              <div className="text-center text-xs text-slate-600">
                {t.auth.alreadyHaveAccount}{' '}
                <button
                  type="button"
                  onClick={() => {
                    resetMessages();
                    setMode('farmer-login');
                  }}
                  className="font-bold text-emerald-700 hover:underline cursor-pointer"
                >
                  {t.auth.signInHere}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ADMIN LOGIN VIEW */}
        {mode === 'admin-login' && (
          <div className="max-w-lg mx-auto bg-white border border-emerald-300 rounded-3xl p-6 sm:p-8">
            <button
              onClick={() => {
                resetMessages();
                setMode('select');
              }}
              className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:text-emerald-950 mb-6 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.auth.backToSelection}</span>
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-emerald-950 text-white flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-extrabold text-emerald-950">
                  {t.auth.adminLoginTitle}
                </h2>
                <p className="text-xs text-slate-500">
                  {t.auth.adminLoginSub}
                </p>
              </div>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={(e) => handleLoginSubmit(e, 'admin')} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.auth.emailLabel}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-emerald-800 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="admin@agrimitra.in"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-700 outline-hidden"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-700">{t.auth.passwordLabel}</label>
                  <button
                    type="button"
                    onClick={() => {
                      resetMessages();
                      setForgotPortalContext('admin');
                      setForgotEmail(loginEmail);
                      setResetStep('request');
                      setMode('forgot-password');
                    }}
                    className="text-xs font-semibold text-emerald-800 hover:underline cursor-pointer"
                  >
                    {t.auth.forgotPassword}
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-emerald-800 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder={t.auth.adminPassPlaceholder}
                    className="w-full pl-10 pr-10 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-700 outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-emerald-950 hover:bg-emerald-900 text-white font-bold text-sm rounded-xl transition cursor-pointer disabled:opacity-60"
              >
                {isLoading ? t.auth.verifyingAdmin : t.auth.signInAdmin}
              </button>
            </form>

            <div className="mt-6 p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs">
              <p className="font-semibold text-emerald-950 mb-1">{t.auth.adminNoteTitle}</p>
              <p className="text-[11px] text-slate-600">{t.auth.adminNoteSub}</p>
            </div>
          </div>
        )}

        {/* FORGOT PASSWORD VIEW */}
        {mode === 'forgot-password' && (
          <div className="max-w-md mx-auto bg-white border border-emerald-200 rounded-3xl p-6 sm:p-8">
            <button
              onClick={() => {
                resetMessages();
                setMode(forgotPortalContext === 'admin' ? 'admin-login' : 'farmer-login');
              }}
              className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-900 mb-6 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.auth.backToLogin}</span>
            </button>

            <div className="flex items-center gap-3 mb-5">
              <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-emerald-950">{t.auth.forgotTitle}</h2>
                <p className="text-xs text-slate-500">
                  {forgotPortalContext === 'admin' ? t.auth.adminRecovery : t.auth.farmerRecovery}
                </p>
              </div>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p>{successMsg}</p>
                  {devCodeHint && (
                    <p className="font-mono font-bold mt-1">{t.auth.verificationCodeLabel} {devCodeHint}</p>
                  )}
                </div>
              </div>
            )}

            {resetStep === 'request' ? (
              <form onSubmit={handleForgotRequest} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t.auth.registeredEmail}</label>
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder={t.auth.registeredEmailPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm rounded-xl transition cursor-pointer"
                >
                  {isLoading ? t.auth.sendingCode : t.auth.sendResetCode}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetVerify} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t.auth.codeLabel}</label>
                  <input
                    type="text"
                    required
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    placeholder={t.auth.codePlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm font-mono bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{t.auth.newPasswordLabel}</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder={t.auth.newPasswordPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm rounded-xl transition cursor-pointer"
                >
                  {isLoading ? t.auth.updatingPassword : t.auth.updatePasswordBtn}
                </button>
              </form>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
