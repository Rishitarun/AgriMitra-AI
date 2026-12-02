import { FeatureCardItem, GovernmentScheme, MarketPriceItem, CommunityPost, SmartNotification } from '../types';

export const KARNATAKA_DISTRICTS = [
  'Bagalkote', 'Ballari', 'Belagavi', 'Bengaluru Rural', 'Bengaluru Urban',
  'Bidar', 'Chamarajanagar', 'Chikkaballapura', 'Chikkamagaluru', 'Chitradurga',
  'Dakshina Kannada', 'Davanagere', 'Dharwad', 'Gadag', 'Hassan',
  'Haveri', 'Kalaburagi', 'Kodagu', 'Kolar', 'Koppal',
  'Mandya', 'Mysuru', 'Raichur', 'Ramanagara', 'Shivamogga',
  'Tumakuru', 'Udupi', 'Uttara Kannada', 'Vijayapura', 'Vijayanagara', 'Yadgir'
];

export const ALL_FEATURES: FeatureCardItem[] = [
  // SECTION A: CORE AGRICULTURE FEATURES (1 to 10)
  {
    id: 'disease-detection',
    titleEn: 'AI Plant Disease Detection',
    titleKn: 'AI ಸಸ್ಯ ರೋಗ ಪತ್ತೆ',
    descEn: 'Capture or upload crop leaves for instant AI diagnosis, symptoms, causes & organic treatments.',
    descKn: 'ಎಲೆಯ ಫೋಟೋ ತೆಗೆದು ತಕ್ಷಣವೇ ರೋಗ, ಲಕ್ಷಣಗಳು ಮತ್ತು ಸಾವಯವ ಔಷಧಿ ಸಲಹೆ ಪಡೆಯಿರಿ.',
    icon: 'ScanEye',
    badgeEn: 'Live Camera Vision',
    badgeKn: 'ಲೈವ್ ಕ್ಯಾಮೆರಾ',
    section: 'A',
    categoryEn: 'Crop Health',
    categoryKn: 'ಬೆಳೆ ಆರೋಗ್ಯ'
  },
  {
    id: 'crop-recommendation',
    titleEn: 'Smart Crop Recommendation',
    titleKn: 'ಸ್ಮಾರ್ಟ್ ಬೆಳೆ ಶಿಫಾರಸು',
    descEn: 'AI-tailored crop recommendations based on Karnataka soil pH, NPK, season & water availability.',
    descKn: 'ಮಣ್ಣಿನ ಫಲವತ್ತತೆ, ಋತು ಮತ್ತು ನೀರಿನ ಲಭ್ಯತೆಗೆ ತಕ್ಕಂತೆ ಸೂಕ್ತ ಲಾಭದಾಯಕ ಬೆಳೆಗಳ ಸಲಹೆ.',
    icon: 'Sprout',
    badgeEn: 'Soil & Climate Matched',
    badgeKn: 'ಮಣ್ಣು-ಹವಾಮಾನ ಆಧಾರಿತ',
    section: 'A',
    categoryEn: 'Planning',
    categoryKn: 'ಯೋಜನೆ'
  },
  {
    id: 'weather-forecast',
    titleEn: 'Weather Forecast & Alerts',
    titleKn: 'ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ & ಎಚ್ಚರಿಕೆ',
    descEn: 'Hyperlocal 7-day weather forecast, rainfall probability, wind speed & extreme storm alerts.',
    descKn: '೭ ದಿನಗಳ ನಿಖರ ಮಳೆ ಮುನ್ಸೂಚನೆ, ತಾಪಮಾನ ಮತ್ತು ತೀವ್ರ ಹವಾಮಾನ ಎಚ್ಚರಿಕೆಗಳು.',
    icon: 'CloudRain',
    badgeEn: 'Real-time Radar',
    badgeKn: 'ನೈಜ ಸಮಯದ ಮಾಹಿತಿ',
    section: 'A',
    categoryEn: 'Climate',
    categoryKn: 'ಹವಾಮಾನ'
  },
  {
    id: 'ai-assistant',
    titleEn: 'AI Farming Assistant (Chatbot)',
    titleKn: 'AI ಕೃಷಿ ಸಹಾಯಕ (ಚಾಟ್‌ಬಾಟ್)',
    descEn: 'Ask any agronomy question in Kannada or English. Available 24/7 for farmers.',
    descKn: 'ಕನ್ನಡದಲ್ಲಿ ಕೃಷಿ, ರಸಗೊಬ್ಬರ ಮತ್ತು ಕೀಟ ನಿರ್ವಹಣೆ ಬಗ್ಗೆ ಯಾವುದೇ ಪ್ರಶ್ನೆ ಕೇಳಿ.',
    icon: 'BotMessageSquare',
    badgeEn: 'Kannada & English',
    badgeKn: 'ಕನ್ನಡ ಮತ್ತು ಇಂಗ್ಲಿಷ್',
    section: 'A',
    categoryEn: 'Advisory',
    categoryKn: 'ಸಲಹೆಗಾರ'
  },
  {
    id: 'plant-calculator',
    titleEn: 'Plant Calculator',
    titleKn: 'ಸಸಿ / ಗಿಡಗಳ ಲೆಕ್ಕಾಚಾರ',
    descEn: 'Calculate exact plants, rows, plants per row & sapling requirements by land area and crop spacing.',
    descKn: 'ಜಮೀನಿನ ವಿಸ್ತೀರ್ಣ ಮತ್ತು ಸಾಲಿನ ಅಂತರದ ಆಧಾರದ ಮೇಲೆ ಬೇಕಾದ ಗಿಡಗಳು ಹಾಗೂ ಬೀಜಗಳ ನಿಖರ ಲೆಕ್ಕಾಚಾರ.',
    icon: 'Calculator',
    badgeEn: 'Spacing & Saplings',
    badgeKn: 'ಅಂತರ ಮತ್ತು ಸಸಿ',
    section: 'A',
    categoryEn: 'Planning',
    categoryKn: 'ಯೋಜನೆ'
  },
  {
    id: 'fertilizer-irrigation',
    titleEn: 'Fertilizer & Irrigation Schedule',
    titleKn: 'ಗೊಬ್ಬರ & ನೀರಾವರಿ ನಿರ್ವಹಣೆ',
    descEn: 'Stage-wise fertilizer dosage timetable and precision irrigation water requirements.',
    descKn: 'ಬೆಳೆಯ ಪ್ರತಿ ಹಂತಕ್ಕೆ ತಕ್ಕಂತೆ ರಸಗೊಬ್ಬರ ಪ್ರಮಾಣ ಮತ್ತು ಹನಿ ನೀರಾವರಿ ವೇಳಾಪಟ್ಟಿ.',
    icon: 'Droplets',
    badgeEn: 'Stage-wise Plan',
    badgeKn: 'ಹಂತವಾರು ಯೋಜನೆ',
    section: 'A',
    categoryEn: 'Field Management',
    categoryKn: 'ಕ್ಷೇತ್ರ ನಿರ್ವಹಣೆ'
  },
  {
    id: 'market-prices',
    titleEn: 'Agricultural Market Prices (APMC)',
    titleKn: 'ಕೃಷಿ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು (APMC)',
    descEn: 'Live APMC Mandi rates across Karnataka, 30-day historical trends & 7-day AI price forecasts.',
    descKn: 'ಕರ್ನಾಟಕದ ಪ್ರಮುಖ APMC ಮಾರುಕಟ್ಟೆಗಳ ದೈನಂದಿನ ಧಾರಣೆ, ಹಿಂದಿನ ದರ ಮತ್ತು ಮುಂದಿನ ಬೆಲೆ ಅಂದಾಜು.',
    icon: 'TrendingUp',
    badgeEn: 'Live APMC & Trends',
    badgeKn: 'ನೇರ APMC ದರಗಳು',
    section: 'A',
    categoryEn: 'Finance',
    categoryKn: 'ಮಾರುಕಟ್ಟೆ'
  },
  {
    id: 'gov-schemes',
    titleEn: 'Government Schemes & Subsidies',
    titleKn: 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು & ಸಬ್ಸಿಡಿಗಳು',
    descEn: 'Verified Karnataka & Central schemes: Raitha Siri, Krishi Bhagya, PM-Kisan & direct portal links.',
    descKn: 'ರೈತ ಸಿರಿ, ಕೃಷಿ ಭಾಗ್ಯ, ಬೆಳೆ ವಿಮೆ ಮತ್ತು ಸಬ್ಸಿಡಿಗಳ ಅರ್ಹತೆ ಹಾಗೂ ಅರ್ಜಿ ವಿವರಗಳು.',
    icon: 'Landmark',
    badgeEn: 'Verified Schemes',
    badgeKn: 'ದೃಢೀಕೃತ ಯೋಜನೆಗಳು',
    section: 'A',
    categoryEn: 'Welfare',
    categoryKn: 'ಸರ್ಕಾರಿ ಸೌಲಭ್ಯ'
  },
  {
    id: 'farmer-community',
    titleEn: 'Farmer Community Forum',
    titleKn: 'ರೈತರ ಸಂವಾದ ವೇದಿಕೆ',
    descEn: 'Connect with fellow farmers, ask crop questions, post photos, share experiences and solutions.',
    descKn: 'ಇತರ ರೈತರೊಂದಿಗೆ ಚರ್ಚಿಸಿ, ಬೆಳೆಗಳ ಫೋಟೋ ಹಂಚಿಕೊಳ್ಳಿ ಮತ್ತು ಅನುಭವಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಿ.',
    icon: 'Users',
    badgeEn: 'Active Discussions',
    badgeKn: 'ರೈತರ ಚರ್ಚೆ',
    section: 'A',
    categoryEn: 'Social',
    categoryKn: 'ಸಮುದಾಯ'
  },
  {
    id: 'farmer-dashboard',
    titleEn: 'Farmer Master Dashboard',
    titleKn: 'ರೈತರ ಪ್ರಮುಖ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    descEn: 'All-in-one personalized portal: farm acreage, active crops, scan history, weather & tasks.',
    descKn: 'ನಿಮ್ಮ ಜಮೀನಿನ ವಿವರ, ಬೆಳೆಗಳು, ರೋಗ ಪತ್ತೆ ಇತಿಹಾಸ ಮತ್ತು ದೈನಂದಿನ ಕೃಷಿ ಕಾರ್ಯಗಳ ವರದಿ.',
    icon: 'LayoutDashboard',
    badgeEn: 'Personalized Hub',
    badgeKn: 'ವೈಯಕ್ತಿಕ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    section: 'A',
    categoryEn: 'Overview',
    categoryKn: 'ಅವಲೋಕನ'
  },

  // SECTION B: ADVANCED AI AND SMART FARMING FEATURES (11 to 20)
  {
    id: 'yield-prediction',
    titleEn: 'AI Crop Yield Prediction',
    titleKn: 'AI ಬೆಳೆ ಇಳುವರಿ ಅಂದಾಜು',
    descEn: 'Predict harvest quantity in quintals using rainfall, soil, acreage and fertilizer inputs.',
    descKn: 'ಮಳೆ, ಮಣ್ಣು ಮತ್ತು ನಿರ್ವಹಣೆಯನ್ನು ಆಧರಿಸಿ ಎಕರೆವಾರು ನಿರೀಕ್ಷಿತ ಇಳುವರಿಯನ್ನು ಲೆಕ್ಕಹಾಕಿ.',
    icon: 'BarChart3',
    badgeEn: 'Predictive Model',
    badgeKn: 'ಮುನ್ನೋಟ ಮಾದರಿ',
    section: 'B',
    categoryEn: 'Advanced AI',
    categoryKn: 'ಸುಧಾರಿತ AI'
  },
  {
    id: 'pest-detection',
    titleEn: 'AI Pest Detection & Defense',
    titleKn: 'ಕೀಟ ಪತ್ತೆ ಮತ್ತು ರಕ್ಷಣೆ',
    descEn: 'Upload insect/pest photos to identify species, affected crops and organic control methods.',
    descKn: 'ಬೆಳೆಗೆ ಬಾಧಿಸುವ ಕೀಟದ ಫೋಟೋ ತೆಗೆದು ಜೈವಿಕ ಹಾಗೂ ಸಾವಯವ ನಿಯಂತ್ರಣ ಕ್ರಮಗಳನ್ನು ತಿಳಿಯಿರಿ.',
    icon: 'Bug',
    badgeEn: 'Insect Vision AI',
    badgeKn: 'ಕೀಟ ವಿಶ್ಲೇಷಣೆ',
    section: 'B',
    categoryEn: 'Protection',
    categoryKn: 'ಸಂರಕ್ಷಣೆ'
  },
  {
    id: 'growth-monitoring',
    titleEn: 'Plant Growth Monitoring',
    titleKn: 'ಸಸ್ಯ ಬೆಳವಣಿಗೆಯ ಮೇಲ್ವಿಚಾರಣೆ',
    descEn: 'Upload periodic photos to track plant height, foliage health score and developmental milestones.',
    descKn: 'ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ ಬೆಳೆಯ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಬೆಳವಣಿಗೆಯ ಹಂತ ಮತ್ತು ಆರೋಗ್ಯವನ್ನು ಪರಿಶೀಲಿಸಿ.',
    icon: 'LineChart',
    badgeEn: 'Timeline Tracking',
    badgeKn: 'ಸಮಯಾವಧಿ ಪರಿಶೀಲನೆ',
    section: 'B',
    categoryEn: 'Monitoring',
    categoryKn: 'ಮೇಲ್ವಿಚಾರಣೆ'
  },
  {
    id: 'water-requirement',
    titleEn: 'Water Requirement Prediction',
    titleKn: 'ನೀರಿನ ಅಗತ್ಯತೆ ಅಂದಾಜು',
    descEn: 'Evapotranspiration & crop coefficient based irrigation requirement calculator in liters/acre.',
    descKn: 'ಹವಾಮಾನ ಮತ್ತು ಬೆಳೆಯ ಹಂತಕ್ಕೆ ಅನುಗುಣವಾಗಿ ಪ್ರತಿದಿನ ಬೇಕಾಗುವ ನೀರಿನ ನಿಖರ ಲೆಕ್ಕಾಚಾರ.',
    icon: 'Waves',
    badgeEn: 'Save 35% Water',
    badgeKn: '೩೫% ನೀರು ಉಳಿತಾಯ',
    section: 'B',
    categoryEn: 'Precision Water',
    categoryKn: 'ನೀರಾವರಿ ವಿಜ್ಞಾನ'
  },
  {
    id: 'crop-profit',
    titleEn: 'Crop Profit & Loss Calculator',
    titleKn: 'ಬೆಳೆ ಲಾಭ-ನಷ್ಟ ಲೆಕ್ಕಾಚಾರ',
    descEn: 'Input seed, labor, fertilizer, diesel & pesticide costs to calculate net revenue & ROI.',
    descKn: 'ಬೀಜ, ಕೂಲಿ, ಗೊಬ್ಬರ, ಕಟಾವು ಖರ್ಚು ಹಾಕಿ ನಿವ್ವಳ ಲಾಭ ಮತ್ತು ಹೂಡಿಕೆಯ ಮೇಲಿನ ಆದಾಯ ಲೆಕ್ಕಹಾಕಿ.',
    icon: 'Calculator',
    badgeEn: 'Financial ROI',
    badgeKn: 'ಆರ್ಥಿಕ ಲೆಕ್ಕಾಚಾರ',
    section: 'B',
    categoryEn: 'Agri Business',
    categoryKn: 'ಕೃಷಿ ವ್ಯಾಪಾರ'
  },
  {
    id: 'voice-assistant',
    titleEn: 'Voice Assistant (ಧ್ವನಿ ಸಹಾಯಕ)',
    titleKn: 'ಧ್ವನಿ ಸಹಾಯಕ (Voice AI)',
    descEn: 'Speak in Kannada or English to ask questions and hear audio answers read aloud.',
    descKn: 'ಮೈಕ್ರೋಫೋನ್ ಬಳಸಿ ಧ್ವನಿಯಲ್ಲೇ ಪ್ರಶ್ನೆ ಕೇಳಿ ಮತ್ತು ಮಾತಿನಲ್ಲೇ ಉತ್ತರವನ್ನು ಆಲಿಸಿ.',
    icon: 'Mic',
    badgeEn: 'Speech to Speech',
    badgeKn: 'ಧ್ವನಿ ಸಂಭಾಷಣೆ',
    section: 'B',
    categoryEn: 'Accessibility',
    categoryKn: 'ಧ್ವನಿ ಸೇವೆ'
  },
  {
    id: 'fertilizer-recommendation',
    titleEn: 'Fertilizer Recommendation AI',
    titleKn: 'ರಸಗೊಬ್ಬರ ಶಿಫಾರಸು AI',
    descEn: 'Precise kg/acre dosage calculation for Urea, DAP, MOP & organic bio-fertilizers.',
    descKn: 'ಮಣ್ಣಿನ ಪರೀಕ್ಷೆ ಆಧಾರದ ಮೇಲೆ ಯೂರಿಯಾ, ಡಿಎಪಿ, ಪೊಟ್ಯಾಷ್ ನಿಖರ ಪ್ರಮಾಣ ಮತ್ತು ಸುರಕ್ಷಿತ ಬಳಕೆ.',
    icon: 'Sparkles',
    badgeEn: 'Precision Dosing',
    badgeKn: 'ನಿಖರ ಡೋಸೇಜ್',
    section: 'B',
    categoryEn: 'Nutrition',
    categoryKn: 'ಪೋಷಕಾಂಶ'
  },
  {
    id: 'crop-calendar',
    titleEn: 'Dynamic Crop Calendar',
    titleKn: 'ಕೃಷಿ ಚಟುವಟಿಕೆ ಕ್ಯಾಲೆಂಡರ್',
    descEn: 'Interactive sowing-to-harvest schedule for Karnataka crops with push reminder targets.',
    descKn: 'ಬಿತ್ತನೆಯಿಂದ ಕಟಾವಿನವರೆಗೆ ಜಮೀನು ಸಿದ್ಧತೆ, ಕಳೆ ಕೀಳುವಿಕೆ, ಗೊಬ್ಬರ ಹಾಕುವ ದಿನಾಂಕಗಳ ವೇಳಾಪಟ್ಟಿ.',
    icon: 'Calendar',
    badgeEn: 'Karnataka Crops',
    badgeKn: 'ಕರ್ನಾಟಕ ಬೆಳೆಗಳು',
    section: 'B',
    categoryEn: 'Operations',
    categoryKn: 'ವೇಳಾಪಟ್ಟಿ'
  },
  {
    id: 'borewell-detection',
    titleEn: 'AI Borewell Point Detection',
    titleKn: 'AI ಬೋರ್‌ವೆಲ್ ಪಾಯಿಂಟ್ ಪತ್ತೆ',
    descEn: 'Interactive Google Maps elevation & drainage screening to identify potential groundwater zones.',
    descKn: 'ಗೂಗಲ್ ನಕ್ಷೆ ಮತ್ತು ಭೂಪ್ರದೇಶದ ಇಳಿಜಾರು ಆಧಾರದ ಮೇಲೆ ಸಂಭಾವ್ಯ ಕೊಳವೆಬಾವಿ ಸ್ಥಳಗಳನ್ನು ಗುರುತಿಸಿ.',
    icon: 'MapPin',
    badgeEn: 'Google Maps GIS',
    badgeKn: 'ಗೂಗಲ್ ಮ್ಯಾಪ್ GIS',
    section: 'B',
    categoryEn: 'Hydrogeology',
    categoryKn: 'ಜಲ ಅನ್ವೇಷಣೆ'
  },
  {
    id: 'smart-notifications',
    titleEn: 'Smart Agricultural Notifications',
    titleKn: 'ಸ್ಮಾರ್ಟ್ ಕೃಷಿ ಅಧಿಸೂಚನೆಗಳು',
    descEn: 'Personalized advisories: frost/rain warnings, fertilizer due dates & APMC rate alerts.',
    descKn: 'ಹವಾಮಾನ ವೈಪರೀತ್ಯ, ಕೀಟ ಬಾಧೆ ಎಚ್ಚರಿಕೆ ಮತ್ತು ಸಬ್ಸಿಡಿ ಕೊನೆಯ ದಿನಾಂಕಗಳ ತುರ್ತು ಮಾಹಿತಿ.',
    icon: 'BellRing',
    badgeEn: 'Timely Alerts',
    badgeKn: 'ಸಕಾಲಿಕ ಎಚ್ಚರಿಕೆ',
    section: 'B',
    categoryEn: 'Alerts Hub',
    categoryKn: 'ಎಚ್ಚರಿಕೆ ಕೇಂದ್ರ'
  }
];

export const MOCK_GOV_SCHEMES: GovernmentScheme[] = [
  {
    id: 'raitha-siri',
    nameEn: 'Karnataka Raitha Siri Scheme',
    nameKn: 'ಕರ್ನಾಟಕ ರೈತ ಸಿರಿ ಯೋಜನೆ',
    category: 'state',
    subsidyAmountEn: '₹10,000 per hectare for Millet Farmers',
    subsidyAmountKn: 'ಸಿರಿಧಾನ್ಯ ಬೆಳೆಯುವ ರೈತರಿಗೆ ಹೆಕ್ಟೇರ್‌ಗೆ ₹೧೦,೦೦೦ ನೇರ ಸಹಾಯಧನ',
    overviewEn: 'Special incentive scheme introduced by the Karnataka Agriculture Department to encourage cultivation of nutrient-rich millets (Siridhanya: Ragi, Jowar, Foxtail millet, Little millet). Financial assistance is credited directly via DBT to the farmer bank account registered in FRUITS.',
    overviewKn: 'ಸಿರಿಧಾನ್ಯ (ರಾಗಿ, ಜೋಳ, ನವಣೆ, ಸಾಮೆ ಇತ್ಯಾದಿ) ಬೆಳೆಯುವ ರೈತರನ್ನು ಪ್ರೋತ್ಸಾಹಿಸಲು ಕರ್ನಾಟಕ ಕೃಷಿ ಇಲಾಖೆಯಿಂದ ಹೆಕ್ಟೇರ್‌ಗೆ ₹೧೦,೦೦೦ ನೇರ ಸಹಾಯಧನವನ್ನು ಫ್ರೂಟ್ಸ್ ತಂತ್ರಾಂಶದ ಮೂಲಕ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ಜಮೆ ಮಾಡಲಾಗುತ್ತದೆ.',
    eligibilityEn: [
      'Farmer must be a resident of Karnataka with valid land records (Pahani/RTC).',
      'Land must be registered under FRUITS (Farmer Registration and Unified Beneficiary Information System).',
      'Cultivation of recognized millets (Ragi, Jowar, Bajra, Foxtail, Kodo, Barnyard, Little millet).',
      'Maximum assistance up to 2 hectares per farmer.'
    ],
    eligibilityKn: [
      'ಕರ್ನಾಟಕದ ಕೃಷಿ ಭೂಮಿ ಹೊಂದಿರುವ ಖಾಯಂ ರೈತರಾಗಿರಬೇಕು (ಆರ್‌ಟಿಸಿ/ಪಹಣಿ ಲಭ್ಯವಿರಬೇಕು).',
      'ಫ್ರೂಟ್ಸ್ (FRUITS) ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ನೋಂದಾಯಿತ ರೈತ ಗುರುತಿನ ಸಂಖ್ಯೆ (FID) ಹೊಂದಿರಬೇಕು.',
      'ಮಾನ್ಯತೆ ಪಡೆದ ಸಿರಿಧಾನ್ಯಗಳನ್ನು ಬೆಳೆದಿರಬೇಕು.',
      'ಪ್ರತಿ ರೈತರಿಗೆ ಗರಿಷ್ಠ ೨ ಹೆಕ್ಟೇರ್‌ವರೆಗೆ ಮಾತ್ರ ಸಹಾಯಧನ ಸೀಮಿತ.'
    ],
    requiredDocsEn: [
      'FRUITS ID (Farmer ID)',
      'Aadhaar Card copy linked to bank account',
      'RTC / Pahani of current agricultural year showing millet crop',
      'Bank passbook photocopy showing IFSC & Account number'
    ],
    requiredDocsKn: [
      'ಫ್ರೂಟ್ಸ್ ಐಡಿ (FRUITS ID / FID)',
      'ಆಧಾರ್ ಕಾರ್ಡ್ ಪ್ರತಿ',
      'ಚಾಲ್ತಿ ಸಾಲಿನ ಪಹಣಿ (RTC) - ಬೆಳೆ ನಮೂದಾಗಿರಬೇಕು',
      'ಬ್ಯಾಂಕ್ ಪಾಸ್ ಪುಸ್ತಕ ಪ್ರತಿ'
    ],
    applicationProcessEn: [
      'Ensure your land and crop are registered in the Karnataka Crop Survey (Bele Jarip) app.',
      'Visit the local Raitha Samparka Kendra (RSK) or apply via Seva Sindhu / FRUITS portal.',
      'Village Agricultural Officer inspects crop stand.',
      'Amount is disbursed directly to Aadhaar-seeded bank account via DBT.'
    ],
    applicationProcessKn: [
      'ಬೆಳೆ ಸಮೀಕ್ಷೆ (Crop Survey) ಆ್ಯಪ್‌ನಲ್ಲಿ ನಿಮ್ಮ ಸಿರಿಧಾನ್ಯ ಬೆಳೆ ಸಮೀಕ್ಷೆ ಆಗಿರುವುದನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
      'ಹತ್ತಿರದ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರಕ್ಕೆ (RSK) ಭೇಟಿ ನೀಡಿ ಅಥವಾ ಸೇವಾ ಸಿಂಧು / FRUITS ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.',
      'ಗ್ರಾಮ ಕೃಷಿ ಅಧಿಕಾರಿಯಿಂದ ಬೆಳೆ ದೃಢೀಕರಣ.',
      'ಸಹಾಯಧನವು ಆಧಾರ್ ಜೋಡಿತ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ನೇರವಾಗಿ ಜಮೆಯಾಗುತ್ತದೆ.'
    ],
    portalUrl: 'https://fruits.karnataka.gov.in',
    contactHelpline: '1800-425-3553 (Kisan Call Centre Karnataka)'
  },
  {
    id: 'krishi-bhagya',
    nameEn: 'Krishi Bhagya Scheme (Rainfed Agriculture)',
    nameKn: 'ಕೃಷಿ ಭಾಗ್ಯ ಯೋಜನೆ',
    category: 'state',
    subsidyAmountEn: 'Up to 80% Subsidy for Farm Ponds, Tarpaulins & Micro-Irrigation',
    subsidyAmountKn: 'ಕೃಷಿ ಹೊಂಡ, ಟಾರ್ಪಲಿನ್ ಮತ್ತು ಹನಿ ನೀರಾವರಿಗೆ ಶೇಕಡಾ ೮೦% ವರೆಗೆ ಸಬ್ಸಿಡಿ',
    overviewEn: 'State government initiative designed to ensure sustainable income for rainfed farmers in dry districts of Karnataka through rainwater harvesting, farm ponds (Krishi Honda), diesel pump sets and drip/sprinkler systems.',
    overviewKn: 'ಮಳೆಯಾಶ್ರಿತ ಪ್ರದೇಶಗಳ ರೈತರಿಗೆ ಮಳೆ ನೀರು ಸಂಗ್ರಹಿಸಿ ರಕ್ಷಣಾತ್ಮಕ ನೀರಾವರಿ ಕಲ್ಪಿಸಲು ಕೃಷಿ ಹೊಂಡ ನಿರ್ಮಾಣ, ಪಾಲಿಥೀನ್ ಹೊದಿಕೆ, ಡೀಸೆಲ್ ಪಂಪ್‌ಸೆಟ್ ಮತ್ತು ಹನಿ ನೀರಾವರಿಗೆ ಗರಿಷ್ಠ ಶೇ ೮೦% ಸಹಾಯಧನ.',
    eligibilityEn: [
      'Farmers residing in identified dry and rainfed taluks across Karnataka.',
      'Must own land with valid RTC in their name.',
      'SC/ST farmers receive up to 90% subsidy; General/OBC farmers receive up to 80% subsidy.',
      'Agreement to maintain the farm pond and safety fence.'
    ],
    eligibilityKn: [
      'ಕರ್ನಾಟಕದ ಮಳೆಯಾಶ್ರಿತ ಹಾಗೂ ಬರಪೀಡಿತ ತಾಲೂಕುಗಳ ರೈತರು.',
      'ರೈತರ ಹೆಸರಿನಲ್ಲಿ ಮಾನ್ಯತೆ ಪಡೆದ ಪಹಣಿ ಇರಬೇಕು.',
      'ಪರಿಶಿಷ್ಟ ಜಾತಿ ಮತ್ತು ಪರಿಶಿಷ್ಟ ಪಂಗಡದ ರೈತರಿಗೆ ಶೇ ೯೦% ಮತ್ತು ಇತರ ರೈತರಿಗೆ ಶೇ ೮೦% ಸಬ್ಸಿಡಿ.',
      'ಕೃಷಿ ಹೊಂಡದ ಸುತ್ತಲೂ ಸುರಕ್ಷತಾ ಬೇಲಿ ಅಳವಡಿಸಲು ಒಪ್ಪಿಗೆ.'
    ],
    requiredDocsEn: [
      'RTC / Pahani and Mutation extract',
      'Caste Certificate (for SC/ST subsidy benefits)',
      'Aadhaar Card and Passport size photo',
      'Bank Account details linked with NPCI'
    ],
    requiredDocsKn: [
      'ಆರ್‌ಟಿಸಿ / ಪಹಣಿ ಮತ್ತು ಮ್ಯುಟೇಷನ್ ಪ್ರತಿ',
      'ಜಾತಿ ಪ್ರಮಾಣ ಪತ್ರ (ಪ.ಜಾ/ಪ.ಪಂ ರೈತರಿಗೆ)',
      'ಆಧಾರ್ ಕಾರ್ಡ್ ಮತ್ತು ಭಾವಚಿತ್ರ',
      'ಬ್ಯಾಂಕ್ ಖಾತೆ ವಿವರ'
    ],
    applicationProcessEn: [
      'Submit form at local Raitha Samparka Kendra (RSK) or Taluk Assistant Director of Agriculture (ADA) office.',
      'Technical survey of the field location for runoff water collection.',
      'Sanction order issued for excavation.',
      'GPS tagged verification upon completion and subsidy release.'
    ],
    applicationProcessKn: [
      'ತಾಲೂಕು ಕೃಷಿ ಇಲಾಖೆ ಕಚೇರಿ ಅಥವಾ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರದಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.',
      'ಸ್ಥಳ ಪರಿಶೀಲನೆ ಮತ್ತು ಕೃಷಿ ಹೊಂಡದ ಅಳತೆ ನಿರ್ಧಾರ.',
      'ಕಾಮಗಾರಿ ಆದೇಶ ನೀಡಿದ ನಂತರ ಹೊಂಡ ನಿರ್ಮಾಣ.',
      'ಜಿಪಿಎಸ್ ಫೋಟೋ ತೆಗೆದು ಪರಿಶೀಲಿಸಿದ ನಂತರ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ಸಬ್ಸಿಡಿ ಜಮೆ.'
    ],
    portalUrl: 'https://raitamitra.karnataka.gov.in',
    contactHelpline: '080-22212861 (Karnataka Dept of Agriculture)'
  },
  {
    id: 'pm-kisan',
    nameEn: 'PM-Kisan Samman Nidhi Yojana',
    nameKn: 'ಪಿಎಂ-ಕಿಸಾನ್ ಸಮ್ಮಾನ್ ನಿಧಿ ಯೋಜನೆ',
    category: 'central',
    subsidyAmountEn: '₹6,000 per year in 3 equal installments of ₹2,000',
    subsidyAmountKn: 'ಪ್ರತಿ ವರ್ಷ ₹೬,೦೦೦ (ಮೂರು ಸಮಾನ ಕಂತುಗಳಲ್ಲಿ ₹೨,೦೦೦)',
    overviewEn: 'Central Sector scheme providing income support of ₹6,000 per year to all landholding farmer families across the country in three equal installments every four months.',
    overviewKn: 'ದೇಶದ ಎಲ್ಲಾ ಭೂಮಾಲಿಕ ರೈತ ಕುಟುಂಬಗಳಿಗೆ ಆದಾಯ ಬೆಂಬಲವಾಗಿ ವಾರ್ಷಿಕ ₹೬,೦೦೦ ಗಳನ್ನು ತಲಾ ₹೨,೦೦೦ ಗಳಂತೆ ಮೂರು ಕಂತುಗಳಲ್ಲಿ ನೇರವಾಗಿ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ನೀಡುವ ಕೇಂದ್ರ ಯೋಜನೆ.',
    eligibilityEn: [
      'All landholding farmers with cultivable land in their names.',
      'eKYC must be completed via OTP, Biometric or Face Authentication.',
      'Aadhaar seeded bank account.'
    ],
    eligibilityKn: [
      'ತಮ್ಮ ಹೆಸರಿನಲ್ಲಿ ಸಾಗುವಳಿ ಭೂಮಿ ಹೊಂದಿರುವ ಎಲ್ಲಾ ರೈತ ಕುಟುಂಬಗಳು.',
      'ಇ-ಕೆವೈಸಿ (eKYC) ಕಡ್ಡಾಯವಾಗಿ ಪೂರ್ಣಗೊಂಡಿರಬೇಕು.',
      'ಆಧಾರ್ ಲಿಂಕ್ ಆಗಿರುವ ಸಕ್ರಿಯ ಬ್ಯಾಂಕ್ ಖಾತೆ.'
    ],
    requiredDocsEn: [
      'Aadhaar Card',
      'Land Ownership document (RTC/Pahani)',
      'Active mobile number linked with Aadhaar for eKYC OTP'
    ],
    requiredDocsKn: [
      'ಆಧಾರ್ ಕಾರ್ಡ್',
      'ಭೂ ಮಾಲೀಕತ್ವದ ದಾಖಲೆ (ಪಹಣಿ/RTC)',
      'ಆಧಾರ್ ಲಿಂಕ್ ಆಗಿರುವ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ'
    ],
    applicationProcessEn: [
      'Register online at pmkisan.gov.in or visit Karnataka Grama One / CSC centre.',
      'Fill farmer details, land survey number, Aadhaar and bank account.',
      'District level verification.',
      'Direct benefit transfer directly into bank account.'
    ],
    applicationProcessKn: [
      'pmkisan.gov.in ವೆಬ್‌ಸೈಟ್ ಅಥವಾ ಗ್ರಾಮ ಒನ್ ಕೇಂದ್ರದಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.',
      'ರೈತರ ವಿವರ, ಸರ್ವೇ ನಂಬರ್, ಆಧಾರ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ.',
      'ತಾಲೂಕು ಮಟ್ಟದಲ್ಲಿ ಪರಿಶೀಲನೆ.',
      'ಕಂತುಗಳ ಹಣ ನೇರವಾಗಿ ಖಾತೆಗೆ ಜಮೆ.'
    ],
    portalUrl: 'https://pmkisan.gov.in',
    contactHelpline: '155261 / 011-24300606'
  },
  {
    id: 'pmfby',
    nameEn: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    nameKn: 'ಪ್ರಧಾನ ಮಂತ್ರಿ ಫಸಲ್ ಬಿಮಾ ಯೋಜನೆ (ಬೆಳೆ ವಿಮೆ)',
    category: 'central',
    subsidyAmountEn: 'Comprehensive Crop Insurance against Drought, Flood & Pest attacks',
    subsidyAmountKn: 'ಬರ, ನೆರೆ ಹಾಗೂ ಕೀಟ ಬಾಧೆಯಿಂದ ಉಂಟಾಗುವ ಬೆಳೆ ನಷ್ಟಕ್ಕೆ ಸಂಪೂರ್ಣ ವಿಮಾ ಪರಿಹಾರ',
    overviewEn: 'Flagship crop insurance scheme protecting Karnataka farmers from unseasonal rainfall, drought, floods, pest epidemics, and localized post-harvest losses. Farmers pay nominal premium (1.5% for Rabi, 2% for Kharif, 5% for horticultural crops), while government subsidizes the rest.',
    overviewKn: 'ಅಕಾಲಿಕ ಮಳೆ, ಬರ, ಕೀಟ ಬಾಧೆ ಅಥವಾ ನೆರೆಯಿಂದ ಬೆಳೆ ಹಾಳಾದಾಗ ರೈತರಿಗೆ ಆರ್ಥಿಕ ನಷ್ಟ ತುಂಬಿಕೊಡುವ ವಿಮೆ. ರೈತರು ಅತ್ಯಂತ ಕಡಿಮೆ ಪ್ರೀಮಿಯಂ (ಮುಂಗಾರು ಬೆಳೆಗೆ ೨%, ಹಿಂಗಾರು ಬೆಳೆಗೆ ೧.೫%, ವಾಣಿಜ್ಯ ಬೆಳೆಗೆ ೫%) ಪಾವತಿಸಿದರೆ ಉಳಿದ ಮೊತ್ತವನ್ನು ಸರ್ಕಾರವೇ ಭರಿಸುತ್ತದೆ.',
    eligibilityEn: [
      'All farmers cultivating notified crops in notified areas (both loanee and non-loanee).',
      'Sharecroppers and tenant farmers eligible with appropriate proof.',
      'Enrollment within notified seasonal cut-off dates.'
    ],
    eligibilityKn: [
      'ಅಧಿಸೂಚಿತ ಪ್ರದೇಶದಲ್ಲಿ ಅಧಿಸೂಚಿತ ಬೆಳೆ ಬೆಳೆಯುವ ಸಾಲ ಪಡೆದ ಮತ್ತು ಸಾಲ ಪಡೆಯದ ಎಲ್ಲಾ ರೈತರು.',
      'ಗೇಣಿ ರೈತರಿಗೂ ಅವಕಾಶವಿದೆ.',
      'ನಿಗದಿತ ಕೊನೆಯ ದಿನಾಂಕದೊಳಗೆ ನೋಂದಣಿ ಮಾಡಿಸಿರಬೇಕು.'
    ],
    requiredDocsEn: [
      'RTC / Pahani of current crop season',
      'Proposal form signed by farmer',
      'Sowing certificate / Self-declaration of sown crop',
      'Aadhaar and Bank Passbook'
    ],
    requiredDocsKn: [
      'ಚಾಲ್ತಿ ಸಾಲಿನ ಪಹಣಿ (RTC)',
      'ವಿಮಾ ಅರ್ಜಿ ನಮೂನೆ',
      'ಬಿತ್ತನೆ ದೃಢೀಕರಣ ಪತ್ರ',
      'ಆಧಾರ್ ಮತ್ತು ಬ್ಯಾಂಕ್ ಪಾಸ್ ಪುಸ್ತಕ'
    ],
    applicationProcessEn: [
      'Apply at Samrakshane portal (samrakshane.karnataka.gov.in) or nearby bank/Grama One.',
      'Pay small subsidized premium.',
      'In case of mid-season calamity, report crop damage within 72 hours via Crop Insurance app.',
      'Insurance claim assessed via crop cutting experiments and remote sensing.'
    ],
    applicationProcessKn: [
      'ಕರ್ನಾಟಕ ಸಂರಕ್ಷಣೆ ಪೋರ್ಟಲ್ (samrakshane.karnataka.gov.in) ಅಥವಾ ಗ್ರಾಮ ಒನ್ ಮೂಲಕ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.',
      'ನಿಗದಿತ ಪ್ರೀಮಿಯಂ ಶುಲ್ಕ ಪಾವತಿಸಿ.',
      'ನೈಸರ್ಗಿಕ ವಿಕೋಪ ಉಂಟಾದರೆ ೭೨ ಗಂಟೆಗಳ ಒಳಗೆ ಕ್ರಾಪ್ ಇನ್ಶೂರೆನ್ಸ್ ಆ್ಯಪ್‌ನಲ್ಲಿ ಮಾಹಿತಿ ನೀಡಿ.',
      'ಪರಿಶೀಲನೆ ನಡೆಸಿ ನೇರವಾಗಿ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ಪರಿಹಾರ ಜಮೆ ಮಾಡಲಾಗುತ್ತದೆ.'
    ],
    portalUrl: 'https://samrakshane.karnataka.gov.in',
    contactHelpline: '1800-180-1551'
  },
  {
    id: 'ganga-kalyana',
    nameEn: 'Ganga Kalyana Scheme (Irrigation Borewells)',
    nameKn: 'ಗಂಗಾ ಕಲ್ಯಾಣ ಯೋಜನೆ',
    category: 'state',
    subsidyAmountEn: 'Free Borewell Drilling, Submersible Pump & Electrification up to ₹4,00,000',
    subsidyAmountKn: 'ಉಚಿತ ಕೊಳವೆ ಬಾವಿ ಕೊರೆಯುವಿಕೆ, ಪಂಪ್‌ಸೆಟ್ ಮತ್ತು ವಿದ್ಯುದ್ದೀಕರಣ (ಗರಿಷ್ಠ ₹೪,೦೦,೦೦೦ ವರೆಗೆ)',
    overviewEn: 'Karnataka government scheme implemented through Dr. B.R. Ambedkar Development Corporation and KDDC providing free individual and collective borewells, pump sets, and power connection to small and marginal farmers belonging to SC, ST, and backward communities.',
    overviewKn: 'ಪರಿಶಿಷ್ಟ ಜಾತಿ, ಪರಿಶಿಷ್ಟ ಪಂಗಡ ಹಾಗೂ ಹಿಂದುಳಿದ ವರ್ಗಗಳ ಸಣ್ಣ ಮತ್ತು ಅತಿ ಸಣ್ಣ ರೈತರ ಒಣ ಜಮೀನುಗಳಿಗೆ ಉಚಿತವಾಗಿ ಕೊಳವೆಬಾವಿ ಕೊರೆದು, ಪಂಪ್‌ಸೆಟ್ ಅಳವಡಿಸಿ, ವಿದ್ಯುತ್ ಸಂಪರ್ಕ ಕಲ್ಪಿಸುವ ಮಹತ್ವದ ಯೋಜನೆ.',
    eligibilityEn: [
      'Small and marginal farmers of Karnataka belonging to SC, ST, or notified backward classes.',
      'Annual family income below ₹1,50,000 in rural areas.',
      'Applicant must own a minimum of 1 to 5 acres of dry land without prior irrigation source.'
    ],
    eligibilityKn: [
      'ಕರ್ನಾಟಕದ ಪರಿಶಿಷ್ಟ ಜಾತಿ, ಪ.ಪಂಗಡ ಅಥವಾ ಹಿಂದುಳಿದ ವರ್ಗದ ಸಣ್ಣ/ಅತಿ ಸಣ್ಣ ರೈತರು.',
      'ಗ್ರಾಮೀಣ ಪ್ರದೇಶದಲ್ಲಿ ವಾರ್ಷಿಕ ಕುಟುಂಬ ಆದಾಯ ₹೧,೫೦,೦೦೦ ಕ್ಕಿಂತ ಕಡಿಮೆ ಇರಬೇಕು.',
      'ಕನಿಷ್ಠ ೧ ರಿಂದ ೫ ಎಕರೆ ಒಣ ಜಮೀನು ಹೊಂದಿರಬೇಕು ಮತ್ತು ಬೇರೆ ನೀರಾವರಿ ಮೂಲ ಇರಬಾರದು.'
    ],
    requiredDocsEn: [
      'Caste and Income Certificate issued by Tahsildar (RDPR/Nadakacheri)',
      'RTC / Pahani and 15-year encumbrance certificate (EC)',
      'Small/Marginal Farmer Certificate',
      'Aadhaar Card and Bank details'
    ],
    requiredDocsKn: [
      'ತಹಶೀಲ್ದಾರ್ ನೀಡಿದ ಜಾತಿ ಮತ್ತು ಆದಾಯ ಪ್ರಮಾಣ ಪತ್ರ',
      'ಪಹಣಿ (RTC) ಮತ್ತು ೧೫ ವರ್ಷಗಳ ಋಣಭಾರ ಪ್ರಮಾಣ ಪತ್ರ (EC)',
      'ಸಣ್ಣ/ಅತಿ ಸಣ್ಣ ರೈತ ಪ್ರಮಾಣ ಪತ್ರ',
      'ಆಧಾರ್ ಕಾರ್ಡ್ ಪ್ರತಿ'
    ],
    applicationProcessEn: [
      'Apply online via Seva Sindhu portal (sevasindhu.karnataka.gov.in) when applications open.',
      'MLA led taluk committee selects beneficiaries based on hydrogeological survey.',
      'State corporation assigns drilling agency.',
      'Free execution of drilling, pump installation, and pump house.'
    ],
    applicationProcessKn: [
      'ಸೇವಾ ಸಿಂಧು ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಅರ್ಜಿ ಆಹ್ವಾನಿಸಿದಾಗ ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.',
      'ತಾಲೂಕು ಮಟ್ಟದ ಶಾಸಕರ ಸಮಿತಿಯಿಂದ ಫಲಾನುಭವಿಗಳ ಆಯ್ಕೆ.',
      'ಭೂವಿಜ್ಞಾನಿಗಳಿಂದ ನೀರಿನ ಪಾಯಿಂಟ್ ಗುರುತಿಸುವಿಕೆ.',
      'ನಿಗಮದ ವತಿಯಿಂದ ಉಚಿತ ಬೋರ್‌ವೆಲ್ ಕೊರೆದು ಮೋಟಾರ್ ಪಂಪ್ ಅಳವಡಿಕೆ.'
    ],
    portalUrl: 'https://kdk.karnataka.gov.in',
    contactHelpline: '080-22261789'
  },
  {
    id: 'kcc',
    nameEn: 'Kisan Credit Card (Subsidized Farm Credit)',
    nameKn: 'ಕಿಸಾನ್ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್ (ಕೆಸಿಸಿ ಸಾಲ)',
    category: 'central',
    subsidyAmountEn: 'Crop Loans up to ₹3,00,000 at concessional 4% interest (with subvention)',
    subsidyAmountKn: 'ಶೇಕಡಾ ೪% ಬಡ್ಡಿ ದರದಲ್ಲಿ ₹೩,೦೦,೦೦೦ ವರೆಗೆ ರಿಯಾಯಿತಿ ಕೃಷಿ ಸಾಲ',
    overviewEn: 'Provides timely and adequate credit to farmers for crop cultivation, purchase of fertilizers, seeds, and farm maintenance with government interest subvention.',
    overviewKn: 'ರೈತರಿಗೆ ಬೀಜ, ಗೊಬ್ಬರ, ಕೀಟನಾಶಕ ಖರೀದಿ ಮತ್ತು ಬೆಳೆ ವೆಚ್ಚಕ್ಕಾಗಿ ಬ್ಯಾಂಕ್‌ಗಳಿಂದ ಶೇ ೪% ರಿಯಾಯಿತಿ ಬಡ್ಡಿದರದಲ್ಲಿ ಸುಲಭವಾಗಿ ಸಾಲ ಒದಗಿಸುವ ಕಾರ್ಡ್.',
    eligibilityEn: [
      'All farmers, individual or joint borrowers, who are owner cultivators.',
      'Tenant farmers, oral lessees, and sharecroppers.',
      'Self Help Groups (SHGs) or Joint Liability Groups (JLGs) of farmers.'
    ],
    eligibilityKn: [
      'ಸ್ವಂತ ಕೃಷಿ ಭೂಮಿ ಹೊಂದಿರುವ ಎಲ್ಲಾ ಸಣ್ಣ ಮತ್ತು ದೊಡ್ಡ ರೈತರು.',
      'ಗೇಣಿದಾರರು ಮತ್ತು ಜಂಟಿ ಹೊಣೆಗಾರಿಕೆ ಗುಂಪುಗಳ ರೈತರು.',
      'ಉತ್ತಮ ಬ್ಯಾಂಕಿಂಗ್ ಕ್ರೆಡಿಟ್ ಇತಿಹಾಸ ಹೊಂದಿರುವವರು.'
    ],
    requiredDocsEn: [
      'Duly filled KCC application form',
      'RTC / Land records proving cultivation area',
      'Aadhaar Card and Voter ID',
      'Two passport size photographs'
    ],
    requiredDocsKn: [
      'ಭರ್ತಿ ಮಾಡಿದ ಕೆಸಿಸಿ ಅರ್ಜಿ ನಮೂನೆ',
      'ಆರ್‌ಟಿಸಿ / ಪಹಣಿ ದಾಖಲೆಗಳು',
      'ಆಧಾರ್ ಕಾರ್ಡ್',
      'ಪಾಸ್‌ಪೋರ್ಟ್ ಅಳತೆಯ ಭಾವಚಿತ್ರಗಳು'
    ],
    applicationProcessEn: [
      'Visit local cooperative bank, Regional Rural Bank (KVGB / PKGB), or commercial bank branch.',
      'Submit land documents and crop declaration.',
      'Loan limit fixed based on scale of finance for your crops.',
      'RuPay KCC debit card issued for ATM and POS withdrawals.'
    ],
    applicationProcessKn: [
      'ಸ್ಥಳೀಯ ಸಹಕಾರ ಬ್ಯಾಂಕ್, ಗ್ರಾಮೀಣ ಬ್ಯಾಂಕ್ ಅಥವಾ ರಾಷ್ಟ್ರೀಕೃತ ಬ್ಯಾಂಕಿಗೆ ಭೇಟಿ ನೀಡಿ.',
      'ಪಹಣಿ ಮತ್ತು ಬೆಳೆ ವಿವರ ಸಲ್ಲಿಸಿ.',
      'ಬೆಳೆ ಅನುಸಾರ ಸಾಲದ ಮಿತಿ ಮಂಜೂರು.',
      'ಎಟಿಎಂನಲ್ಲಿ ಹಣ ಪಡೆಯಲು ರುಪೇ ಕೆಸಿಸಿ ಕಾರ್ಡ್ ನೀಡಲಾಗುತ್ತದೆ.'
    ],
    portalUrl: 'https://myscheme.gov.in/schemes/kcc',
    contactHelpline: '1800-11-5526'
  }
];

export const MOCK_MARKET_PRICES: MarketPriceItem[] = [
  {
    id: 'm1',
    cropNameEn: 'Tomato (ಹೈಬ್ರಿಡ್ ಟೊಮೆಟೊ)',
    cropNameKn: 'ಹೈಬ್ರಿಡ್ ಟೊಮೆಟೊ',
    marketNameEn: 'Kolar APMC Market',
    marketNameKn: 'ಕೋಲಾರ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ',
    districtEn: 'Kolar',
    districtKn: 'ಕೋಲಾರ',
    currentPrice: 2200,
    modalPrice: 2150,
    minPrice: 1700,
    maxPrice: 2600,
    changePercent: 6.8,
    lat: 13.1362,
    lng: 78.1348,
    historicalTrend: [
      { date: '15 Oct', price: 1650 },
      { date: '22 Oct', price: 1800 },
      { date: '29 Oct', price: 1950 },
      { date: '05 Nov', price: 2050 },
      { date: '12 Nov', price: 2200 }
    ],
    aiForecast7Days: [
      { day: 'Day +1', predictedPrice: 2250, trend: 'up' },
      { day: 'Day +2', predictedPrice: 2280, trend: 'up' },
      { day: 'Day +3', predictedPrice: 2310, trend: 'up' },
      { day: 'Day +4', predictedPrice: 2290, trend: 'stable' },
      { day: 'Day +5', predictedPrice: 2350, trend: 'up' },
      { day: 'Day +6', predictedPrice: 2380, trend: 'up' },
      { day: 'Day +7', predictedPrice: 2400, trend: 'up' }
    ]
  },
  {
    id: 'm2',
    cropNameEn: 'Finger Millet / Ragi (ರಾಗಿ)',
    cropNameKn: 'ರಾಗಿ (ಎಂಆರ್-೧)',
    marketNameEn: 'Yeshwanthpur APMC, Bengaluru',
    marketNameKn: 'ಯಶವಂತಪುರ ಎಪಿಎಂಸಿ, ಬೆಂಗಳೂರು',
    districtEn: 'Bengaluru Urban',
    districtKn: 'ಬೆಂಗಳೂರು ನಗರ',
    currentPrice: 3850,
    modalPrice: 3800,
    minPrice: 3600,
    maxPrice: 4100,
    changePercent: 1.8,
    lat: 13.0238,
    lng: 77.5505,
    historicalTrend: [
      { date: '15 Oct', price: 3700 },
      { date: '22 Oct', price: 3720 },
      { date: '29 Oct', price: 3780 },
      { date: '05 Nov', price: 3820 },
      { date: '12 Nov', price: 3850 }
    ],
    aiForecast7Days: [
      { day: 'Day +1', predictedPrice: 3860, trend: 'stable' },
      { day: 'Day +2', predictedPrice: 3870, trend: 'stable' },
      { day: 'Day +3', predictedPrice: 3900, trend: 'up' },
      { day: 'Day +4', predictedPrice: 3910, trend: 'up' },
      { day: 'Day +5', predictedPrice: 3920, trend: 'stable' },
      { day: 'Day +6', predictedPrice: 3950, trend: 'up' },
      { day: 'Day +7', predictedPrice: 3960, trend: 'up' }
    ]
  },
  {
    id: 'm3',
    cropNameEn: 'Paddy / Sona Masoori (ಭತ್ತ)',
    cropNameKn: 'ಸೋನಾ ಮಸೂರಿ ಭತ್ತ',
    marketNameEn: 'Raichur APMC Market',
    marketNameKn: 'ರಾಯಚೂರು ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ',
    districtEn: 'Raichur',
    districtKn: 'ರಾಯಚೂರು',
    currentPrice: 2650,
    modalPrice: 2600,
    minPrice: 2400,
    maxPrice: 2850,
    changePercent: -1.2,
    lat: 16.2076,
    lng: 77.3463,
    historicalTrend: [
      { date: '15 Oct', price: 2750 },
      { date: '22 Oct', price: 2700 },
      { date: '29 Oct', price: 2680 },
      { date: '05 Nov', price: 2660 },
      { date: '12 Nov', price: 2650 }
    ],
    aiForecast7Days: [
      { day: 'Day +1', predictedPrice: 2640, trend: 'stable' },
      { day: 'Day +2', predictedPrice: 2650, trend: 'stable' },
      { day: 'Day +3', predictedPrice: 2670, trend: 'up' },
      { day: 'Day +4', predictedPrice: 2690, trend: 'up' },
      { day: 'Day +5', predictedPrice: 2700, trend: 'up' },
      { day: 'Day +6', predictedPrice: 2720, trend: 'up' },
      { day: 'Day +7', predictedPrice: 2750, trend: 'up' }
    ]
  },
  {
    id: 'm4',
    cropNameEn: 'Onion (ಈರುಳ್ಳಿ)',
    cropNameKn: 'ಹುಬ್ಬಳ್ಳಿ ಈರುಳ್ಳಿ',
    marketNameEn: 'Hubballi APMC Market (Amargol)',
    marketNameKn: 'ಅಮರಗೋಳ ಎಪಿಎಂಸಿ, ಹುಬ್ಬಳ್ಳಿ',
    districtEn: 'Dharwad',
    districtKn: 'ಧಾರವಾಡ',
    currentPrice: 3200,
    modalPrice: 3100,
    minPrice: 2400,
    maxPrice: 3600,
    changePercent: 12.5,
    lat: 15.3924,
    lng: 75.1054,
    historicalTrend: [
      { date: '15 Oct', price: 2400 },
      { date: '22 Oct', price: 2600 },
      { date: '29 Oct', price: 2850 },
      { date: '05 Nov', price: 3000 },
      { date: '12 Nov', price: 3200 }
    ],
    aiForecast7Days: [
      { day: 'Day +1', predictedPrice: 3250, trend: 'up' },
      { day: 'Day +2', predictedPrice: 3300, trend: 'up' },
      { day: 'Day +3', predictedPrice: 3280, trend: 'stable' },
      { day: 'Day +4', predictedPrice: 3260, trend: 'down' },
      { day: 'Day +5', predictedPrice: 3240, trend: 'down' },
      { day: 'Day +6', predictedPrice: 3200, trend: 'down' },
      { day: 'Day +7', predictedPrice: 3150, trend: 'down' }
    ]
  },
  {
    id: 'm5',
    cropNameEn: 'Arecanut / Chali (ಅಡಿಕೆ ಚಾಲಿ)',
    cropNameKn: 'ಅಡಿಕೆ (ಚಾಲಿ)',
    marketNameEn: 'Shivamogga APMC Market',
    marketNameKn: 'ಶಿವಮೊಗ್ಗ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ',
    districtEn: 'Shivamogga',
    districtKn: 'ಶಿವಮೊಗ್ಗ',
    currentPrice: 48500,
    modalPrice: 48000,
    minPrice: 46000,
    maxPrice: 51200,
    changePercent: 3.2,
    lat: 13.9299,
    lng: 75.5681,
    historicalTrend: [
      { date: '15 Oct', price: 46500 },
      { date: '22 Oct', price: 47200 },
      { date: '29 Oct', price: 47800 },
      { date: '05 Nov', price: 48100 },
      { date: '12 Nov', price: 48500 }
    ],
    aiForecast7Days: [
      { day: 'Day +1', predictedPrice: 48600, trend: 'stable' },
      { day: 'Day +2', predictedPrice: 48900, trend: 'up' },
      { day: 'Day +3', predictedPrice: 49200, trend: 'up' },
      { day: 'Day +4', predictedPrice: 49400, trend: 'up' },
      { day: 'Day +5', predictedPrice: 49500, trend: 'stable' },
      { day: 'Day +6', predictedPrice: 49800, trend: 'up' },
      { day: 'Day +7', predictedPrice: 50000, trend: 'up' }
    ]
  },
  {
    id: 'm6',
    cropNameEn: 'Maize / Corn (ಮೆಕ್ಕೆಜೋಳ)',
    cropNameKn: 'ಮೆಕ್ಕೆಜೋಳ',
    marketNameEn: 'Davanagere APMC Market',
    marketNameKn: 'ದಾವಣಗೆರೆ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ',
    districtEn: 'Davanagere',
    districtKn: 'ದಾವಣಗೆರೆ',
    currentPrice: 2180,
    modalPrice: 2150,
    minPrice: 1950,
    maxPrice: 2320,
    changePercent: 2.1,
    lat: 14.4644,
    lng: 75.9218,
    historicalTrend: [
      { date: '15 Oct', price: 2050 },
      { date: '22 Oct', price: 2080 },
      { date: '29 Oct', price: 2110 },
      { date: '05 Nov', price: 2150 },
      { date: '12 Nov', price: 2180 }
    ],
    aiForecast7Days: [
      { day: 'Day +1', predictedPrice: 2190, trend: 'stable' },
      { day: 'Day +2', predictedPrice: 2200, trend: 'stable' },
      { day: 'Day +3', predictedPrice: 2220, trend: 'up' },
      { day: 'Day +4', predictedPrice: 2240, trend: 'up' },
      { day: 'Day +5', predictedPrice: 2250, trend: 'up' },
      { day: 'Day +6', predictedPrice: 2270, trend: 'up' },
      { day: 'Day +7', predictedPrice: 2290, trend: 'up' }
    ]
  },
  {
    id: 'm7',
    cropNameEn: 'Cotton / Kapas (ಹತ್ತಿ)',
    cropNameKn: 'ಹತ್ತಿ (ಕಪಾಸ್)',
    marketNameEn: 'Belagavi APMC Market',
    marketNameKn: 'ಬೆಳಗಾವಿ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ',
    districtEn: 'Belagavi',
    districtKn: 'ಬೆಳಗಾವಿ',
    currentPrice: 7450,
    modalPrice: 7350,
    minPrice: 6900,
    maxPrice: 7800,
    changePercent: -0.8,
    lat: 15.8497,
    lng: 74.4977,
    historicalTrend: [
      { date: '15 Oct', price: 7600 },
      { date: '22 Oct', price: 7550 },
      { date: '29 Oct', price: 7500 },
      { date: '05 Nov', price: 7480 },
      { date: '12 Nov', price: 7450 }
    ],
    aiForecast7Days: [
      { day: 'Day +1', predictedPrice: 7450, trend: 'stable' },
      { day: 'Day +2', predictedPrice: 7480, trend: 'stable' },
      { day: 'Day +3', predictedPrice: 7520, trend: 'up' },
      { day: 'Day +4', predictedPrice: 7550, trend: 'up' },
      { day: 'Day +5', predictedPrice: 7580, trend: 'up' },
      { day: 'Day +6', predictedPrice: 7620, trend: 'up' },
      { day: 'Day +7', predictedPrice: 7660, trend: 'up' }
    ]
  }
];

export const MOCK_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'post-1',
    authorName: 'Shankarappa Gowda',
    authorLocation: 'Mandya (ಮಂಡ್ಯ)',
    title: 'How to manage Fall Armyworm in 30-day Maize? (ಮೆಕ್ಕೆಜೋಳದಲ್ಲಿ ಸೈನಿಕ ಹುಳು)',
    content: 'Namaskara farmers! In my 4-acre hybrid maize plot near Maddur, I noticed whorl feeding and sawdust frass from Fall Armyworm (ಸೈನಿಕ ಹುಳು). What is the best organic spray or bio-pesticide before going for chemicals?',
    cropTag: 'Maize (ಮೆಕ್ಕೆಜೋಳ)',
    createdAt: '2 hours ago',
    likes: 18,
    isLiked: false,
    comments: [
      {
        id: 'c1',
        author: 'Dr. Basavaraj (KVK Mandya)',
        content: 'Spray Bacillus thuringiensis (Bt) @ 2g/litre water or Metarhizium anisopliae @ 5ml/litre in evening hours directing into the central whorl. Also place 4 pheromone traps per acre.',
        createdAt: '1 hour ago'
      },
      {
        id: 'c2',
        author: 'Manjunath',
        content: 'Mixing neem cake in soil at 100kg/acre during earthing up gave good results in our village.',
        createdAt: '30 mins ago'
      }
    ]
  },
  {
    id: 'post-2',
    authorName: 'Ramesh Patil',
    authorLocation: 'Belagavi (ಬೆಳಗಾವಿ)',
    title: 'Drip fertigation schedule for sugarcane during summer',
    content: 'We shifted from furrow flooding to inline drip with 16mm laterals for Co-86032 cane. Water saving is around 45% and tillering is uniform. Happy to share my fertigation tank setup pictures with anyone interested!',
    cropTag: 'Sugarcane (ಕಬ್ಬು)',
    createdAt: '6 hours ago',
    likes: 34,
    isLiked: true,
    comments: [
      {
        id: 'c3',
        author: 'Somashekhar',
        content: 'Which venturi injector size did you use for 3 hp motor?',
        createdAt: '4 hours ago'
      }
    ]
  },
  {
    id: 'post-3',
    authorName: 'Lakshmi Devi',
    authorLocation: 'Kolar (ಕೋಲಾರ)',
    title: 'Mulching film for Tomato has doubled moisture retention',
    content: 'Using 25 micron silver-black plastic mulch in Srinivasapur. Weed growth reduced completely and fruit rot reduced during unexpected drizzle. Highly recommend trying with Raitha Samparka Kendra subsidy!',
    cropTag: 'Tomato (ಟೊಮೆಟೊ)',
    createdAt: '1 day ago',
    likes: 42,
    isLiked: false,
    comments: [
      {
        id: 'c4',
        author: 'Prashanth Gowda',
        content: 'Did you apply basal fertilizer before laying the mulch sheet?',
        createdAt: '18 hours ago'
      }
    ]
  }
];

export const MOCK_NOTIFICATIONS: SmartNotification[] = [
  {
    id: 'notif-1',
    category: 'weather',
    titleEn: 'Rainfall Alert: Moderate to Heavy Showers',
    titleKn: 'ಮಳೆ ಎಚ್ಚರಿಕೆ: ಸಾಧಾರಣದಿಂದ ಭಾರಿ ಮಳೆ ಸಾಧ್ಯತೆ',
    messageEn: 'IMD Bengaluru predicts thunder showers in South Interior Karnataka (Mandya, Mysuru, Ramanagara) over the next 48 hours. Postpone foliar spraying.',
    messageKn: 'ಮುಂದಿನ ೪೮ ಗಂಟೆಗಳಲ್ಲಿ ದಕ್ಷಿಣ ಒಳನಾಡಿನಲ್ಲಿ ಗುಡುಗು ಸಹಿತ ಮಳೆ ಸಾಧ್ಯತೆ. ಔಷಧ ಸಿಂಪಡಣೆ ಮುಂದೂಡಿ.',
    timestamp: '15 mins ago',
    isRead: false,
    actionFeature: 'weather-forecast'
  },
  {
    id: 'notif-2',
    category: 'market',
    titleEn: 'APMC Price Alert: Tomato Prices Rose by 6.8%',
    titleKn: 'ಮಾರುಕಟ್ಟೆ ಎಚ್ಚರಿಕೆ: ಟೊಮೆಟೊ ಧಾರಣೆ ೬.೮% ಏರಿಕೆ',
    messageEn: 'Kolar APMC modal price touched ₹2,200/quintal due to strong outbound festival demand.',
    messageKn: 'ಕೋಲಾರ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಟೊಮೆಟೊ ಧಾರಣೆ ಕ್ವಿಂಟಾಲ್‌ಗೆ ₹೨,೨೦೦ ತಲುಪಿದೆ.',
    timestamp: '1 hour ago',
    isRead: false,
    actionFeature: 'market-prices'
  },
  {
    id: 'notif-3',
    category: 'scheme',
    titleEn: 'PM-Kisan 19th Installment Credited',
    titleKn: 'ಪಿಎಂ-ಕಿಸಾನ್ ೧೯ನೇ ಕಂತಿನ ಹಣ ಬಿಡುಗಡೆ',
    messageEn: 'Eligible FRUITS registered farmers have received ₹2,000 via DBT. Check your registered bank account.',
    messageKn: 'ಅರ್ಹ ರೈತರ ಆಧಾರ್ ಲಿಂಕ್ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ₹೨,೦೦೦ ಜಮೆಯಾಗಿದೆ. ಖಾತೆ ಬ್ಯಾಲೆನ್ಸ್ ಪರಿಶೀಲಿಸಿ.',
    timestamp: '3 hours ago',
    isRead: false,
    actionFeature: 'gov-schemes'
  },
  {
    id: 'notif-4',
    category: 'fertilizer',
    titleEn: 'Basal Dose Reminder for Kharif Ragi',
    titleKn: 'ರಾಗಿ ಬೆಳೆಗೆ ಮೊದಲ ಕಂತಿನ ಗೊಬ್ಬರ ಹಾಕುವ ಸಮಯ',
    messageEn: 'If your ragi crop is 20 days old, apply 25 kg Urea per acre after light weeding.',
    messageKn: 'ಬಿತ್ತನೆ ಮಾಡಿ ೨೦ ದಿನ ಕಳೆದಿದ್ದರೆ ಎಡೆಕುಂಟೆ ಹೊಡೆದು ಎಕರೆಗೆ ೨೫ ಕೆಜಿ ಯೂರಿಯಾ ಮೇಲುಗೊಬ್ಬರವಾಗಿ ನೀಡಿ.',
    timestamp: '1 day ago',
    isRead: true,
    actionFeature: 'fertilizer-irrigation'
  }
];
