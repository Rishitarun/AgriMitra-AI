import type { Language } from '../i18n/languages';

export type AgriProductCategory =
  | 'Fertilizer'
  | 'Organic Fertilizer'
  | 'Pesticide'
  | 'Insecticide'
  | 'Herbicide'
  | 'Fungicide'
  | 'Seeds'
  | 'Agricultural Machinery'
  | 'Irrigation Equipment'
  | 'Sprayers'
  | 'Drip Irrigation Systems'
  | 'Agricultural Tools';

export type AgriConditionType =
  | 'Fungal Disease'
  | 'Bacterial Disease'
  | 'Viral / Pest Infestation'
  | 'Nutrient Deficiency'
  | 'Healthy'
  | 'Unclear';

export type AgriImageKey =
  | 'fertilizer_npk'
  | 'fertilizer_dap'
  | 'organic_compost'
  | 'fungicide_bottle'
  | 'pesticide_bactericide'
  | 'insecticide_neem'
  | 'insecticide_larvicide'
  | 'herbicide_bottle'
  | 'hybrid_seeds'
  | 'hybrid_seeds_paddy'
  | 'equipment_sprayer'
  | 'equip_tractor'
  | 'equip_power_tiller'
  | 'equip_seed_drill'
  | 'equip_transplanter'
  | 'equip_water_pump'
  | 'equip_harvester'
  | 'equip_drip'
  | 'equip_irrigation_controller'
  | 'equip_soil_tester'
  | 'equip_cultivator'
  | 'equip_weeder'
  | 'equip_greenhouse'
  | 'equip_solar_pump'
  | 'equip_tools';

export interface SellerLink {
  portal: string;
  url: string;
}

export interface AgriProductItem {
  id: string;
  imageKey: AgriImageKey;
  category: AgriProductCategory;
  equipmentType?: string;
  name: Record<Language, string> | string;
  brand: string;
  activeIngredient: string;
  specifications?: string[];
  shortDesc: string;
  localizedShortDesc?: Partial<Record<Language, string>>;
  whyRecommended: string;
  suitableCrops: string[];
  targetConditions: AgriConditionType[];
  targetKeywords: string[];
  dosageAndUsage: string;
  safetyPrecautions: string;
  indicativePrice: string;
  availabilityStatus: 'In Stock (Official Portal)' | 'Check Dealer Availability' | 'Subsidy Eligible / Dealer Stock';
  sellerPortal: string;
  buyUrl: string;
  alternativeSellers?: SellerLink[];
  adTagline?: string;
}

export const ALL_PRODUCT_CATEGORIES: AgriProductCategory[] = [
  'Fertilizer',
  'Organic Fertilizer',
  'Pesticide',
  'Insecticide',
  'Herbicide',
  'Fungicide',
  'Seeds',
  'Agricultural Machinery',
  'Irrigation Equipment',
  'Sprayers',
  'Drip Irrigation Systems',
  'Agricultural Tools',
];

export const CATEGORY_LABELS_7: Record<AgriProductCategory, Record<Language, string>> = {
  Fertilizer: {
    kn: 'ರಾಸಾಯನಿಕ ಗೊಬ್ಬರಗಳು',
    en: 'Chemical Fertilizers',
    hi: 'रासायनिक उर्वरक',
    te: 'రసాయన ఎరువులు',
    ta: 'இரசாயன உரங்கள்',
    ml: 'രാസവളങ്ങൾ',
    mr: 'रासायनिक खते',
  },
  'Organic Fertilizer': {
    kn: 'ಸಾವಯವ ಗೊಬ್ಬರಗಳು',
    en: 'Organic Fertilizers',
    hi: 'जैविक खाद',
    te: 'సేంద్రీయ ఎరువులు',
    ta: 'இயற்கை உரங்கள்',
    ml: 'ജൈവ വളങ്ങൾ',
    mr: 'सेंद्रिय खते',
  },
  Pesticide: {
    kn: 'ಕೀಟ ಮತ್ತು ರೋಗ ನಿಯಂತ್ರಕಗಳು',
    en: 'Pesticides',
    hi: 'कीटनाशक एवं फसल सुरक्षा',
    te: 'పురుగు & తెగులు మందులు',
    ta: 'பயிர் பாதுகாப்பு மருந்துகள்',
    ml: 'കീടനിയന്ത്രണ മരുന്നുകൾ',
    mr: 'कीटक व रोग नियंत्रक',
  },
  Insecticide: {
    kn: 'ಕೀಟನಾಶಕಗಳು',
    en: 'Insecticides',
    hi: 'कीटनाशक',
    te: 'పురుగు మందులు',
    ta: 'பூச்சிக்கொல்லிகள்',
    ml: 'കീടനാശിനികൾ',
    mr: 'कीटकनाशके',
  },
  Herbicide: {
    kn: 'ಕಳೆನಾಶಕಗಳು',
    en: 'Herbicides',
    hi: 'खरपतवारनाशी',
    te: 'కలుపు మందులు',
    ta: 'களைக்கொல்லிகள்',
    ml: 'കളനാശിനികൾ',
    mr: 'तणनाशके',
  },
  Fungicide: {
    kn: 'ಶಿಲೀಂಧ್ರನಾಶಕಗಳು',
    en: 'Fungicides',
    hi: 'फफूंदनाशी',
    te: 'ఫంగిసైడ్లు',
    ta: 'பூஞ்சைக்கொல்லிகள்',
    ml: 'കുമിൾനാശിനികൾ',
    mr: 'बुरशीनाशके',
  },
  Seeds: {
    kn: 'ಕೃಷಿ ಬೀಜಗಳು',
    en: 'Agricultural Seeds',
    hi: 'कृषि बीज',
    te: 'వ్యవసాయ విత్తనాలు',
    ta: 'விவசாய விதைகள்',
    ml: 'കാർഷിക വിത്തുകൾ',
    mr: 'शेती बियाणे',
  },
  'Agricultural Machinery': {
    kn: 'ಕೃಷಿ ಯಂತ್ರೋಪಕರಣಗಳು',
    en: 'Agricultural Machinery',
    hi: 'कृषि मशीनरी',
    te: 'వ్యవసాయ యంత్రాలు',
    ta: 'வேளாண் இயந்திரங்கள்',
    ml: 'കാർഷിക യന്ത്രങ്ങൾ',
    mr: 'कृषी यंत्रसामग्री',
  },
  'Irrigation Equipment': {
    kn: 'ನೀರಾವರಿ ಉಪಕರಣಗಳು',
    en: 'Irrigation Equipment',
    hi: 'सिंचाई उपकरण',
    te: 'నీటిపారుదల పరికరాలు',
    ta: 'நீர்ப்பாசனக் கருவிகள்',
    ml: 'ജലസേചന ഉപകരണങ്ങൾ',
    mr: 'सिंचन उपकरणे',
  },
  Sprayers: {
    kn: 'ಕೃಷಿ ಸಿಂಪಡಕಗಳು (ಸ್ಪ್ರೇಯರ್)',
    en: 'Sprayers',
    hi: 'कृषि स्प्रेयर',
    te: 'స్ప్రేయర్లు',
    ta: 'தெளிப்பான்கள்',
    ml: 'സ്പ്രേയറുകൾ',
    mr: 'फवारणी यंत्रे',
  },
  'Drip Irrigation Systems': {
    kn: 'ಹನಿ ನೀರಾವರಿ ವ್ಯವಸ್ಥೆ',
    en: 'Drip Irrigation Systems',
    hi: 'ड्रिप सिंचाई प्रणाली',
    te: 'బిందు సేద్యం వ్యవస్థలు',
    ta: 'சொட்டுநீர் பாசன அமைப்பு',
    ml: 'ഡ്രിപ്പ് ഇറിഗേഷൻ സിസ്റ്റം',
    mr: 'ठिबक सिंचन प्रणाली',
  },
  'Agricultural Tools': {
    kn: 'ಕೃಷಿ ಕೈ ಉಪಕರಣಗಳು',
    en: 'Agricultural Tools',
    hi: 'कृषि हाथ उपकरण',
    te: 'వ్యవసాయ పనిముట్లు',
    ta: 'வேளாண் கைக்கருவிகள்',
    ml: 'കാർഷിക ഉപകരണങ്ങൾ',
    mr: 'शेतीची अवजारे',
  },
};

export const AGRI_PRODUCTS_CATALOGUE: AgriProductItem[] = [
  // 1. CHEMICAL FERTILIZERS
  {
    id: 'prod-npk-19-19-19',
    imageKey: 'fertilizer_npk',
    category: 'Fertilizer',
    name: {
      kn: 'IFFCO NPK 19-19-19 ನೀರಿನಲ್ಲಿ ಕರಗುವ ಗೊಬ್ಬರ',
      en: 'Water-Soluble NPK 19-19-19 Balanced Fertilizer',
      hi: 'जल घुलनशील NPK 19-19-19 संतुलित उर्वरक',
      te: 'నీటిలో కరిగే NPK 19-19-19 సమతుల్య ఎరువు',
      ta: 'நீரில் கரையும் NPK 19-19-19 சமச்சீர் உரம்',
      ml: 'വെള്ളത്തിൽ ലയിക്കുന്ന NPK 19-19-19 വളം',
      mr: 'पाण्यात विरघळणारे NPK 19-19-19 संतुलित खत',
    },
    brand: 'IFFCO / Agri-Grow India',
    activeIngredient: '19% Nitrogen, 19% P2O5, 19% K2O (100% Water Soluble)',
    specifications: ['100% Water Soluble', 'Low Sodium & Chloride', 'Drip & Foliar Grade'],
    shortDesc: 'Balanced macro-nutrition for vegetative vigor, root establishment, and recovery from nutrient stress.',
    whyRecommended: 'Supplies equal N, P, K quickly via foliar spray or drip when crops show general nutrient deficiency or slow early growth.',
    suitableCrops: ['Tomato', 'Ragi', 'Paddy', 'Maize', 'Chilli', 'Vegetables', 'Banana'],
    targetConditions: ['Nutrient Deficiency'],
    targetKeywords: ['fertilizer', 'npk', '19-19-19', 'yellow', 'chlorosis', 'nitrogen', 'potash', 'phosphorus', 'deficiency', 'growth', 'ರಸಗೊಬ್ಬರ', 'उर्वरक', 'यूरिया'],
    dosageAndUsage: 'Foliar spray: 5 g/litre water during active vegetative growth. Drip fertigation: 2–3 kg/acre.',
    safetyPrecautions: 'Do not spray during peak afternoon heat. Do not tank-mix with strongly alkaline copper fungicides.',
    indicativePrice: '₹130 – ₹175 / kg (verify on seller portal)',
    availabilityStatus: 'In Stock (Official Portal)',
    sellerPortal: 'IFFCO Bazar',
    buyUrl: 'https://www.iffcobazar.in/en/catalogsearch/result/?q=NPK+19-19-19',
    alternativeSellers: [
      { portal: 'BigHaat', url: 'https://www.bighaat.com/search?q=npk+19+19+19' },
      { portal: 'AgroStar', url: 'https://www.agrostar.in/search?q=npk%2019%2019%2019' },
    ],
    adTagline: '100% Water-Soluble Macro-Nutrition for Drip & Foliar Feeding',
  },
  {
    id: 'prod-nano-urea-dap',
    imageKey: 'fertilizer_dap',
    category: 'Fertilizer',
    name: {
      kn: 'IFFCO ನ್ಯಾನೋ ಯೂರಿಯಾ (ದ್ರವ) & DAP ಪೋಷಕಾಂಶ',
      en: 'IFFCO Nano Urea Liquid Nitrogen Fertilizer (500 ml)',
      hi: 'इफको नैनो यूरिया तरल नाइट्रोजन उर्वरक (500 मिली)',
      te: 'ఇఫ్కో నానో యూరియా ద్రవ నత్రజని ఎరువు',
      ta: 'இப்கோ நானோ யூரியா திரவ நைட்ரஜன் உரம்',
      ml: 'ഇഫ്കോ നാനോ യൂറിയ ലിക്വിഡ് നൈട്രജൻ വളം',
      mr: 'इफ्को नॅनो युरिया द्रव नत्र खत (५०० मिली)',
    },
    brand: 'IFFCO (Indian Farmers Fertiliser Cooperative)',
    activeIngredient: 'Nanoscale Nitrogen Particles (4.0% w/v N) foliar bio-available formula',
    specifications: ['500 ml replaces 1 bag conventional Urea', 'High Nutrient Use Efficiency (>80%)', 'Reduces leaching'],
    shortDesc: 'Smart foliar nitrogen supplement reducing conventional urea losses and strengthening leaf chlorophyll.',
    whyRecommended: 'Ideal top-dressing nitrogen booster for Paddy, Maize, Ragi, and Sugarcane during active tillering and branching.',
    suitableCrops: ['Paddy', 'Maize', 'Ragi', 'Sugarcane', 'Wheat', 'Vegetables'],
    targetConditions: ['Nutrient Deficiency'],
    targetKeywords: ['urea', 'nano urea', 'nitrogen', 'dap', 'fertilizer', 'top dressing', 'tillering', 'chlorophyll', 'ಯೂರಿಯಾ'],
    dosageAndUsage: 'Mix 2–4 ml per litre of water (500 ml per acre) and spray evenly on leaves at active growth and pre-flowering stages.',
    safetyPrecautions: 'Use flat-fan or mist nozzle early morning or late evening. Avoid spraying just before heavy rain.',
    indicativePrice: '₹225 / 500 ml bottle (Official IFFCO MRP)',
    availabilityStatus: 'In Stock (Official Portal)',
    sellerPortal: 'IFFCO Bazar',
    buyUrl: 'https://www.iffcobazar.in/en/catalogsearch/result/?q=Nano+Urea',
    alternativeSellers: [
      { portal: 'BigHaat', url: 'https://www.bighaat.com/search?q=nano+urea' },
    ],
    adTagline: 'High-Efficiency Liquid Nitrogen by IFFCO',
  },

  // 2. ORGANIC FERTILIZERS
  {
    id: 'prod-organic-vermicompost',
    imageKey: 'organic_compost',
    category: 'Organic Fertilizer',
    name: {
      kn: 'ಸಾವಯವ ಎರೆಹುಳು ಗೊಬ್ಬರ & ಬೇವಿನ ಹಿಂಡಿ ಮಿಶ್ರಣ',
      en: 'Organic Vermicompost & Neem Cake Soil Conditioner',
      hi: 'जैविक वर्मीकम्पोस्ट और नीम खली बायो-फर्टिलाइज़र',
      te: 'సేంద్రీయ వర్మీకంపోస్ట్ & వేప పిండి మిశ్రమం',
      ta: 'இயற்கை மண்புழு உரம் & வேப்பம் புண்ணாக்கு',
      ml: 'ജൈവ മണ്ണിര കമ്പോസ്റ്റ് & വേപ്പിൻ പിണ്ണാക്ക്',
      mr: 'सेंद्रिय गांडूळ खत आणि निंबोळी पेंड मिश्रण',
    },
    brand: 'KVK / Natural Organic Inputs India',
    activeIngredient: 'Enriched Humic Organic Compost + Cold-Pressed Neem Cake',
    specifications: ['Organic Carbon > 18%', 'Beneficial Microflora Rich', 'Natural Nematode Deterrent'],
    shortDesc: 'Improves soil microbial activity, root aeration, organic carbon, and natural nematode suppression.',
    whyRecommended: 'Safe organic base nutrition for all crops—rebuilds root vitality without chemical burn or residue.',
    suitableCrops: ['Tomato', 'Ragi', 'Arecanut', 'Chilli', 'Coconut', 'Sugarcane', 'All Crops'],
    targetConditions: ['Nutrient Deficiency', 'Healthy'],
    targetKeywords: ['organic', 'compost', 'vermicompost', 'neem cake', 'manure', 'fym', 'healthy', 'ಸಾವಯವ', 'जैविक', 'jeevamrutha'],
    dosageAndUsage: 'Apply 200–400 kg/acre near root zone or incorporate during basal preparation and earthing up.',
    safetyPrecautions: 'Store in cool dry shade away from direct rain; ensure adequate irrigation after top-dressing.',
    indicativePrice: '₹280 – ₹450 / bag (verify seller listing)',
    availabilityStatus: 'In Stock (Official Portal)',
    sellerPortal: 'BigHaat',
    buyUrl: 'https://www.bighaat.com/search?q=vermicompost+neem+cake',
    alternativeSellers: [
      { portal: 'IFFCO Bazar', url: 'https://www.iffcobazar.in/en/catalogsearch/result/?q=Sagarika+Granular' },
    ],
    adTagline: 'Boost Root Vigor & Natural Soil Carbon Without Chemical Stress',
  },

  // 3. FUNGICIDES (Dedicated Fungicide category)
  {
    id: 'prod-fungicide-azoxy',
    imageKey: 'fungicide_bottle',
    category: 'Fungicide',
    name: {
      kn: 'ಸಿಸ್ಟಮಿಕ್ ಬೆಳೆ ಶಿಲೀಂಧ್ರನಾಶಕ (Azoxystrobin / Mancozeb)',
      en: 'Azoxystrobin 23% SC / Mancozeb Systemic Crop Fungicide',
      hi: 'सिस्टमिक फफूंदनाशी (Azoxystrobin / Mancozeb)',
      te: 'సిస్టమిక్ ఫంగిసైడ్ (Azoxystrobin / Mancozeb)',
      ta: 'பூஞ்சை நோய் தடுப்பு மருந்து (Azoxystrobin / Mancozeb)',
      ml: 'സിസ്റ്റമിക് കുമിൾനാശിനി (Azoxystrobin / Mancozeb)',
      mr: 'सिस्टमिक बुरशीनाशक (Azoxystrobin / Mancozeb)',
    },
    brand: 'Registered CIB&RC Crop Protection',
    activeIngredient: 'Azoxystrobin 23% SC / Mancozeb 75% WP',
    specifications: ['Systemic & Translaminar Action', 'Controls Early & Late Blight', 'CIB&RC Approved'],
    shortDesc: 'Targeted fungal disease management for Early Blight, Late Blight, Paddy Blast, and Powdery Mildew.',
    whyRecommended: 'Selected specifically when fungal spores, target-board lesions, or leaf blight are diagnosed.',
    suitableCrops: ['Tomato', 'Paddy', 'Chilli', 'Groundnut', 'Grapes', 'Potato'],
    targetConditions: ['Fungal Disease'],
    targetKeywords: ['fungal', 'fungicide', 'blight', 'early blight', 'late blight', 'blast', 'mildew', 'rust', 'spot', 'mancozeb', 'azoxystrobin', 'ಚುಕ್ಕೆ', 'ಬೆಂಕಿ ರೋಗ', 'झुलसा'],
    dosageAndUsage: 'Azoxystrobin 23% SC @ 1 ml/L OR Mancozeb 75% WP @ 2 g/L water; thorough leaf coverage in evening.',
    safetyPrecautions: 'CIB&RC label mandatory: Wear gloves, mask & goggles. Observe 7–14 day Pre-Harvest Interval (PHI).',
    indicativePrice: '₹420 – ₹780 / 250 ml (check verified MRP)',
    availabilityStatus: 'In Stock (Official Portal)',
    sellerPortal: 'BigHaat',
    buyUrl: 'https://www.bighaat.com/search?q=azoxystrobin+fungicide',
    alternativeSellers: [
      { portal: 'AgroStar', url: 'https://www.agrostar.in/search?q=azoxystrobin' },
    ],
    adTagline: 'Proven Broad-Spectrum Fungal Protection for Blight & Leaf Spots',
  },

  // 4. PESTICIDES (Bactericide & Broad Crop Protection)
  {
    id: 'prod-bactericide-coc',
    imageKey: 'pesticide_bactericide',
    category: 'Pesticide',
    name: {
      kn: 'ಕಾಪರ್ ಆಕ್ಸಿಕ್ಲೋರೈಡ್ 50% WP (ಬ್ಯಾಕ್ಟೀರಿಯಾ & ಬ್ಲೈಟ್ ನಿಯಂತ್ರಣ)',
      en: 'Copper Oxychloride 50% WP Contact Bactericide & Crop Pesticide',
      hi: 'कॉपर ऑक्सीक्लोराइड 50% WP (जीवाणु एवं अंगमारी नियंत्रण)',
      te: 'కాపర్ ఆక్సీక్లోరైడ్ 50% WP (బ్యాక్టీరియా & బ్లైట్ నివారణ)',
      ta: 'காப்பர் ஆக்ஸிகுளோரைடு 50% WP (பாக்டீரியா நோய் கட்டுப்பாடு)',
      ml: 'കോപ്പർ ഓക്സിക്ലോറൈഡ് 50% WP (ബാക്ടീരിയൽ ബ്ലൈറ്റ് നിയന്ത്രണം)',
      mr: 'कॉपर ऑक्सिक्लोराईड 50% WP (जिवाणू व करपा नियंत्रण)',
    },
    brand: 'Tata Rallis / Blue Copper Grade',
    activeIngredient: 'Copper Oxychloride 50% WP',
    specifications: ['50% Metallic Copper Equivalent', 'Contact Protective Barrier', 'Blight & Canker Control'],
    shortDesc: 'Protective contact bactericide & pesticide for Bacterial Leaf Blight, Citrus Canker, and Fruit Rot.',
    whyRecommended: 'Recommended where bacterial water-soaked lesions, black-rot, or oozing leaf spots are observed.',
    suitableCrops: ['Paddy', 'Tomato', 'Chilli', 'Arecanut', 'Pomegranate', 'Citrus'],
    targetConditions: ['Bacterial Disease', 'Fungal Disease'],
    targetKeywords: ['bacterial', 'bactericide', 'pesticide', 'canker', 'blight', 'rot', 'ooze', 'copper', 'streptocycline', 'ಬ್ಯಾಕ್ಟೀರಿಯಾ', 'जीवाणु'],
    dosageAndUsage: 'Mix 2.5–3 g/litre water and spray uniformly on upper & lower leaf surfaces at 10–12 day intervals.',
    safetyPrecautions: 'Do NOT mix with urea or foliar NPKs. Avoid spraying in scorching sun to prevent copper phytotoxicity.',
    indicativePrice: '₹390 – ₹560 / 500 g pack',
    availabilityStatus: 'In Stock (Official Portal)',
    sellerPortal: 'BigHaat',
    buyUrl: 'https://www.bighaat.com/search?q=copper+oxychloride+50+wp',
    alternativeSellers: [
      { portal: 'AgroStar', url: 'https://www.agrostar.in/search?q=copper%20oxychloride' },
    ],
    adTagline: 'Reliable Contact Shield Against Bacterial Blight & Fruit Rot',
  },

  // 5. INSECTICIDES
  {
    id: 'prod-insecticide-neem',
    imageKey: 'insecticide_neem',
    category: 'Insecticide',
    name: {
      kn: 'ನೀಮ್ ಗಾರ್ಡ್ 1500/10,000 ppm ಬೇವಿನ ಎಣ್ಣೆ ಕೀಟನಾಶಕ',
      en: 'Neem Oil (Azadirachtin 1500 / 10,000 ppm) Bio-Insecticide',
      hi: 'नीम का तेल (Azadirachtin 1500 / 10,000 ppm) जैव-कीटनाशक',
      te: 'వేప నూనె (Azadirachtin 1500 / 10,000 ppm) జీవ క్రిమిసంహారకం',
      ta: 'வேப்ப எண்ணெய் (Azadirachtin) இயற்கை பூச்சிக்கொல்லி',
      ml: 'വേപ്പെണ്ണ (Azadirachtin) ജൈവ കീടനാശിനി',
      mr: 'कडुलिंब तेल (Azadirachtin) जैविक कीटकनाशक',
    },
    brand: 'Neem Guard / Agro Bio-Care',
    activeIngredient: 'Cold-Pressed Azadirachtin 0.15% EC (1500 ppm) / 1% EC',
    specifications: ['Botanical Antifeedant & Repellent', 'Pollinator-Safe Evening Spray', 'Zero Residue IPM'],
    shortDesc: 'Botanical antifeedant and vector repellent controlling whiteflies, aphids, thrips, mites, and early caterpillars.',
    whyRecommended: 'Safe first-line IPM measure for viral vectors (whitefly/aphids causing Leaf Curl) and sucking pests.',
    suitableCrops: ['Tomato', 'Chilli', 'Cotton', 'Maize', 'Ragi', 'Okra', 'Vegetables'],
    targetConditions: ['Viral / Pest Infestation'],
    targetKeywords: ['neem', 'insect', 'pest', 'whitefly', 'aphid', 'thrips', 'mite', 'virus', 'leaf curl', 'vector', 'sucking', 'ಬಿಳಿನೊಣ', 'ಕೀಟ', 'ಮುರುಟು', 'कीट', 'सफेद मक्खी'],
    dosageAndUsage: 'Dilute 3–5 ml/litre water (1500 ppm) or 1.5–2 ml/litre (10,000 ppm) with non-ionic sticker; spray in late evening.',
    safetyPrecautions: 'Spray during cooler evening hours so neem does not scorch tender leaves or disturb daytime honeybees.',
    indicativePrice: '₹290 – ₹540 / Litre',
    availabilityStatus: 'In Stock (Official Portal)',
    sellerPortal: 'BigHaat',
    buyUrl: 'https://www.bighaat.com/search?q=neem+oil+1500+ppm+agriculture',
    alternativeSellers: [
      { portal: 'IFFCO Bazar', url: 'https://www.iffcobazar.in/en/catalogsearch/result/?q=Neem+Oil' },
    ],
    adTagline: 'Cold-Pressed Botanical Defence Against Whiteflies, Aphids & Mites',
  },
  {
    id: 'prod-insecticide-coragen',
    imageKey: 'insecticide_larvicide',
    category: 'Insecticide',
    name: {
      kn: 'ಕ್ಲೋರಾಂಟ್ರಾನಿಲಿಪ್ರೋಲ್ 18.5% SC (ಸೈನಿಕ ಹುಳು & ಕಾಂಡ ಕೊರೆಯುವ ಹುಳು ನಿಯಂತ್ರಣ)',
      en: 'Chlorantraniliprole 18.5% SC Selective Larvicide (IPM)',
      hi: 'क्लोरेंट्रानिलिप्रोल 18.5% SC (तना छेदक एवं इल्ली नियंत्रण)',
      te: 'క్లోరాంట్రానిలిప్రోల్ 18.5% SC (పురుగుల నియంత్రణ)',
      ta: 'குளோரான்ட்ரானிலிப்ரோல் 18.5% SC (புழுக் கட்டுப்பாடு)',
      ml: 'ക്ലോറാൻട്രാനിലിപ്രോൾ 18.5% SC (കീടനിയന്ത്രണം)',
      mr: 'क्लोरॅन्ट्रानिलिप्रोल 18.5% SC (अळी व खोडकिडा नियंत्रण)',
    },
    brand: 'Registered CIB&RC Formulation',
    activeIngredient: 'Chlorantraniliprole 18.5% SC',
    specifications: ['Low Dosage (0.3–0.4 ml/L)', 'Rainfast within 2 Hours', 'Targeted Caterpillar & Borer Control'],
    shortDesc: 'High-precision diamide larvicide for Fall Armyworm in Maize, Yellow Stem Borer in Paddy, and Fruit Borer.',
    whyRecommended: 'Targeted against chewing lepidopteran larvae only when Economic Threshold Level (ETL > 5%) is exceeded.',
    suitableCrops: ['Maize', 'Paddy', 'Tomato', 'Cotton', 'Sugarcane', 'Chilli'],
    targetConditions: ['Viral / Pest Infestation'],
    targetKeywords: ['armyworm', 'fall armyworm', 'stem borer', 'fruit borer', 'caterpillar', 'larva', 'pod borer', 'insecticide', 'ಸೈನಿಕ ಹುಳು', 'ಕಾಂಡ ಕೊರೆಯುವ', 'इल्ली'],
    dosageAndUsage: 'Use strictly @ 0.3–0.4 ml/litre water (60 ml/acre) directed into maize whorls or paddy stem zone.',
    safetyPrecautions: 'Apply ONLY above Economic Threshold Level (ETL). Avoid repeated sprays to prevent resistance; follow crop PHI.',
    indicativePrice: '₹720 – ₹880 / 60 ml pack',
    availabilityStatus: 'In Stock (Official Portal)',
    sellerPortal: 'BigHaat',
    buyUrl: 'https://www.bighaat.com/search?q=chlorantraniliprole+18.5+sc',
    alternativeSellers: [
      { portal: 'AgroStar', url: 'https://www.agrostar.in/search?q=chlorantraniliprole' },
    ],
    adTagline: 'Precision Protection for Fall Armyworm & Stem Borer Control',
  },

  // 6. HERBICIDES
  {
    id: 'prod-herbicide-shield',
    imageKey: 'herbicide_bottle',
    category: 'Herbicide',
    name: {
      kn: 'ಅಗ್ರಿ-ಶೀಲ್ಡ್ ಮುಂಗಾರು ಪೂರ್ವ ಕಳೆನಾಶಕ (Pendimethalin 30% EC)',
      en: 'Pre-Emergence Selective Herbicide (Pendimethalin 30% EC)',
      hi: 'अंकुरण पूर्व चयनात्मक खरपतवारनाशी (Pendimethalin 30% EC)',
      te: 'విత్తిన వెంటనే వాడే కలుపు మందు (Pendimethalin 30% EC)',
      ta: 'முளைப்பதற்கு முன் களைக்கொல்லி (Pendimethalin 30% EC)',
      ml: 'കളനാശിനി (Pendimethalin 30% EC)',
      mr: 'उगवणपूर्व तणनाशक (Pendimethalin 30% EC)',
    },
    brand: 'Agri-Shield / Registered Agro Care',
    activeIngredient: 'Pendimethalin 30% EC',
    specifications: ['Controls Annual Grasses & Broadleaf Weeds', 'Pre-Emergence (0–48 hrs post-sowing)', '30–40 Days Residual Protection'],
    shortDesc: 'Controls early annual grass and broad-leaf weeds within 48 hours of sowing without harming germinating crop seeds.',
    whyRecommended: 'Prevents early nutrient competition from weeds during the critical first 30 days after sowing.',
    suitableCrops: ['Maize', 'Groundnut', 'Cotton', 'Soybean', 'Pulses', 'Onion'],
    targetConditions: [],
    targetKeywords: ['weed', 'herbicide', 'weedicide', 'grass', 'broadleaf', 'pendimethalin', 'ಕಳೆ', 'ಕಳೆನಾಶಕ', 'खरपतवार'],
    dosageAndUsage: 'Spray 1.0–1.3 Litres/acre using a flat-fan nozzle on moist soil within 2 days of sowing (pre-emergence).',
    safetyPrecautions: 'Soil must have fine tilth & adequate moisture. Keep herbicide sprayer separate and thoroughly rinsed.',
    indicativePrice: '₹480 – ₹690 / Litre',
    availabilityStatus: 'In Stock (Official Portal)',
    sellerPortal: 'BigHaat',
    buyUrl: 'https://www.bighaat.com/search?q=pendimethalin+30+ec+herbicide',
    alternativeSellers: [
      { portal: 'AgroStar', url: 'https://www.agrostar.in/search?q=pendimethalin' },
    ],
    adTagline: 'Stop Early Weed Competition for Cleaner, Higher-Yield Fields',
  },

  // 7. AGRICULTURAL SEEDS
  {
    id: 'prod-certified-seeds',
    imageKey: 'hybrid_seeds',
    category: 'Seeds',
    name: {
      kn: 'ಪ್ರಮಾಣೀಕೃತ ಅಧಿಕ ಇಳುವರಿ ಹೈಬ್ರಿಡ್ ಟೊಮೆಟೊ & ತರಕಾರಿ ಬೀಜಗಳು',
      en: 'Certified Hybrid Tomato (Arka Rakshak) & Vegetable Seeds',
      hi: 'प्रमाणित उच्च उपज व रोग-सहनशील टमाटर एवं सब्जी बीज',
      te: 'ధృవీకరించిన అధిక దిగుబడి హైబ్రిడ్ టమోటా విత్తనాలు',
      ta: 'சான்றளிக்கப்பட்ட அதிக மகசூல் தக்காளி விதைகள்',
      ml: 'സാക്ഷ്യപ്പെടുത്തിയ അത്യുൽപ്പാദന തക്കാളി വിത്തുകൾ',
      mr: 'प्रमाणित अधिक उत्पादन देणारे टोमॅटो व भाजीपाला बियाणे',
    },
    brand: 'IIHR / UAS Certified & Hybrid Seed Partners',
    activeIngredient: 'Triple-disease tolerant F1 hybrid (ToLCV, Early Blight, Bacterial Wilt)',
    specifications: ['Germination > 85%', 'IIHR Disease-Tolerant Genetics', 'Suitable for Kharif & Rabi'],
    shortDesc: 'Disease-tolerant vegetable and horticulture seed genetics suited for Karnataka agro-climatic zones.',
    whyRecommended: 'Planting certified, disease-resistant varieties is the most cost-effective prevention against wilt and leaf curl.',
    suitableCrops: ['Tomato', 'Chilli', 'Onion', 'Okra', 'Vegetables'],
    targetConditions: [],
    targetKeywords: ['seed', 'seeds', 'tomato', 'chilli', 'vegetable', 'sowing', 'spacing', 'variety', 'hybrid', 'transplant', 'planting', 'ಬೀಜ', 'तಳಿ', 'बीज'],
    dosageAndUsage: 'Follow recommended row-to-row & plant-to-plant spacing; treat seeds with Trichoderma @ 4–5 g/kg before sowing.',
    safetyPrecautions: 'Verify lot number, germination percentage, and expiry date on seed tag before opening pouch.',
    indicativePrice: '₹260 – ₹540 / packet (verify variety MRP)',
    availabilityStatus: 'In Stock (Official Portal)',
    sellerPortal: 'BigHaat',
    buyUrl: 'https://www.bighaat.com/collections/seeds',
    alternativeSellers: [
      { portal: 'AgroStar', url: 'https://www.agrostar.in/search?q=tomato%20seeds' },
    ],
    adTagline: 'High-Germination Disease-Tolerant Varieties for Karnataka Soils',
  },
  {
    id: 'prod-paddy-ragi-seeds',
    imageKey: 'hybrid_seeds_paddy',
    category: 'Seeds',
    name: {
      kn: 'ಅಧಿಕ ಇಳುವರಿ ಭತ್ತ (ಸೋನಾ ಮಸೂರಿ / IR-64) & ರಾಗಿ ಬೀಜಗಳು',
      en: 'Certified Paddy (Sona Masoori / IR-64) & Millet Grain Seeds',
      hi: 'प्रमाणित धान (सोना मसूरी / IR-64) एवं रागी के बीज',
      te: 'ధృవీకరించిన వరి (సోనా మసూరి / IR-64) & రాగి విత్తనాలు',
      ta: 'சான்றளிக்கப்பட்ட நெல் (சோனா மசூரி / IR-64) & ராகி விதைகள்',
      ml: 'സാക്ഷ്യപ്പെടുത്തിയ നെല്ല് (സോന മസൂരി / IR-64) വിത്തുകൾ',
      mr: 'प्रमाणित भात (सोना मसुरी / IR-64) व नाचणी बियाणे',
    },
    brand: 'University & Certified Seed Partners',
    activeIngredient: 'Certified High-Yield Field Crop Grain Seed (Sona Masoori / Ragi / Maize)',
    specifications: ['130–145 Days Maturity (Paddy)', 'Lodging & Blast Tolerant', 'Genetic Purity > 98%'],
    shortDesc: 'Certified high-yielding Paddy, Ragi (Finger Millet), and Maize varieties matched to irrigated and rainfed zones.',
    whyRecommended: 'Recommended alongside crop advisories when selecting Paddy, Ragi, or Maize for Kharif/Rabi cultivation.',
    suitableCrops: ['Paddy', 'Ragi', 'Maize', 'Groundnut', 'Soybean'],
    targetConditions: [],
    targetKeywords: ['paddy', 'rice', 'sona masoori', 'ragi', 'maize', 'grain', 'cereal', 'seed', 'seeds', 'ಭತ್ತ', 'ರಾಗಿ', 'धान'],
    dosageAndUsage: 'Paddy seed rate: 20–25 kg/acre (transplanted) or 4–5 kg/acre (SRI); Ragi: 4 kg/acre.',
    safetyPrecautions: 'Soak paddy seeds in Carbendazim/Trichoderma suspension prior to nursery sowing.',
    indicativePrice: '₹650 – ₹1,450 / bag (check seller portal)',
    availabilityStatus: 'In Stock (Official Portal)',
    sellerPortal: 'BigHaat',
    buyUrl: 'https://www.bighaat.com/search?q=paddy+seeds',
    alternativeSellers: [
      { portal: 'IFFCO Bazar', url: 'https://www.iffcobazar.in/en/catalogsearch/result/?q=seeds' },
    ],
    adTagline: 'Uniform Germination & Higher Grain Yield for Kharif and Rabi',
  },

  // 8. AGRICULTURAL MACHINERY (Tractors, Power Tillers, Seed Sowing Machines, Transplanters, Harvesting Machines, Cultivators, Weed Removal Machines)
  {
    id: 'prod-mahindra-tractor',
    imageKey: 'equip_tractor',
    category: 'Agricultural Machinery',
    equipmentType: 'Tractors',
    name: {
      kn: 'ಮಹೀಂದ್ರ ಯುವೋ ಟೆಕ್+ 575 DI ಟ್ರ್ಯಾಕ್ಟರ್ (47 HP)',
      en: 'Mahindra Yuvo Tech+ 575 DI Agricultural Tractor (47 HP)',
      hi: 'महिंद्रा युवो टेक+ 575 DI कृषि ट्रैक्टर (47 HP)',
      te: 'మహీంద్రా యువో టెక్+ 575 DI వ్యవసాయ ట్రాక్టర్ (47 HP)',
      ta: 'மஹிந்திரா யுவோ டெக்+ 575 DI விவசாய டிராக்டர் (47 HP)',
      ml: 'മഹീന്ദ്ര യുവോ ടെക്+ 575 DI കാർഷിക ട്രാക്ടർ (47 HP)',
      mr: 'महिंद्रा युवो टेक+ 575 DI कृषी ट्रॅक्टर (47 HP)',
    },
    brand: 'Mahindra Tractors India',
    activeIngredient: '47 HP ELS 4-Cylinder Engine · 12F+3R Gearbox · 1700 kg Hydraulics',
    specifications: ['47 HP Engine (41.1 HP PTO)', '1700 kg Lift Capacity', '6-Year Warranty'],
    shortDesc: 'Heavy-duty utility tractor engineered for deep ploughing, rotavator operation, cultivator haulage, and multi-crop tillage.',
    whyRecommended: 'Delivers high torque backup across heavy black cotton and red sandy soils in Karnataka.',
    suitableCrops: ['Sugarcane', 'Paddy', 'Maize', 'Cotton', 'All Field Crops'],
    targetConditions: [],
    targetKeywords: ['tractor', 'machinery', 'plough', 'tillage', 'haulage', 'mahindra', 'ಟ್ರ್ಯಾಕ್ಟರ್', 'ट्रैक्टर'],
    dosageAndUsage: 'Suitable for 5+ acre holdings or custom hiring centers; pairs with 6-ft rotavator and 9-tyne cultivator.',
    safetyPrecautions: 'Engage PTO shield, use ROPS where fitted, and inspect hydraulic oil & radiator coolant before field work.',
    indicativePrice: '₹7.60 – ₹8.10 Lakh (Ex-showroom; dealer & subsidy eligible)',
    availabilityStatus: 'Subsidy Eligible / Dealer Stock',
    sellerPortal: 'Mahindra Tractors Official',
    buyUrl: 'https://www.mahindratractor.com/tractors/mahindra-yuvo-tech-plus-575-4wd',
    alternativeSellers: [
      { portal: 'Mahindra Tractors Range', url: 'https://www.mahindratractor.com/tractors' },
    ],
    adTagline: 'Precision Hydraulics & High Torque for All-Season Field Operations',
  },
  {
    id: 'prod-vst-power-tiller',
    imageKey: 'equip_power_tiller',
    category: 'Agricultural Machinery',
    equipmentType: 'Power tillers',
    name: {
      kn: 'VST ಶಕ್ತಿ 130 DI ಪವರ್ ಟಿಲ್ಲರ್ (13 HP)',
      en: 'VST Shakti 130 DI Compact Power Tiller (13 HP)',
      hi: 'वीएसटी शक्ति 130 DI पावर टिलर (13 HP)',
      te: 'VST శక్తి 130 DI పవర్ టిల్లర్ (13 HP)',
      ta: 'VST சக்தி 130 DI பவர் டில்லர் (13 HP)',
      ml: 'VST ശക്തി 130 DI പവർ ടില്ലർ (13 HP)',
      mr: 'VST शक्ती 130 DI पॉवर टिलर (13 HP)',
    },
    brand: 'VST Tillers Tractors Ltd. (Bengaluru)',
    activeIngredient: '13 HP Single-Cylinder Water-Cooled Diesel Engine · 600 mm Rotary Width',
    specifications: ['13 HP Diesel Engine', '6 Forward + 2 Reverse Gears', 'Arecanut & Paddy Orchard Ready'],
    shortDesc: 'Versatile walking-tractor power tiller ideal for paddy puddling, inter-cultivation in arecanut/coconut orchards, and small plots.',
    whyRecommended: 'Compact turning radius easily navigates between orchard rows and terraced fields where full tractors cannot enter.',
    suitableCrops: ['Paddy', 'Arecanut', 'Coconut', 'Sugarcane', 'Banana', 'Vegetables'],
    targetConditions: [],
    targetKeywords: ['power tiller', 'tiller', 'rotavator', 'puddling', 'vst', 'orchard', 'ಪವರ್ ಟಿಲ್ಲರ್', 'पावर टिलर'],
    dosageAndUsage: 'Covers 1–1.5 acres per day in puddling or dry rotary tilling; compatible with ridge plough and water pump attachments.',
    safetyPrecautions: 'Wear sturdy boots, check rotary blade bolts before engagement, and avoid steep side-slopes.',
    indicativePrice: '₹1.95 – ₹2.25 Lakh (Karnataka Krishi Bhagya / SMAM Subsidy Eligible)',
    availabilityStatus: 'Subsidy Eligible / Dealer Stock',
    sellerPortal: 'VST Shakti Official',
    buyUrl: 'https://www.vsttractors.com/power-tillers',
    alternativeSellers: [
      { portal: 'KisanKraft', url: 'https://www.kisankraft.com/' },
    ],
    adTagline: 'Compact Orchard & Paddy Puddling Powerhouse Built in Karnataka',
  },
  {
    id: 'prod-seed-sowing-machine',
    imageKey: 'equip_seed_drill',
    category: 'Agricultural Machinery',
    equipmentType: 'Seed sowing machines',
    name: {
      kn: 'ಕಿಸಾನ್‌ಕ್ರಾಫ್ಟ್ ಬಹು-ಬೆಳೆ ಬೀಜ ಬಿತ್ತನೆ ಯಂತ್ರ (Multi-Crop Seed Drill & Planter)',
      en: 'KisanKraft Multi-Crop Manual / Rotary Seed Sowing Machine & Planter',
      hi: 'किसानक्राफ्ट मल्टी-क्रॉप बीज बुवाई मशीन (सीड ड्रिल / प्लांटर)',
      te: 'కిసాన్‌క్రాఫ్ట్ బహుళ పంటల విత్తన నాటే యంత్రం (సీడ్ డ్రిల్)',
      ta: 'கிசான்கிராப்ட் பல பயிர் விதை விதைக்கும் இயந்திரம்',
      ml: 'കിസാൻക്രാഫ്റ്റ് വിത്ത് വിതയ്ക്കൽ യന്ത്രം (സീഡ് ഡ്രിൽ)',
      mr: 'किसानक्राफ्ट बहुपीक पेरणी यंत्र (सीड ड्रिल / प्लांटर)',
    },
    brand: 'KisanKraft India (Bengaluru)',
    activeIngredient: 'Adjustable Stainless Seed Rollers · Uniform Row & Depth Metering',
    specifications: ['Adjustable Seed Spacing Rollers', 'Uniform Germination Depth', 'Cuts Seed Waste by 25%'],
    shortDesc: 'Precision seed planter maintaining uniform plant-to-plant and row spacing for Maize, Groundnut, Pulses, and Cotton.',
    whyRecommended: 'Directly complements Plant Calculator spacing plans by placing seeds at uniform depth and reducing thinning labor.',
    suitableCrops: ['Maize', 'Groundnut', 'Ragi', 'Soybean', 'Pulses', 'Cotton'],
    targetConditions: [],
    targetKeywords: ['seed drill', 'seed sowing', 'planter', 'seeder', 'sowing machine', 'spacing', 'ಬೀಜ ಬಿತ್ತನೆ', 'बुवाई मशीन'],
    dosageAndUsage: 'Select crop-specific seed disc (maize/pulses/groundnut), calibrate drop distance, and operate on prepared seedbed.',
    safetyPrecautions: 'Ensure clod-free fine soil tilth and check hopper seed flow every 100 metres.',
    indicativePrice: '₹6,500 – ₹18,500 (model dependent)',
    availabilityStatus: 'In Stock (Official Portal)',
    sellerPortal: 'KisanKraft Official',
    buyUrl: 'https://www.kisankraft.com/',
    alternativeSellers: [
      { portal: 'BigHaat Equipment', url: 'https://www.bighaat.com/search?q=seed+planter' },
    ],
    adTagline: 'Uniform Plant Spacing & Higher Germination With Lower Labor Cost',
  },
  {
    id: 'prod-paddy-transplanter',
    imageKey: 'equip_transplanter',
    category: 'Agricultural Machinery',
    equipmentType: 'Transplanters',
    name: {
      kn: 'VST ಶಕ್ತಿ ಯಾನ್ಮಾರ್ 4-ಸಾಲಿನ ಭತ್ತದ ಸಸಿ ನಾಟಿ ಯಂತ್ರ (Paddy Transplanter)',
      en: 'VST Shakti Walk-Behind 4-Row Paddy & Nursery Transplanter',
      hi: 'वीएसटी शक्ति 4-पंक्ति धान रोपाई मशीन (ट्रांसप्लांटर)',
      te: 'VST శక్తి 4-వరుసల వరి నాట్లు వేసే యంత్రం (ట్రాన్స్‌ప్లాంటర్)',
      ta: 'VST சக்தி 4-வரிசை நெல் நடவு இயந்திரம் (டிரான்ஸ்பிளான்டர்)',
      ml: 'VST ശക്തി 4-വരി ഞാറുനടീൽ യന്ത്രം (ട്രാൻസ്‌പ്ലാന്റർ)',
      mr: 'VST शक्ती ४-ओळींचे भात रोप लावणी यंत्र (ट्रान्सप्लांटर)',
    },
    brand: 'VST Shakti / Yanmar India',
    activeIngredient: '4-Row Walk-Behind Mechanical Rice Transplanter (30 cm Row Spacing)',
    specifications: ['4-Row Precision Planting', '30 cm Fixed Row Spacing', 'Covers 2.5–3 Acres/Day'],
    shortDesc: 'Walk-behind mechanical rice transplanter planting 3–4 seedlings per hill with uniform depth and row geometry.',
    whyRecommended: 'Solves peak monsoon labor shortages in Cauvery, Tungabhadra, and Upper Krishna paddy belts.',
    suitableCrops: ['Paddy', 'Vegetables (Mat Nursery)'],
    targetConditions: [],
    targetKeywords: ['transplanter', 'paddy transplanter', 'rice transplanter', 'nursery', 'seedling', 'ನಾಟಿ ಯಂತ್ರ', 'रोपाई मशीन'],
    dosageAndUsage: 'Prepare mat nursery trays 15–18 days before transplanting; maintain shallow 2–3 cm standing water in puddled field.',
    safetyPrecautions: 'Inspect planting fingers and tray feed mechanism before operation; clear stones from puddled soil.',
    indicativePrice: '₹2.40 – ₹2.90 Lakh (SMAM Subsidy Eligible)',
    availabilityStatus: 'Subsidy Eligible / Dealer Stock',
    sellerPortal: 'VST Shakti Official',
    buyUrl: 'https://www.vsttractors.com/rice-transplanters',
    alternativeSellers: [
      { portal: 'KisanKraft', url: 'https://www.kisankraft.com/' },
    ],
    adTagline: 'Cut Transplanting Labor Time by 70% With Uniform Hill Spacing',
  },
  {
    id: 'prod-harvesting-machine',
    imageKey: 'equip_harvester',
    category: 'Agricultural Machinery',
    equipmentType: 'Harvesting machines',
    name: {
      kn: 'ಕಿಸಾನ್‌ಕ್ರಾಫ್ಟ್ ಬೆಳೆ ಕಟಾವು ಯಂತ್ರ & ಬ್ರಷ್ ಕಟ್ಟರ್ ಹಾರ್ವೆಸ್ಟರ್',
      en: 'KisanKraft Crop Reaper & Brush-Cutter Harvesting Machine',
      hi: 'किसानक्राफ्ट फसल कटाई मशीन (रीपर / हार्वेस्टर)',
      te: 'కిసాన్‌క్రాఫ్ట్ పంట కోత యంత్రం (హార్వెస్టర్)',
      ta: 'கிசான்கிராப்ட் பயிர் அறுவடை இயந்திரம்',
      ml: 'കിസാൻക്രാഫ്റ്റ് വിളവെടുപ്പ് യന്ത്രം (ഹാർവെസ്റ്റർ)',
      mr: 'किसानक्राफ्ट पीक कापणी यंत्र (हार्वेस्टर / रीपर)',
    },
    brand: 'KisanKraft India',
    activeIngredient: 'Petrol / 4-Stroke Crop Harvester & Paddy/Millet Reaper Attachment',
    specifications: ['TCT Grain-Collector Guard Blade', 'Cuts Paddy, Ragi, Wheat & Jowar', 'Low Grain Shattering Loss'],
    shortDesc: 'Compact field harvester cleanly cutting standing Paddy, Ragi, Wheat, and Fodder crops into neat windrows.',
    whyRecommended: 'Reduces harvesting losses during urgent pre-rain harvest windows for Ragi, Paddy, and Jowar.',
    suitableCrops: ['Paddy', 'Ragi', 'Wheat', 'Jowar', 'Fodder'],
    targetConditions: [],
    targetKeywords: ['harvester', 'harvesting machine', 'reaper', 'brush cutter', 'crop cutter', 'ಕಟಾವು ಯಂತ್ರ', 'कटाई मशीन'],
    dosageAndUsage: 'Attach paddy grain collector guard, cut at 5–8 cm above ground level working row by row.',
    safetyPrecautions: 'Mandatory leg guards, safety visor, and ear protection; keep bystanders at least 15 metres clear.',
    indicativePrice: '₹14,500 – ₹1.35 Lakh (brush cutter to self-propelled reaper)',
    availabilityStatus: 'In Stock (Official Portal)',
    sellerPortal: 'KisanKraft Official',
    buyUrl: 'https://www.kisankraft.com/',
    alternativeSellers: [
      { portal: 'BigHaat Equipment', url: 'https://www.bighaat.com/search?q=crop+harvester+brush+cutter' },
    ],
    adTagline: 'Fast, Low-Loss Harvesting for Paddy, Millets & Fodder Crops',
  },
  {
    id: 'prod-cultivator-implement',
    imageKey: 'equip_cultivator',
    category: 'Agricultural Machinery',
    equipmentType: 'Cultivators',
    name: {
      kn: 'ಮಹೀಂದ್ರ 9-ಹಲ್ಲುಗಳ ಸ್ಪ್ರಿಂಗ್ ಲೋಡೆಡ್ ಕಲ್ಟಿವೇಟರ್',
      en: 'Mahindra Heavy-Duty 9-Tyne Spring Loaded Tractor Cultivator',
      hi: 'महिंद्रा 9-टाइन स्प्रिंग लोडेड कल्टीवेटर',
      te: 'మహీంద్రా 9-టైన్ స్ప్రింగ్ కల్టివేటర్',
      ta: 'மஹிந்திரா 9-கொழு ஸ்பிரிங் கல்டிவேட்டர்',
      ml: 'മഹീന്ദ്ര 9-ടൈൻ കൾട്ടിവേറ്റർ',
      mr: 'महिंद्रा ९-दाती स्प्रिंग कल्टीव्हेटर',
    },
    brand: 'Mahindra Farm Implements / Agro Implements India',
    activeIngredient: 'Forged High-Carbon Steel 9-Tyne Frame · Heavy Coil Springs',
    specifications: ['9 Reversible High-Carbon Shovels', '3-Point Category-II Hitch', '35–55 HP Tractor Compatible'],
    shortDesc: 'Loosens hardpan subsoil, aerates root zones, and uproots deep-rooted perennial weeds before sowing.',
    whyRecommended: 'Essential primary/secondary tillage implement for breaking soil crust after harvest and conserving monsoon moisture.',
    suitableCrops: ['All Field Crops', 'Cotton', 'Maize', 'Sugarcane', 'Groundnut'],
    targetConditions: [],
    targetKeywords: ['cultivator', 'tillage', 'tyne', 'plough', 'implement', 'ಕಲ್ಟಿವೇಟರ್', 'कल्टीवेटर'],
    dosageAndUsage: 'Operate at 15–22 cm depth across dry-to-moist soil prior to sowing; cross-cultivate for fine seedbed.',
    safetyPrecautions: 'Lock 3-point hitch stabilizer bars tightly and inspect spring tension pins before transport.',
    indicativePrice: '₹24,000 – ₹34,000 (dealer quote)',
    availabilityStatus: 'Subsidy Eligible / Dealer Stock',
    sellerPortal: 'Mahindra Implements',
    buyUrl: 'https://www.mahindratractor.com/farm-machinery',
    alternativeSellers: [
      { portal: 'KisanKraft', url: 'https://www.kisankraft.com/' },
    ],
    adTagline: 'Deep Root-Zone Aeration & Superior Moisture Retention',
  },
  {
    id: 'prod-power-weeder',
    imageKey: 'equip_weeder',
    category: 'Agricultural Machinery',
    equipmentType: 'Weed removal machines',
    name: {
      kn: 'ಕಿಸಾನ್‌ಕ್ರಾಫ್ಟ್ ಅಂತರ-ಬೆಳೆ ಪವರ್ ವೀಡರ್ (ಕಳೆ ತೆಗೆಯುವ ಯಂತ್ರ)',
      en: 'KisanKraft Inter-Row Rotary Power Weeder (Weed Removal Machine)',
      hi: 'किसानक्राफ्ट इंटर-रो पावर वीडर (खरपतवार हटाने की मशीन)',
      te: 'కిసాన్‌క్రాఫ్ట్ పవర్ వీడర్ (కలుపు తీసే యంత్రం)',
      ta: 'கிசான்கிராப்ட் களை எடுக்கும் பவர் வீடர்',
      ml: 'കിസാൻക്രാഫ്റ്റ് പവർ വീഡർ (കളനീക്കൽ യന്ത്രം)',
      mr: 'किसानक्राफ्ट पॉवर वीडर (तण काढणी यंत्र)',
    },
    brand: 'KisanKraft India',
    activeIngredient: '5–7 HP Petrol/Diesel Inter-Row Rotary Weeder (Adjustable 30–75 cm)',
    specifications: ['Replaces Chemical Weedicides', 'Aerates Soil While Weeding', 'Saves 60% Weeding Labor'],
    shortDesc: 'Mechanical inter-cultivation rotary weeder removing weeds between crop rows without chemical herbicide drift.',
    whyRecommended: 'Eco-friendly mechanical weed control suited for wide-spaced Tomato, Sugarcane, Maize, Chilli, and Cotton rows.',
    suitableCrops: ['Sugarcane', 'Maize', 'Tomato', 'Chilli', 'Cotton', 'Banana'],
    targetConditions: [],
    targetKeywords: ['weeder', 'power weeder', 'weed removal', 'inter-cultivation', 'interrow', 'ಕಳೆ ಯಂತ್ರ', 'वीडर'],
    dosageAndUsage: 'Adjust rotary blade width to match row spacing (leave 10 cm buffer around plant stems) and operate at 20–25 DAS.',
    safetyPrecautions: 'Keep hands/feet away from rotating tines and wear protective shoes.',
    indicativePrice: '₹28,500 – ₹54,000 (subsidy eligible)',
    availabilityStatus: 'In Stock (Official Portal)',
    sellerPortal: 'KisanKraft Official',
    buyUrl: 'https://www.kisankraft.com/',
    alternativeSellers: [
      { portal: 'BigHaat Equipment', url: 'https://www.bighaat.com/search?q=power+weeder' },
    ],
    adTagline: 'Chemical-Free Inter-Row Weeding & Soil Earthing-Up in One Pass',
  },

  // 9. SPRAYERS
  {
    id: 'prod-battery-sprayer',
    imageKey: 'equipment_sprayer',
    category: 'Sprayers',
    equipmentType: 'Agricultural sprayers',
    name: {
      kn: '೧೬ ಲೀಟರ್ ಬ್ಯಾಟರಿ ಚಾಲಿತ ನ್ಯಾಪ್‌ಸ್ಯಾಕ್ ಸ್ಪ್ರೇಯರ್ ಕಿಟ್',
      en: '16L Heavy-Duty 12V Battery Agricultural Knapsack Sprayer',
      hi: '16 लीटर बैटरी चालित कृषि नैपसैक स्प्रेयर किट',
      te: '16 లీటర్ల బ్యాటరీ వ్యవసాయ నాప్‌సాక్ స్ప్రేయర్ కిట్',
      ta: '16 லிட்டர் பேட்டரி விவசாய விசைத்தெளிப்பான்',
      ml: '16 ലിറ്റർ ബാറ്ററി കാർഷിക നാപ്പ്‌സാക്ക് സ്പ്രെയർ',
      mr: '१६ लिटर बॅटरीवर चालणारा कृषी नॅपसॅक स्प्रेअर संच',
    },
    brand: 'KisanKraft / Balwaan Agri Equipment',
    activeIngredient: '12V 12Ah Rechargeable Pump with Brass Lance & 4 Multi-Pattern Nozzles',
    specifications: ['16 Litre Heavy HDPE Tank', 'Dual-Motor High Pressure', '6+ Hours Continuous Spray'],
    shortDesc: 'Uniform fine-mist droplet coverage for foliar nutrients, bio-pesticides, and crop protection sprays.',
    whyRecommended: 'Using the right hollow-cone nozzle ensures thorough underside leaf coverage while reducing spray wastage.',
    suitableCrops: ['All Field & Horticultural Crops'],
    targetConditions: ['Fungal Disease', 'Bacterial Disease', 'Viral / Pest Infestation'],
    targetKeywords: ['sprayer', 'knapsack', 'agricultural sprayer', 'nozzle', 'foliar spray', 'ಸ್ಪ್ರೇಯರ್', 'स्प्रेयर'],
    dosageAndUsage: 'Use hollow-cone nozzle for insecticides/fungicides and flat-fan nozzle only on dedicated herbicide tanks.',
    safetyPrecautions: 'Flush tank and filters thoroughly with clean water after every spray session; wear mask & gloves.',
    indicativePrice: '₹2,400 – ₹3,800',
    availabilityStatus: 'In Stock (Official Portal)',
    sellerPortal: 'BigHaat Equipment',
    buyUrl: 'https://www.bighaat.com/collections/agricultural-sprayers',
    alternativeSellers: [
      { portal: 'KisanKraft', url: 'https://www.kisankraft.com/' },
      { portal: 'AgroStar', url: 'https://www.agrostar.in/search?q=battery%20sprayer' },
    ],
    adTagline: 'Consistent Mist Pressure for Accurate Foliar & Crop Care',
  },

  // 10. DRIP IRRIGATION SYSTEMS (Drip Irrigation Equipment & Automatic Irrigation Controllers)
  {
    id: 'prod-drip-irrigation-kit',
    imageKey: 'equip_drip',
    category: 'Drip Irrigation Systems',
    equipmentType: 'Drip irrigation equipment',
    name: {
      kn: 'ಜೈನ್ ಹನಿ ನೀರಾವರಿ ಕಿಟ್ (Inline Drip Lateral, Venturi & Filter System)',
      en: 'Jain Inline Drip Irrigation System & Fertigation Venturi Kit',
      hi: 'जैन इनलाइन ड्रिप सिंचाई प्रणाली और फर्टिगेशन वेंचुरी किट',
      te: 'జైన్ ఇన్‌లైన్ డ్రిప్ ఇరిగేషన్ & ఫెర్టిగేషన్ కిట్',
      ta: 'ஜெயின் சொட்டுநீர் பாசன அமைப்பு மற்றும் வென்சுரி கிட்',
      ml: 'ജെയ്ൻ ഇൻലൈൻ ഡ്രിപ്പ് ഇറിഗേഷൻ സിസ്റ്റം & വെഞ്ചുറി കിറ്റ്',
      mr: 'जैन इनलाईन ठिबक सिंचन प्रणाली आणि व्हेंचुरी संच',
    },
    brand: 'Jain Irrigation Systems Ltd.',
    activeIngredient: '16 mm UV-Stabilized Inline Drip Lateral (40 cm emitter) + Disc Filter + Venturi',
    specifications: ['40–60% Water Savings', 'Built-In Pressure Compensating Emitters', 'PMKSY Subsidy Eligible'],
    shortDesc: 'Complete precision micro-irrigation lateral, screen/disc filter, and fertigation venturi system delivering water directly to roots.',
    whyRecommended: 'Cuts evaporation losses, prevents foliar fungal wetness, and allows direct water-soluble fertigation.',
    suitableCrops: ['Tomato', 'Banana', 'Sugarcane', 'Arecanut', 'Chilli', 'Pomegranate', 'Vegetables'],
    targetConditions: ['Healthy', 'Nutrient Deficiency'],
    targetKeywords: ['drip', 'drip irrigation', 'micro irrigation', 'lateral', 'venturi', 'emitter', 'fertigation', 'water saving', 'ಹನಿ ನೀರಾವರಿ', 'ड्रिप'],
    dosageAndUsage: 'Flush sub-mains and laterals every 15 days; acid/chlorine clean emitters seasonally to avoid clogging.',
    safetyPrecautions: 'Always install primary sand/screen filter before drip laterals and verify pump pressure (1.0–1.5 kg/cm²).',
    indicativePrice: '₹18,000 – ₹42,000 / acre (up to 75–90% PMKSY Karnataka subsidy)',
    availabilityStatus: 'Subsidy Eligible / Dealer Stock',
    sellerPortal: 'Jain Irrigation Official',
    buyUrl: 'https://www.jains.com/irrigation/drip-irrigation/',
    alternativeSellers: [
      { portal: 'BigHaat Drip Kits', url: 'https://www.bighaat.com/search?q=drip+irrigation+kit' },
    ],
    adTagline: 'Save Up to 55% Irrigation Water & Boost Yield Under PMKSY',
  },
  {
    id: 'prod-auto-irrigation-controller',
    imageKey: 'equip_irrigation_controller',
    category: 'Drip Irrigation Systems',
    equipmentType: 'Automatic irrigation controllers',
    name: {
      kn: 'ಸ್ಮಾರ್ಟ್ ಸ್ವಯಂಚಾಲಿತ ನೀರಾವರಿ ನಿಯಂತ್ರಕ & ಸೋಲಿನಾಯ್ಡ್ ಟೈಮರ್ (Auto Controller)',
      en: 'Automatic Digital Irrigation Timer & Solenoid Zone Controller',
      hi: 'स्वचालित डिजिटल सिंचाई नियंत्रक व सोलेनॉइड टाइमर',
      te: 'ఆటోమేటిక్ డిజిటల్ నీటిపారుదల కంట్రోలర్ & టైమర్',
      ta: 'தானியங்கி டிஜிட்டல் நீர்ப்பாசனக் கட்டுப்படுத்தி',
      ml: 'ഓട്ടോമാറ്റിക് ഡിജിറ്റൽ ഇറിഗേഷൻ കൺട്രോളർ',
      mr: 'स्वयंचलित डिजिटल सिंचन नियंत्रक आणि टायमर',
    },
    brand: 'Jain Logic / Smart Agri Automation',
    activeIngredient: 'Multi-Zone Programmable Irrigation Timer + Weatherproof Solenoid Valves',
    specifications: ['4–8 Zone Automated Schedules', 'Rain-Sensor Bypass Ready', 'Reduces Over-Irrigation'],
    shortDesc: 'Automates daily drip/sprinkler start-stop cycles per crop stage so fields receive exact water volume at dawn or dusk.',
    whyRecommended: 'Eliminates manual valve switching errors and prevents root waterlogging by enforcing exact runtime intervals.',
    suitableCrops: ['Polyhouse Vegetables', 'Arecanut', 'Pomegranate', 'Banana', 'Tomato'],
    targetConditions: ['Healthy'],
    targetKeywords: ['controller', 'automatic irrigation', 'timer', 'automation', 'solenoid', 'valve', 'drip', 'water requirement', 'ಸ್ವಯಂಚಾಲಿತ'],
    dosageAndUsage: 'Program zone duration using Daily Water Requirement output (e.g., 45 mins/zone twice daily).',
    safetyPrecautions: 'Enclose controller inside IP65 weatherproof box and fit surge protector on AC/DC supply.',
    indicativePrice: '₹3,200 – ₹14,500',
    availabilityStatus: 'In Stock (Official Portal)',
    sellerPortal: 'BigHaat Irrigation',
    buyUrl: 'https://www.bighaat.com/search?q=automatic+irrigation+controller+timer',
    alternativeSellers: [
      { portal: 'Jain Irrigation', url: 'https://www.jains.com/' },
    ],
    adTagline: 'Precision Scheduled Watering Without Manual Valve Hassles',
  },

  // 11. IRRIGATION EQUIPMENT (Water Pumps, Solar Agricultural Pumps)
  {
    id: 'prod-kirloskar-water-pump',
    imageKey: 'equip_water_pump',
    category: 'Irrigation Equipment',
    equipmentType: 'Water pumps',
    name: {
      kn: 'ಕಿರ್ಲೋಸ್ಕರ್ 5 HP ಕೃಷಿ ಮೊನೊಬ್ಲಾಕ್ ನೀರಿನ ಪಂಪ್ (Water Pump)',
      en: 'Kirloskar Brothers 5 HP Agricultural Centrifugal Water Pump',
      hi: 'किर्लोस्कर 5 HP कृषि मोनोब्लॉक पानी पंप',
      te: 'కిర్లోస్కర్ 5 HP వ్యవసాయ నీటి పంపు',
      ta: 'கிர்லோஸ்கர் 5 HP விவசாய தண்ணீர் பம்ப்',
      ml: 'കിർലോസ്കർ 5 HP കാർഷിക വാട്ടർ പമ്പ്',
      mr: 'किर्लोस्कर ५ HP कृषी मोनोब्लॉक पाण्याचा पंप',
    },
    brand: 'Kirloskar Brothers Limited (KBL)',
    activeIngredient: '5 HP 3-Phase High-Efficiency Monoblock Irrigation Pump (ISI Certified)',
    specifications: ['5 HP · High Head & Discharge', 'Dry-Run Thermal Protection', '5-Star BEE Rated Option'],
    shortDesc: 'Reliable cast-iron centrifugal monoblock pump for open wells, farm ponds (Krishi Honda), and pressurized drip/sprinkler lines.',
    whyRecommended: 'Provides consistent discharge pressure needed for sprinkler heads and multi-acre drip filtration headers.',
    suitableCrops: ['All Irrigated Crops', 'Sugarcane', 'Paddy', 'Arecanut', 'Vegetables'],
    targetConditions: [],
    targetKeywords: ['water pump', 'pump', 'monoblock', 'irrigation pump', 'kirloskar', 'borewell', 'krishi honda', 'ನೀರಿನ ಪಂಪ್', 'पंप'],
    dosageAndUsage: 'Match pump head/HP to suction lift and drip/sprinkler pressure demand; fit foot-valve and dry-run auto-starter.',
    safetyPrecautions: 'Ensure proper earthing, dry-run cutoff relay, and prime pump casing before starting.',
    indicativePrice: '₹24,500 – ₹36,000 (model & head dependent)',
    availabilityStatus: 'Subsidy Eligible / Dealer Stock',
    sellerPortal: 'Kirloskar Pumps Official',
    buyUrl: 'https://www.kirloskarpumps.com/products/agriculture-and-domestic/monoblock-pumps/',
    alternativeSellers: [
      { portal: 'BigHaat Pumps', url: 'https://www.bighaat.com/search?q=agriculture+water+pump' },
    ],
    adTagline: 'Trusted Indian Engineering for Open-Well & Farm-Pond Irrigation',
  },
  {
    id: 'prod-solar-water-pump',
    imageKey: 'equip_solar_pump',
    category: 'Irrigation Equipment',
    equipmentType: 'Solar agricultural pumps',
    name: {
      kn: '5 HP ಸೋಲಾರ್ ಸಬ್‌ಮರ್ಸಿಬಲ್ ಕೃಷಿ ಪಂಪ್ ಸೆಟ್ (PM-KUSUM)',
      en: '5 HP DC/AC Solar Agricultural Submersible Pump System (PM-KUSUM)',
      hi: '5 HP सोलर सबमर्सिबल कृषि पंप सेट (पीएम-कुसुम)',
      te: '5 HP సోలార్ సబ్‌మెర్సిబుల్ వ్యవసాయ పంపు సెట్టు',
      ta: '5 HP சோலார் ஆழ்துளை விவசாய பம்ப் செட்',
      ml: '5 HP സോളാർ സബ്മേഴ്‌സിബിൾ കാർഷിക പമ്പ് സെറ്റ്',
      mr: '५ HP सोलर सबमर्सिबल कृषी पंप संच (PM-KUSUM)',
    },
    brand: 'Kirloskar / Shakti Solar Pumps India',
    activeIngredient: '4800W Monocrystalline Solar PV Array + MPPT Pump Controller + SS Submersible Pump',
    specifications: ['Zero Electricity / Diesel Cost', 'MPPT Smart Solar Tracking', 'Up to 60–80% PM-KUSUM Subsidy'],
    shortDesc: 'Grid-independent solar borewell and surface pumping system delivering reliable daytime irrigation without power cuts.',
    whyRecommended: 'Ideal for remote Karnataka dryland farms facing erratic daytime 3-phase feeder schedules.',
    suitableCrops: ['All Crops', 'Horticulture', 'Ragi', 'Maize', 'Pomegranate', 'Coconut'],
    targetConditions: [],
    targetKeywords: ['solar pump', 'solar agricultural pump', 'kusum', 'pm-kusum', 'borewell', 'irrigation', 'water', 'ಸೋಲಾರ್ ಪಂಪ್', 'सोलर पंप'],
    dosageAndUsage: 'Pair with farm pond storage or direct daytime drip irrigation zones; clean solar panels bi-weekly.',
    safetyPrecautions: 'Install lightning arrestor, DC isolator switch, and dry-run sensor inside borewell.',
    indicativePrice: '₹2.45 – ₹2.95 Lakh (before PM-KUSUM state/central subsidy)',
    availabilityStatus: 'Subsidy Eligible / Dealer Stock',
    sellerPortal: 'Kirloskar Solar Official',
    buyUrl: 'https://www.kirloskarpumps.com/products/agriculture-and-domestic/solar-pumps/',
    alternativeSellers: [
      { portal: 'PM-KUSUM Portal', url: 'https://pmkusum.mnre.gov.in/' },
    ],
    adTagline: 'Daytime Irrigation Freedom With Zero Grid Power Bills',
  },

  // 12. AGRICULTURAL TOOLS (Soil Testing Equipment, Greenhouse Equipment, Hand Agricultural Tools)
  {
    id: 'prod-soil-testing-kit',
    imageKey: 'equip_soil_tester',
    category: 'Agricultural Tools',
    equipmentType: 'Soil testing equipment',
    name: {
      kn: 'ಡಿಜಿಟಲ್ 4-ಇನ್-1 ಮಣ್ಣಿನ pH, ತೇವಾಂಶ ಮತ್ತು NPK ಪರೀಕ್ಷಾ ಕಿಟ್',
      en: 'Digital 4-in-1 Soil pH, Moisture, EC & NPK Testing Kit',
      hi: 'डिजिटल 4-इन-1 मिट्टी pH, नमी एवं NPK परीक्षण किट',
      te: 'డిజిటల్ 4-ఇన్-1 నేల pH, తేమ & NPK పరీక్ష కిట్',
      ta: 'டிஜிட்டல் 4-இன்-1 மண் pH, ஈரப்பதம் & NPK சோதனைக் கருவி',
      ml: 'ഡിജിറ്റൽ 4-ഇൻ-1 മണ്ണ് pH, ഈർപ്പം & NPK പരിശോധനാ കിറ്റ്',
      mr: 'डिजिटल ४-इन-१ माती pH, ओलावा व NPK तपासणी किट',
    },
    brand: 'AgroLab / KVK Soil Diagnostics India',
    activeIngredient: 'Backlit Soil Probe (pH 3.5–9.0, Moisture, Light, Soil Temp) + NPK Reagent Strips',
    specifications: ['Instant Field pH & Moisture Readout', 'Rapid N-P-K Qualitative Check', 'Stainless Steel Sensor Probe'],
    shortDesc: 'Portable field soil diagnostic kit for rapid checking of root-zone pH, moisture percentage, and macronutrient trends.',
    whyRecommended: 'Helps calibrate fertilizer dosing and irrigation frequency accurately between annual KVK laboratory soil tests.',
    suitableCrops: ['All Field & Horticultural Crops'],
    targetConditions: ['Nutrient Deficiency'],
    targetKeywords: ['soil test', 'soil testing equipment', 'ph meter', 'npk kit', 'moisture meter', 'soil probe', 'ಮಣ್ಣಿನ ಪರೀಕ್ಷೆ', 'मिट्टी जांच'],
    dosageAndUsage: 'Moisten dry soil slightly with distilled/clean water, insert probe 10–12 cm deep, wait 60 seconds, read pH & moisture.',
    safetyPrecautions: 'Wipe probe dry with soft cloth after every reading; never force probe into stony soil.',
    indicativePrice: '₹1,150 – ₹2,800',
    availabilityStatus: 'In Stock (Official Portal)',
    sellerPortal: 'BigHaat Diagnostics',
    buyUrl: 'https://www.bighaat.com/search?q=soil+ph+moisture+meter+kit',
    alternativeSellers: [
      { portal: 'AgroStar', url: 'https://www.agrostar.in/search?q=soil%20testing' },
    ],
    adTagline: 'Know Your Field pH & Moisture Instantly Before Applying Fertilizers',
  },
  {
    id: 'prod-greenhouse-equipment',
    imageKey: 'equip_greenhouse',
    category: 'Agricultural Tools',
    equipmentType: 'Greenhouse equipment',
    name: {
      kn: 'UV ಪಾಲಿಹೌಸ್ ಫಿಲ್ಮ್ (200 Micron) & 50% ನೆರಳು ಬಲೆ ಕಿಟ್',
      en: 'Polyhouse UV-Stabilized 200-Micron Film & Agro Shade Net Kit',
      hi: 'पॉलीहाउस यूवी-स्थिर 200-माइक्रोन फिल्म व एग्रो शेड नेट किट',
      te: 'పాలీహౌస్ UV-ఫిల్మ్ (200 మైక్రాన్) & ఆగ్రో షేడ్ నెట్ కిట్',
      ta: 'பாலிஹவுஸ் UV பிலிம் (200 மைக்ரான்) & நிழல் வலை கிட்',
      ml: 'പോളിഹൗസ് UV ഫിലിം (200 മൈക്രോൺ) & ഷെയ്ഡ് നെറ്റ് കിറ്റ്',
      mr: 'पॉलीहाऊस UV-स्टॅबिलाइज्ड २००-मायक्रॉन फिल्म व शेडनेट संच',
    },
    brand: 'Ginegar / Garware / Agro Shade India',
    activeIngredient: '5-Layer UV-Stabilized Greenhouse Cladding Film (200 µm) + 50% HDPE Shade Net',
    specifications: ['50% & 75% Shade Options', 'Anti-Drip & Insect-Barrier Mesh Compatible', '3–5 Year UV Durability'],
    shortDesc: 'Climate-controlled greenhouse film, insect-proof net, and agro shade net kit protecting high-value nursery & vegetable crops.',
    whyRecommended: 'Reduces heat stress, blocks virus-carrying whiteflies, and increases marketable yield in Tomatoes, Capsicum & Nurseries.',
    suitableCrops: ['Tomato', 'Capsicum', 'Cucumber', 'Nursery Seedlings', 'Floriculture'],
    targetConditions: ['Viral / Pest Infestation'],
    targetKeywords: ['greenhouse', 'polyhouse', 'shade net', 'net house', 'nursery', 'uv film', 'ಪಾಲಿಹೌಸ್', 'ನೆರಳು ಬಲೆ', 'पॉलीहाउस'],
    dosageAndUsage: 'Install UV-stabilized side facing outward; pair 40-mesh insect net on side vents to exclude whitefly & thrips.',
    safetyPrecautions: 'Secure aluminum profile spring wires tightly against pre-monsoon wind gusts.',
    indicativePrice: '₹2,600 – ₹9,500 per roll (size dependent)',
    availabilityStatus: 'In Stock (Official Portal)',
    sellerPortal: 'BigHaat Greenhouse',
    buyUrl: 'https://www.bighaat.com/search?q=shade+net+polyhouse',
    alternativeSellers: [
      { portal: 'AgroStar', url: 'https://www.agrostar.in/search?q=shade%20net' },
    ],
    adTagline: 'Shield Nurseries & High-Value Vegetables From Heat & Whiteflies',
  },
  {
    id: 'prod-agricultural-hand-tools',
    imageKey: 'equip_tools',
    category: 'Agricultural Tools',
    equipmentType: 'Agricultural tools',
    name: {
      kn: 'ಫಾಲ್ಕನ್ ಪ್ರೂನಿಂಗ್ ಸೆಕೇಟರ್, ಕುಡಗೋಲು & ಕೃಷಿ ಕೈ ಉಪಕರಣಗಳ ಸೆಟ್',
      en: 'Falcon Carbon-Steel Pruning Secateurs & Heavy-Duty Hand Tool Kit',
      hi: 'फाल्कन कार्बन-स्टील प्रूनिंग कटर व कृषि हाथ उपकरण सेट',
      te: 'ఫాల్కన్ ప్రూనింగ్ కట్టర్ & వ్యవసాయ చేతి పనిముట్ల సెట్',
      ta: 'ஃபால்கன் கவாத்து கத்தரிக்கோல் & வேளாண் கைக்கருவிகள் தொகுப்பு',
      ml: 'ഫാൽക്കൺ പ്രൂണിംഗ് കട്ടർ & കാർഷിക കൈ ഉപകരണങ്ങൾ',
      mr: 'फाल्कन छाटणी कात्री व शेतीची हात अवजारे संच',
    },
    brand: 'Falcon Garden & Agri Tools India',
    activeIngredient: 'Hardened Carbon-Steel Bypass Secateur + Hand Weeder Trowel + Pruning Saw',
    specifications: ['Anti-Rust Coated High-Carbon Blades', 'Ergonomic Non-Slip Grip', 'Clean Disease-Free Pruning Cuts'],
    shortDesc: 'Precision hand pruning shears, khurpi weeder, and grafting tools for clean removal of diseased shoots and orchard canopy care.',
    whyRecommended: 'Clean pruning of blighted leaves and suckers prevents fungal/bacterial spread between Tomato, Chilli, and Fruit plants.',
    suitableCrops: ['Tomato', 'Chilli', 'Pomegranate', 'Arecanut', 'Grapes', 'All Crops'],
    targetConditions: ['Fungal Disease', 'Bacterial Disease'],
    targetKeywords: ['tools', 'agricultural tools', 'secateur', 'pruner', 'khurpi', 'hand tool', 'sickle', 'ಕೃಷಿ ಉಪಕರಣ', 'औजार'],
    dosageAndUsage: 'Sanitize blade tip with diluted bleach/spirit between diseased plants while pruning infected lower foliage.',
    safetyPrecautions: 'Engage safety lock after use and oil pivot spring lightly to prevent rust.',
    indicativePrice: '₹490 – ₹1,250 / kit',
    availabilityStatus: 'In Stock (Official Portal)',
    sellerPortal: 'BigHaat Tools',
    buyUrl: 'https://www.bighaat.com/collections/farm-tools',
    alternativeSellers: [
      { portal: 'KisanKraft Tools', url: 'https://www.kisankraft.com/' },
    ],
    adTagline: 'Durable Rust-Resistant Hand Tools for Daily Pruning & Field Care',
  },
];

export const HOME_AD_PRODUCT_IDS: string[] = [
  'prod-npk-19-19-19',          // Chemical Fertilizers
  'prod-organic-vermicompost',  // Organic Fertilizers
  'prod-fungicide-azoxy',       // Fungicides
  'prod-insecticide-neem',      // Insecticides
  'prod-herbicide-shield',      // Herbicides
  'prod-certified-seeds',       // Agricultural Seeds
  'prod-mahindra-tractor',      // Agricultural Machinery
  'prod-drip-irrigation-kit',   // Drip Irrigation Systems
  'prod-solar-water-pump',      // Irrigation Equipment
  'prod-battery-sprayer',       // Sprayers
  'prod-soil-testing-kit',      // Agricultural Tools
];

export function getLocalizedProductName(item: AgriProductItem, lang: Language): string {
  if (typeof item.name === 'string') return item.name;
  return item.name[lang] || item.name.en || item.name.kn;
}

export function matchRecommendedProducts(options: {
  conditionType?: string;
  crop?: string;
  query?: string;
  detectedDisease?: string;
  pesticideNeeded?: boolean;
  pageContext?: 'disease' | 'pest' | 'crop-recommend' | 'fertilizer' | 'growth' | 'water-requirement' | 'chatbot' | 'search';
  categoryFilter?: AgriProductCategory | 'ALL';
  maxResults?: number;
}): AgriProductItem[] {
  const {
    conditionType,
    crop = '',
    query = '',
    detectedDisease = '',
    pesticideNeeded,
    pageContext = 'search',
    categoryFilter = 'ALL',
    maxResults = 4,
  } = options;

  const cond = String(conditionType || '').trim();
  const combinedText = `${crop} ${query} ${detectedDisease}`.toLowerCase();

  // Strictly block product pushing if the leaf image is unclear
  if (cond === 'Unclear') {
    return [];
  }

  // Direct category chip selection in Agronomy Search
  if (categoryFilter && categoryFilter !== 'ALL') {
    return AGRI_PRODUCTS_CATALOGUE
      .filter((p) => p.category === categoryFilter)
      .slice(0, Math.max(maxResults, 6));
  }

  // Healthy leaf -> only gentle soil/organic maintenance, NEVER chemical pesticides/fungicides
  if (cond === 'Healthy') {
    return AGRI_PRODUCTS_CATALOGUE.filter((p) => p.id === 'prod-organic-vermicompost').slice(0, 1);
  }

  const isChemicalProtection = (cat: AgriProductCategory) =>
    cat === 'Pesticide' || cat === 'Fungicide' || cat === 'Insecticide' || cat === 'Herbicide';

  const scored = AGRI_PRODUCTS_CATALOGUE.map((prod) => {
    let score = 0;

    // Strict agronomic safety filtering:
    // 1. If pure Nutrient Deficiency (or fertilizer/water context), NEVER suggest Pesticides/Fungicides/Insecticides/Herbicides
    if (cond === 'Nutrient Deficiency' || pageContext === 'fertilizer' || pageContext === 'water-requirement') {
      if (isChemicalProtection(prod.category)) {
        return { prod, score: -100 };
      }
      if (pageContext !== 'water-requirement' && (prod.category === 'Fertilizer' || prod.category === 'Organic Fertilizer')) {
        score += 35;
      }
    }

    // 2. If explicitly told pesticideNeeded === false on a non-pest scan, block chemical pesticides
    if (pesticideNeeded === false && isChemicalProtection(prod.category)) {
      return { prod, score: -100 };
    }

    // 3. Condition matching
    if (cond && prod.targetConditions.includes(cond as AgriConditionType)) {
      score += 45;
    }
    if (cond === 'Bacterial Disease' && prod.id === 'prod-bactericide-coc') {
      score += 30;
    }
    if (cond === 'Fungal Disease' && prod.id === 'prod-fungicide-azoxy') {
      score += 30;
    }
    if (cond === 'Viral / Pest Infestation' && prod.id === 'prod-insecticide-neem') {
      score += 30;
    }

    // 4. Page context matching
    if (pageContext === 'disease') {
      if (prod.category === 'Fungicide' || prod.category === 'Pesticide' || prod.category === 'Sprayers') score += 20;
    } else if (pageContext === 'pest') {
      if (prod.category === 'Insecticide') score += 40;
      if (prod.category === 'Sprayers') score += 15;
      if (prod.category === 'Herbicide') score -= 40;
    } else if (pageContext === 'crop-recommend') {
      if (prod.category === 'Seeds') score += 45;
      if (prod.category === 'Organic Fertilizer' || prod.category === 'Fertilizer') score += 25;
      if (prod.id === 'prod-seed-sowing-machine' || prod.id === 'prod-paddy-transplanter') score += 18;
    } else if (pageContext === 'growth') {
      if (prod.category === 'Fertilizer' || prod.category === 'Organic Fertilizer') score += 35;
      if (prod.category === 'Sprayers' || prod.category === 'Drip Irrigation Systems' || prod.id === 'prod-soil-testing-kit') score += 12;
    } else if (pageContext === 'water-requirement') {
      if (prod.category === 'Drip Irrigation Systems') score += 55;
      if (prod.category === 'Irrigation Equipment') score += 45;
      if (prod.id === 'prod-soil-testing-kit') score += 15;
    }

    // 5. Keyword & crop match
    if (combinedText.trim()) {
      for (const kw of prod.targetKeywords) {
        if (combinedText.includes(kw.toLowerCase())) {
          score += 18;
        }
      }
      if (prod.equipmentType && combinedText.includes(prod.equipmentType.toLowerCase())) {
        score += 32;
      }
      for (const c of prod.suitableCrops) {
        if (combinedText.includes(c.toLowerCase())) {
          score += 10;
        }
      }
    }

    return { prod, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxResults)
    .map((s) => s.prod);
}
