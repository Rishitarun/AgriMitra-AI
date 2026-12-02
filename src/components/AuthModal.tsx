import React, { useState, useEffect } from 'react';
import { X, User, Phone, MapPin, Wheat, Check, Shield, Upload, Loader2, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { KARNATAKA_DISTRICTS } from '../data/mockData';
import { Language } from '../types';
import { SUPPORTED_LANGUAGES } from '../i18n/languages';
import { getLocalizedDistrict, translateDbTerm } from '../i18n/domainData';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, setIsAuthModalOpen, farmer, updateFarmer, language, setLanguage, t } = useApp();

  const [name, setName] = useState(farmer.name);
  const [phone, setPhone] = useState(farmer.phone);
  const [stateName, setStateName] = useState(farmer.state || 'Karnataka');
  const [district, setDistrict] = useState(farmer.district);
  const [taluk, setTaluk] = useState(farmer.taluk);
  const [village, setVillage] = useState(farmer.village);
  const [preferredLanguage, setPreferredLanguage] = useState<Language>(farmer.preferredLanguage || language);
  const [farmName, setFarmName] = useState(farmer.farmName || '');
  const [landArea, setLandArea] = useState(String(farmer.landAreaAcre || 2.5));
  const [landUnit, setLandUnit] = useState(farmer.landUnit || 'Acres');
  const [soilType, setSoilType] = useState(farmer.soilType || 'Red Sandy Loam');
  const [crops, setCrops] = useState(farmer.primaryCrops.join(', '));
  const [waterSource, setWaterSource] = useState(farmer.waterSource || 'Borewell');
  const [profilePhotoUrl, setProfilePhotoUrl] = useState<string | null>(farmer.profilePhotoUrl || null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthModalOpen) {
      setName(farmer.name);
      setPhone(farmer.phone);
      setStateName(farmer.state || 'Karnataka');
      setDistrict(farmer.district);
      setTaluk(farmer.taluk);
      setVillage(farmer.village);
      setPreferredLanguage(farmer.preferredLanguage || language);
      setFarmName(farmer.farmName || '');
      setLandArea(String(farmer.landAreaAcre || 2.5));
      setLandUnit(farmer.landUnit || 'Acres');
      setSoilType(farmer.soilType || 'Red Sandy Loam');
      setCrops(farmer.primaryCrops.join(', '));
      setWaterSource(farmer.waterSource || 'Borewell');
      setProfilePhotoUrl(farmer.profilePhotoUrl || null);
    }
  }, [isAuthModalOpen, farmer, language]);

  if (!isAuthModalOpen) return null;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProfilePhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveError(null);
    setIsSaved(false);
    try {
      const res = await updateFarmer({
        name: name.trim() || farmer.name,
        phone: phone.trim() || '9800000000',
        state: stateName.trim() || 'Karnataka',
        district,
        taluk: taluk.trim(),
        village: village.trim(),
        preferredLanguage,
        profilePhotoUrl,
        farmName: farmName.trim(),
        landAreaAcre: parseFloat(landArea) || 2.5,
        landUnit,
        soilType,
        primaryCrops: crops.split(',').map((c) => c.trim()).filter(Boolean),
        waterSource,
        isRegistered: true,
      });
      if (!res.ok) {
        setSaveError(res.message || t.auth.saveError);
        return;
      }
      setLanguage(preferredLanguage);
      setIsSaved(true);
      setTimeout(() => {
        setIsSaved(false);
        setIsAuthModalOpen(false);
      }, 900);
    } catch (err: any) {
      setSaveError(err?.message || t.auth.saveError);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-emerald-100 w-full max-w-2xl p-6 sm:p-8 relative max-h-[92vh] overflow-y-auto">
        <button
          onClick={() => setIsAuthModalOpen(false)}
          aria-label={t.common.close}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-100 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6 pb-3 border-b border-emerald-100">
          {profilePhotoUrl ? (
            <img src={profilePhotoUrl} alt={name} className="w-12 h-12 rounded-2xl object-cover border border-emerald-200" />
          ) : (
            <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md">
              <User className="w-6 h-6" />
            </div>
          )}
          <div>
            <h3 className="text-xl font-bold text-emerald-950">
              {t.auth.profileModalTitle}
            </h3>
            <p className="text-xs text-slate-500">
              {farmer.email ? `${farmer.email} • ` : ''}
              {t.auth.profileModalSub}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Profile Photo Optional */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-emerald-50/50 rounded-2xl border border-emerald-100">
            <div className="flex items-center gap-3">
              {profilePhotoUrl ? (
                <img src={profilePhotoUrl} alt={name} className="w-11 h-11 rounded-xl object-cover border border-emerald-300" />
              ) : (
                <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                  {name.charAt(0) || 'F'}
                </div>
              )}
              <div>
                <p className="text-xs font-bold text-slate-800">
                  {t.auth.profilePhoto}
                </p>
                <p className="text-[11px] text-slate-500">JPG / PNG</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <label className="px-3 py-1.5 bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{t.auth.uploadPhoto}</span>
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
              {profilePhotoUrl && (
                <button
                  type="button"
                  onClick={() => setProfilePhotoUrl(null)}
                  className="px-2.5 py-1.5 text-xs text-rose-600 hover:bg-rose-50 rounded-xl font-semibold cursor-pointer"
                >
                  {t.auth.removePhoto}
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.auth.fullName}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.auth.mobile}
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.auth.state}
              </label>
              <input
                type="text"
                required
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.auth.district}
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden appearance-none"
                >
                  {KARNATAKA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {getLocalizedDistrict(d, language)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.auth.village}
              </label>
              <input
                type="text"
                required
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.auth.taluk}
              </label>
              <input
                type="text"
                value={taluk}
                onChange={(e) => setTaluk(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.auth.preferredLanguage}
              </label>
              <select
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value as Language)}
                className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeName} ({l.englishName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.auth.farmName}
              </label>
              <input
                type="text"
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                placeholder={t.auth.farmNamePlaceholder}
                className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.auth.landArea}
              </label>
              <input
                type="number"
                step="0.25"
                value={landArea}
                onChange={(e) => setLandArea(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.auth.landUnit}
              </label>
              <select
                value={landUnit}
                onChange={(e) => setLandUnit(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
              >
                <option value="Acres">{translateDbTerm('Acres', language)}</option>
                <option value="Hectares">{translateDbTerm('Hectares', language)}</option>
                <option value="Guntas">{translateDbTerm('Guntas', language)}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.auth.soilType}
              </label>
              <select
                value={soilType}
                onChange={(e) => setSoilType(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
              >
                <option value="Red Sandy Loam">{translateDbTerm('Red Sandy Loam', language)}</option>
                <option value="Black Cotton Soil">{translateDbTerm('Black Cotton Soil', language)}</option>
                <option value="Laterite Soil">{translateDbTerm('Laterite Soil', language)}</option>
                <option value="Alluvial Soil">{translateDbTerm('Alluvial Soil', language)}</option>
                <option value="Clay Loam">{translateDbTerm('Clay Loam', language)}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.auth.irrigationSource}
              </label>
              <select
                value={waterSource}
                onChange={(e) => setWaterSource(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
              >
                <option value="Canal & Borewell">{translateDbTerm('Canal & Borewell', language)}</option>
                <option value="Drip Irrigation">{translateDbTerm('Drip Irrigation', language)}</option>
                <option value="Borewell">{translateDbTerm('Borewell', language)}</option>
                <option value="Rainfed">{translateDbTerm('Rainfed', language)}</option>
                <option value="Sprinkler Irrigation">{translateDbTerm('Sprinkler Irrigation', language)}</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t.auth.mainCrops}
            </label>
            <div className="relative">
              <Wheat className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={crops}
                onChange={(e) => setCrops(e.target.value)}
                placeholder={t.auth.cropsPlaceholder}
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
              />
            </div>
          </div>

          <div className="p-3 bg-emerald-50 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{t.auth.profileSyncNote}</span>
          </div>

          {saveError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{saveError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSaving}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm transition shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : isSaved ? (
              <>
                <Check className="w-4 h-4" />
                {t.common.saved}
              </>
            ) : (
              <span>{t.auth.saveProfileBtn}</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
