import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { Language, FeatureId, FarmerProfile, SmartNotification, DiseaseDetectionResult } from '../types';
import { translations, TranslationBundle, DEFAULT_LANGUAGE, normalizeLanguage, VALID_LANGUAGE_CODES } from '../i18n/translations';
import { MOCK_NOTIFICATIONS } from '../data/mockData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  AUTH_TOKEN_KEY,
  fetchCurrentUserApi,
  fetchFarmerNotificationsApi,
  fetchFarmerHistoryApi,
  markNotificationReadApi,
  logoutApi,
  updateProfileApi,
} from '../services/api';

export interface FarmerHistoryBundle {
  diseases: any[];
  pests: any[];
  soils: any[];
  crops: any[];
  reports: any[];
}

const EMPTY_HISTORY: FarmerHistoryBundle = {
  diseases: [],
  pests: [],
  soils: [],
  crops: [],
  reports: [],
};

interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: TranslationBundle;
  currentPage: FeatureId | 'home';
  navigateTo: (page: FeatureId | 'home') => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  farmer: FarmerProfile;
  updateFarmer: (updated: Partial<FarmerProfile>) => Promise<{ ok: boolean; message?: string }>;
  notifications: SmartNotification[];
  markNotificationRead: (id: string) => void;
  refreshNotifications: () => Promise<void>;
  unreadCount: number;
  diseaseHistory: DiseaseDetectionResult[];
  addDiseaseScan: (scan: DiseaseDetectionResult) => void;
  farmerHistory: FarmerHistoryBundle;
  refreshFarmerHistory: () => Promise<void>;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  isAuthenticated: boolean;
  authLoading: boolean;
  authRole: 'farmer' | 'admin' | null;
  authUser: any | null;
  sessionError: string | null;
  clearSessionError: () => void;
  setAuthSession: (token: string, user: any) => void;
  login: (name: string, phone: string, district: string) => void;
  logout: () => Promise<void>;
}

const DEFAULT_FARMER: FarmerProfile = {
  id: 'farmer-guest',
  name: 'Guest Farmer',
  email: '',
  phone: '',
  state: 'Karnataka',
  district: 'Mandya',
  taluk: 'Maddur',
  village: 'Shivapura',
  preferredLanguage: DEFAULT_LANGUAGE,
  profilePhotoUrl: null,
  farmName: '',
  landAreaAcre: 4.5,
  landUnit: 'Acres',
  primaryCrops: ['Ragi', 'Sugarcane', 'Maize'],
  soilType: 'Red Sandy Loam',
  waterSource: 'Canal & Borewell',
  isRegistered: false,
  role: 'farmer',
};

function mapDbUserToFarmer(user: any): FarmerProfile {
  const fd = user.farmer_details || {};
  const cropsList = fd.main_crops
    ? String(fd.main_crops)
        .split(',')
        .map((s: string) => s.trim())
        .filter(Boolean)
    : ['Ragi', 'Maize'];

  return {
    id: user.id,
    name: user.full_name,
    email: user.email,
    phone: user.mobile_number,
    state: user.state || 'Karnataka',
    district: user.district || 'Mandya',
    taluk: fd.taluk || '',
    village: user.village || '',
    preferredLanguage: normalizeLanguage(user.preferred_language, DEFAULT_LANGUAGE),
    profilePhotoUrl: user.profile_photo_url || null,
    farmName: fd.farm_name || '',
    landAreaAcre: Number(fd.total_land_area) || 2.0,
    landUnit: fd.land_measurement_unit || 'Acres',
    primaryCrops: cropsList,
    soilType: fd.soil_type || 'Red Sandy Loam',
    waterSource: fd.irrigation_availability || 'Borewell',
    isRegistered: true,
    role: user.role,
    accountStatus: user.account_status,
  };
}

function mapDbDiseaseRows(rows: any[]): DiseaseDetectionResult[] {
  return (rows || []).map((d: any) => ({
    cropName: d.crop_name || 'Crop',
    detectedDisease: d.detected_disease || 'Unknown',
    confidenceLevel: d.confidence_level || 'Verified',
    diseaseDescription: d.ai_analysis || '',
    symptoms: [],
    possibleCauses: [],
    recommendedTreatment: d.treatment_recommendation
      ? String(d.treatment_recommendation).split('|').map((s) => s.trim()).filter(Boolean)
      : [],
    preventiveMeasures: [],
    furtherInstructions: '',
    isClearImage: true,
    imageUrl: d.image_ref || undefined,
    analyzedAt: d.detection_date ? String(d.detection_date).slice(0, 10) : 'Recent',
  }));
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const stored = typeof window !== 'undefined' ? localStorage.getItem('agri_lang') : null;
    return normalizeLanguage(stored, DEFAULT_LANGUAGE);
  });

  const [currentPage, setCurrentPage] = useState<FeatureId | 'home'>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const [authLoading, setAuthLoading] = useState(true);
  const [authUser, setAuthUser] = useState<any | null>(null);
  const [authRole, setAuthRole] = useState<'farmer' | 'admin' | null>(null);
  const [sessionError, setSessionError] = useState<string | null>(null);

  const [farmer, setFarmer] = useState<FarmerProfile>(DEFAULT_FARMER);
  const [notifications, setNotifications] = useState<SmartNotification[]>(MOCK_NOTIFICATIONS);
  const [diseaseHistory, setDiseaseHistory] = useState<DiseaseDetectionResult[]>([]);
  const [farmerHistory, setFarmerHistory] = useState<FarmerHistoryBundle>(EMPTY_HISTORY);

  const activeUserIdRef = useRef<string | null>(null);
  const authUserRef = useRef<any | null>(null);

  useEffect(() => {
    authUserRef.current = authUser;
  }, [authUser]);

  const clearSessionError = useCallback(() => setSessionError(null), []);

  const refreshNotifications = useCallback(async () => {
    if (!isSupabaseConfigured && !localStorage.getItem(AUTH_TOKEN_KEY)) return;
    try {
      const data = await fetchFarmerNotificationsApi();
      if (data && Array.isArray(data.notifications)) {
        const mapped: SmartNotification[] = data.notifications.map((n: any) => ({
          id: n.id,
          category: (n.category || 'scheme') as any,
          titleEn: n.title_en,
          titleKn: n.title_kn || n.title_en,
          messageEn: n.message_en,
          messageKn: n.message_kn || n.message_en,
          timestamp: n.created_at
            ? new Date(String(n.created_at).endsWith('Z') ? n.created_at : n.created_at + 'Z').toLocaleDateString()
            : 'Recent',
          isRead: !!n.is_read,
          actionFeature: n.action_feature || undefined,
        }));
        setNotifications(mapped.length > 0 ? mapped : MOCK_NOTIFICATIONS);
      }
    } catch {
      // Keep existing notifications if offline
    }
  }, []);

  const refreshFarmerHistory = useCallback(async () => {
    if (!isSupabaseConfigured && !localStorage.getItem(AUTH_TOKEN_KEY)) return;
    try {
      const res = await fetchFarmerHistoryApi();
      if (res && res.ok) {
        const bundle: FarmerHistoryBundle = {
          diseases: res.diseases || [],
          pests: res.pests || [],
          soils: res.soils || [],
          crops: res.crops || [],
          reports: res.reports || [],
        };
        setFarmerHistory(bundle);
        setDiseaseHistory(mapDbDiseaseRows(bundle.diseases));
      }
    } catch {
      // ignore transient network errors
    }
  }, []);

  const clearLocalAuthState = useCallback(() => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem('agri_disease_history');
    activeUserIdRef.current = null;
    setAuthUser(null);
    setAuthRole(null);
    setFarmer(DEFAULT_FARMER);
    setDiseaseHistory([]);
    setFarmerHistory(EMPTY_HISTORY);
    setNotifications(MOCK_NOTIFICATIONS);
    setCurrentPage('home');
    setIsAuthModalOpen(false);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const hydrateUserSession = async (user: any) => {
      if (!isMounted) return;
      activeUserIdRef.current = user.id;
      setAuthUser(user);
      setAuthRole(user.role);
      setFarmer(mapDbUserToFarmer(user));
      setSessionError(null);
      if (user.preferred_language) {
        const normalized = normalizeLanguage(user.preferred_language, DEFAULT_LANGUAGE);
        setLanguageState(normalized);
      }
      if (user.role === 'farmer') {
        await Promise.all([refreshNotifications(), refreshFarmerHistory()]);
      }
    };

    const restoreSession = async () => {
      const hadLocalToken = !!localStorage.getItem(AUTH_TOKEN_KEY);
      if (!isSupabaseConfigured && !hadLocalToken) {
        if (isMounted) setAuthLoading(false);
        return;
      }

      try {
        const res = await fetchCurrentUserApi();
        if (!isMounted) return;
        if (res.ok && res.user) {
          await hydrateUserSession(res.user);
        } else {
          if (res.status === 401 || res.status === 403) {
            localStorage.removeItem(AUTH_TOKEN_KEY);
            if (hadLocalToken) {
              setSessionError(res.message || translations[DEFAULT_LANGUAGE].common.errorGeneric);
            }
          } else if (hadLocalToken) {
            setSessionError(res.message || translations[DEFAULT_LANGUAGE].common.networkError);
          }
        }
      } catch {
        if (isMounted && hadLocalToken) {
          setSessionError(translations[DEFAULT_LANGUAGE].common.networkError);
        }
      } finally {
        if (isMounted) setAuthLoading(false);
      }
    };

    restoreSession();

    let unsubscribe: (() => void) | undefined;
    if (isSupabaseConfigured && supabase) {
      const { data: listener } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (!isMounted) return;
        if (event === 'SIGNED_OUT') {
          clearLocalAuthState();
          return;
        }
        if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && session?.user) {
          if (activeUserIdRef.current === session.user.id) return;
          const res = await fetchCurrentUserApi();
          if (isMounted && res.ok && res.user) {
            await hydrateUserSession(res.user);
          }
        }
      });
      unsubscribe = () => listener.subscription.unsubscribe();
    }

    return () => {
      isMounted = false;
      if (unsubscribe) unsubscribe();
    };
  }, [refreshNotifications, refreshFarmerHistory, clearLocalAuthState]);

  useEffect(() => {
    localStorage.setItem('agri_lang', language);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  const setLanguage = useCallback((nextLang: Language) => {
    const normalized = normalizeLanguage(nextLang, DEFAULT_LANGUAGE);
    setLanguageState(normalized);
    localStorage.setItem('agri_lang', normalized);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = normalized;
    }
    setFarmer((prev) => ({ ...prev, preferredLanguage: normalized }));
    if (authUserRef.current) {
      updateProfileApi({ preferredLanguage: normalized }).catch(() => {});
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    const idx = VALID_LANGUAGE_CODES.indexOf(language);
    const next = VALID_LANGUAGE_CODES[(idx + 1) % VALID_LANGUAGE_CODES.length];
    setLanguage(next);
  }, [language, setLanguage]);

  const setAuthSession = (token: string, user: any) => {
    if (token) {
      localStorage.setItem(AUTH_TOKEN_KEY, token);
    }
    localStorage.removeItem('agri_disease_history');
    activeUserIdRef.current = user.id;
    setSessionError(null);
    setAuthUser(user);
    setAuthRole(user.role);
    setFarmer(mapDbUserToFarmer(user));
    if (user.preferred_language) {
      setLanguageState(normalizeLanguage(user.preferred_language, DEFAULT_LANGUAGE));
    }
    setCurrentPage('home');
    if (user.role === 'farmer') {
      refreshNotifications();
      refreshFarmerHistory();
    }
  };

  const navigateTo = (page: FeatureId | 'home') => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateFarmer = async (updated: Partial<FarmerProfile>): Promise<{ ok: boolean; message?: string }> => {
    const merged = { ...farmer, ...updated };
    const nextLang = merged.preferredLanguage ? normalizeLanguage(merged.preferredLanguage, language) : language;
    if (merged.preferredLanguage && nextLang !== language) {
      setLanguageState(nextLang);
    }

    if (!authUser) {
      setFarmer({ ...merged, preferredLanguage: nextLang });
      return { ok: true };
    }

    try {
      const res = await updateProfileApi({
        fullName: merged.name,
        mobileNumber: merged.phone,
        state: merged.state,
        district: merged.district,
        village: merged.village,
        preferredLanguage: nextLang,
        profilePhotoUrl: merged.profilePhotoUrl,
        farmName: merged.farmName,
        totalLandArea: merged.landAreaAcre,
        landMeasurementUnit: merged.landUnit,
        soilType: merged.soilType,
        mainCrops: merged.primaryCrops.join(', '),
        irrigationAvailability: merged.waterSource,
        taluk: merged.taluk,
      });

      if (!res.ok || !res.data?.user) {
        return {
          ok: false,
          message: res.data?.message || translations[nextLang].auth.saveError,
        };
      }

      setAuthUser(res.data.user);
      setFarmer(mapDbUserToFarmer(res.data.user));
      return { ok: true };
    } catch (e: any) {
      return {
        ok: false,
        message: e?.message || translations[nextLang].auth.saveError,
      };
    }
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
    if (authUser) {
      markNotificationReadApi(id).catch(() => {});
    }
  };

  const addDiseaseScan = (scan: DiseaseDetectionResult) => {
    setDiseaseHistory((prev) => [scan, ...prev]);
    if (authUser) {
      refreshFarmerHistory();
    }
  };

  const login = (name: string, phone: string, district: string) => {
    setFarmer((prev) => ({
      ...prev,
      name,
      phone,
      district,
      isRegistered: true,
    }));
    setIsAuthModalOpen(false);
  };

  const logout = async () => {
    try {
      await logoutApi();
    } catch {
      // Ensure local session clears even if network call fails
    }
    clearLocalAuthState();
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        t: translations[language] || translations[DEFAULT_LANGUAGE],
        currentPage,
        navigateTo,
        searchQuery,
        setSearchQuery,
        farmer,
        updateFarmer,
        notifications,
        markNotificationRead,
        refreshNotifications,
        unreadCount,
        diseaseHistory,
        addDiseaseScan,
        farmerHistory,
        refreshFarmerHistory,
        isAuthModalOpen,
        setIsAuthModalOpen,
        isAuthenticated: !!authUser,
        authLoading,
        authRole,
        authUser,
        sessionError,
        clearSessionError,
        setAuthSession,
        login,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
