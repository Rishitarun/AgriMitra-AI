import type { Language } from '../i18n/languages';
export type { Language };
export type LocalizedText = Record<Language, string>;

export type FeatureId =
  // Section A: Core Agriculture Features
  | 'disease-detection'
  | 'crop-recommendation'
  | 'weather-forecast'
  | 'ai-assistant'
  | 'plant-calculator'
  | 'fertilizer-irrigation'
  | 'market-prices'
  | 'gov-schemes'
  | 'farmer-community'
  | 'farmer-dashboard'
  // Section B: Advanced AI & Smart Farming Features
  | 'yield-prediction'
  | 'pest-detection'
  | 'growth-monitoring'
  | 'water-requirement'
  | 'crop-profit'
  | 'voice-assistant'
  | 'fertilizer-ai'
  | 'fertilizer-recommendation'
  | 'crop-calendar'
  | 'borewell-detection'
  | 'smart-notifications'
  | 'report-problem'
  | 'ratings-reviews';

export interface FeatureCardItem {
  id: FeatureId;
  titleEn: string;
  titleKn: string;
  descEn: string;
  descKn: string;
  icon: string;
  badgeEn?: string;
  badgeKn?: string;
  section: 'A' | 'B';
  categoryEn: string;
  categoryKn: string;
}

export interface FarmerProfile {
  id: string;
  name: string;
  email?: string;
  phone: string;
  state?: string;
  district: string;
  taluk: string;
  village: string;
  preferredLanguage?: Language;
  profilePhotoUrl?: string | null;
  farmName?: string;
  landAreaAcre: number;
  landUnit?: string;
  primaryCrops: string[];
  soilType: string;
  waterSource: string;
  isRegistered: boolean;
  role?: 'farmer' | 'admin';
  accountStatus?: 'active' | 'suspended';
  createdAt?: string;
}

export interface LoginHistoryRecord {
  id: string;
  user_id: string | null;
  identifier_used: string;
  portal: 'farmer' | 'admin';
  login_date: string;
  login_time: string;
  status: 'successful' | 'unsuccessful';
  failure_reason?: string;
  logout_at?: string | null;
  session_id?: string;
  session_info?: string;
  created_at: string;
}

export type ProblemCategory =
  | 'Plant Disease'
  | 'Pest Attack'
  | 'Soil Problems'
  | 'Water Shortage'
  | 'Fertilizer Problems'
  | 'Crop Growth Problems'
  | 'Weather Damage'
  | 'Market Problems'
  | 'Other Agricultural Problems';

export type ProblemStatus = 'Submitted' | 'Under Review' | 'In Progress' | 'Resolved';

export interface AgriculturalProblemReport {
  id: string;
  farmer_id: string;
  farmer_name?: string;
  farmer_email?: string;
  farmer_mobile?: string;
  farmer_district?: string;
  problem_category: ProblemCategory;
  crop_name: string;
  problem_description: string;
  image_ref?: string | null;
  location: string;
  report_date: string;
  urgency_level: 'Low' | 'Medium' | 'High' | 'Critical';
  status: ProblemStatus;
  priority: 'Low' | 'Normal' | 'High' | 'Urgent';
  admin_response?: string | null;
  created_at: string;
  updated_at: string;
}

export interface DiseaseDetectionResult {
  cropName: string;
  detectedDisease: string;
  conditionType?:
    | 'Fungal Disease'
    | 'Bacterial Disease'
    | 'Viral / Pest Infestation'
    | 'Nutrient Deficiency'
    | 'Healthy'
    | 'Unclear';
  confidenceLevel: string;
  uncertaintyNote?: string;
  nutrientDeficiency?: string;
  pestInfestation?: string;
  pesticideNeeded?: boolean;
  chemicalPrecautions?: string[];
  diseaseDescription: string;
  symptoms: string[];
  possibleCauses: string[];
  recommendedTreatment: string[];
  preventiveMeasures: string[];
  furtherInstructions: string;
  isClearImage: boolean;
  analyzedAt: string;
  imageUrl?: string;
}

export interface PestDetectionResult {
  pestName: string;
  scientificName?: string;
  confidenceLevel: string;
  damageDescription: string;
  affectedCrops: string[];
  biologicalControl: string[];
  chemicalControl: string[];
  preventiveMeasures: string[];
  furtherInstructions: string;
  analyzedAt: string;
  imageUrl?: string;
}

export interface CropRecommendationResult {
  crops: Array<{
    cropName: string;
    variety: string;
    suitabilityScore: number;
    reason: string;
    season: string;
    waterRequirement: string;
    durationDays: string;
    expectedYield: string;
    cultivationTips: string[];
  }>;
  soilSuitabilityNotes: string;
}

export interface WeatherData {
  city: string;
  district: string;
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  precipitation: number;
  windSpeed: number;
  weatherCode: number;
  condition: string;
  conditionKn: string;
  conditionByLang?: LocalizedText;
  alerts: Array<{
    type: 'warning' | 'info' | 'critical';
    titleEn: string;
    titleKn: string;
    descEn: string;
    descKn: string;
    titleByLang?: LocalizedText;
    descByLang?: LocalizedText;
  }>;
  forecast: Array<{
    date: string;
    dayEn: string;
    dayKn: string;
    dayByLang?: LocalizedText;
    maxTemp: number;
    minTemp: number;
    rainProb: number;
    condition: string;
    conditionByLang?: LocalizedText;
  }>;
}

export interface MarketPriceItem {
  id: string;
  cropNameEn: string;
  cropNameKn: string;
  marketNameEn: string;
  marketNameKn: string;
  districtEn: string;
  districtKn: string;
  currentPrice: number; // in INR per quintal
  modalPrice: number;
  minPrice: number;
  maxPrice: number;
  changePercent: number;
  lat: number;
  lng: number;
  historicalTrend: Array<{
    date: string;
    price: number;
  }>;
  aiForecast7Days: Array<{
    day: string;
    predictedPrice: number;
    trend: 'up' | 'down' | 'stable';
  }>;
}

export interface GovernmentScheme {
  id: string;
  nameEn: string;
  nameKn: string;
  category: 'central' | 'state';
  subsidyAmountEn: string;
  subsidyAmountKn: string;
  overviewEn: string;
  overviewKn: string;
  eligibilityEn: string[];
  eligibilityKn: string[];
  requiredDocsEn: string[];
  requiredDocsKn: string[];
  applicationProcessEn: string[];
  applicationProcessKn: string[];
  portalUrl: string;
  contactHelpline: string;
}

export interface CommunityPost {
  id: string;
  authorName: string;
  authorLocation: string;
  authorAvatar?: string;
  title: string;
  content: string;
  imageUrl?: string;
  cropTag: string;
  createdAt: string;
  likes: number;
  isLiked?: boolean;
  comments: Array<{
    id: string;
    author: string;
    content: string;
    createdAt: string;
  }>;
}

export interface SmartNotification {
  id: string;
  category: 'weather' | 'irrigation' | 'fertilizer' | 'pest' | 'scheme' | 'market';
  titleEn: string;
  titleKn: string;
  messageEn: string;
  messageKn: string;
  titleByLang?: LocalizedText;
  messageByLang?: LocalizedText;
  timestamp: string;
  isRead: boolean;
  actionFeature?: FeatureId;
}

export interface BorewellCandidateZone {
  id: string;
  label: string;
  potentialLevel: 'High' | 'Moderate' | 'Low' | 'Insufficient';
  score: number;
  lat: number;
  lng: number;
  elevationMeters: number;
  distanceToWaterKm: number | null;
  rationale: string;
}

export interface BorewellDataSourceInfo {
  name: string;
  status: 'Available' | 'Unavailable';
  lastUpdated: string;
  note?: string;
}

export interface BorewellAnalysisResponse {
  locationName: string;
  center: { lat: number; lng: number };
  analyzedAt?: string;
  dataConfidence?: 'High' | 'Moderate' | 'Insufficient';
  elevationStats: {
    minMeters: number;
    maxMeters: number;
    reliefMeters: number;
    estimatedSlopePercent: number;
    source: string;
  };
  regionalHydrogeology?: {
    region: string;
    rockType: string;
    aquiferZone: string;
    notes: string;
  };
  dataSources?: BorewellDataSourceInfo[];
  nearbyWaterFeatures: Array<{
    name: string;
    type: string;
    lat: number;
    lng: number;
    distanceKm: number;
  }>;
  candidateZones: BorewellCandidateZone[];
  hydrogeologySummary: string;
  fieldRecommendations: string[];
  disclaimer: string;
  mapsQuotaExceeded?: boolean;
}
