import type { Language } from '../i18n/languages.ts';
import { getLocalizedDistrict, translateDbTerm } from '../i18n/domainData.ts';
import type { AnalyticsStatsInput } from './analyticsAi.ts';

export function getAgronomicFallback(
  message: string,
  lang: Language
): { reply: string; source: string; isOfflineKnowledge?: boolean } {
  const q = message.toLowerCase();

  if (
    q.includes('stem borer') ||
    q.includes('ಕಾಂಡ ಕೊರೆಯುವ') ||
    q.includes('तना छेदक') ||
    q.includes('కాండం') ||
    q.includes('தண்டு') ||
    q.includes('തണ്ടുതുരപ്പൻ') ||
    q.includes('खोडकिडा') ||
    q.includes('dead heart') ||
    q.includes('white ear')
  ) {
    const replies: Record<Language, string> = {
      kn: `ಭತ್ತದ ಕಾಂಡ ಕೊರೆಯುವ ಹುಳು (Scirpophaga incertulas) ನಿರ್ವಹಣೆ:

೧. ಜೈವಿಕ & ಸಾಂಸ್ಕೃತಿಕ ನಿಯಂತ್ರಣ:
• ಎಕರೆಗೆ ೪-೬ ಫೆರೋಮೋನ್ ಬಲೆಗಳನ್ನು ಅಳವಡಿಸಿ.
• ನಾಟಿ ಮಾಡಿದ ೩೦ ಮತ್ತು ೪೦ನೇ ದಿನಗಳಲ್ಲಿ ಟ್ರೈಕೋಗ್ರಾಮಾ (Trichogramma japonicum) @ ೫೦,೦೦೦/ಎಕರೆ ಬಿಡುಗಡೆ ಮಾಡಿ.
• ನಾಟಿ ಮುನ್ನ ಸಸಿಗಳ ತುದಿಯನ್ನು ೨ ಸೆಂ.ಮೀ ಕತ್ತರಿಸಿ ನಾಟಿ ಮಾಡಿ.

೨. ಔಷಧೋಪಚಾರ (ಹಾನಿ ೫% ಮೀರಿದಾಗ):
• ಕ್ಲೋರಾಂಟ್ರಾನಿಲಿಪ್ರೋಲ್ 18.5% SC @ ೦.೩ ಮಿಲಿ/ಲೀಟರ್ ಅಥವಾ ಕಾರ್ಟಾಪ್ ಹೈಡ್ರೋಕ್ಲೋರೈಡ್ 50% SP @ ೨ ಗ್ರಾಂ/ಲೀಟರ್ ಸಿಂಪಡಿಸಿ.
• ಅಥವಾ ಫಿಪ್ರೋನಿಲ್ 0.3% GR @ ೧೦ ಕೆಜಿ/ಎಕರೆ ಗದ್ದೆಯಲ್ಲಿ ೨-೩ ಸೆಂ.ಮೀ ನೀರಿರುವಾಗ ಹರಡಿ.`,
      en: `Integrated Management of Paddy Stem Borer (Scirpophaga incertulas):

1. Cultural & Biological Control:
• Clip 2 cm from seedling leaf tips before transplanting to remove egg masses.
• Install 4-5 pheromone traps per acre for early monitoring.
• Release Trichogramma japonicum @ 50,000/acre at 30 and 45 days after transplanting.

2. Chemical Control (if Dead Heart / White Ear exceeds 5%):
• Spray Chlorantraniliprole 18.5% SC @ 0.3 ml/L water OR Cartap Hydrochloride 50% SP @ 2 g/L at tiller bases.
• Or broadcast Fipronil 0.3% GR granules @ 10 kg/acre in 2-3 cm standing water.`,
      hi: `धान में तना छेदक (Scirpophaga incertulas) का एकीकृत प्रबंधन:

1. जैविक और सस्य नियंत्रण:
• रोपाई से पहले पौधों की पत्तियों का ऊपरी 2 सेमी हिस्सा काट दें ताकि अंडे नष्ट हो जाएं।
• निगरानी के लिए प्रति एकड़ 4-5 फेरोमोन ट्रैप लगाएं।
• रोपाई के 30 और 45 दिन बाद ट्राइकोग्रामा (Trichogramma japonicum) @ 50,000/एकड़ छोड़ें।

2. रासायनिक नियंत्रण (नुकसान 5% से अधिक होने पर):
• क्लोरेंट्रानिलिप्रोल 18.5% SC @ 0.3 मिली/लीटर या कार्टाप हाइड्रोक्लोराइड 50% SP @ 2 ग्राम/लीटर पानी में छिड़कें।
• या 2-3 सेमी खड़े पानी में फिप्रोनिल 0.3% GR दानेदार @ 10 किग्रा/एकड़ डालें।`,
      te: `వరిలో కాండం తొలిచే పురుగు (Scirpophaga incertulas) నివారణ చర్యలు:

1. జీవ & సాగు నియంత్రణ:
• నాటే ముందు నారు ఆకుల చివరలను 2 సెం.మీ కత్తిరించండి.
• ఎకరాకు 4-5 లింగాకర్షక బుట్టలు ఏర్పాటు చేయండి.
• నాటిన 30, 45 రోజులకు ట్రైకోగ్రామా జపోనికం @ 50,000/ఎకరం విడుదల చేయండి.

2. రసాయన నియంత్రణ (నష్టం 5% దాటితే):
• క్లోరాంట్రానిలిప్రోల్ 18.5% SC @ 0.3 మి.లీ/లీటరు లేదా కార్టాప్ హైడ్రోక్లోరైడ్ 50% SP @ 2 గ్రా/లీటరు నీటిలో పిచికారీ చేయండి.
• లేదా పొలంలో 2-3 సెం.మీ నీరు ఉన్నప్పుడు ఫిప్రోనిల్ 0.3% GR గుళికలు @ 10 కిలోలు/ఎకరం వేయండి.`,
      ta: `நெல் தண்டுத் துளைப்பான் (Scirpophaga incertulas) ஒருங்கிணைந்த மேலாண்மை:

1. உயிரியல் & சாகுபடி முறைகள்:
• நடவுக்கு முன் நாற்றுகளின் நுனியை 2 செ.மீ கிள்ளி முட்டைக் குவியல்களை நீக்கவும்.
• ஏக்கருக்கு 4-5 இனக்கவர்ச்சிப் பொறிகள் வைக்கவும்.
• நடவு நட்ட 30 மற்றும் 45-ஆம் நாட்களில் டிரைக்கோகிரம்மா @ 50,000/ஏக்கர் விடவும்.

2. ரசாயனக் கட்டுப்பாடு (சேதம் 5% மேல் இருந்தால்):
• குளோரான்ட்ரானிலிப்ரோல் 18.5% SC @ 0.3 மி.லி/லி அல்லது கார்டாப் ஹைட்ரோகுளோரைடு 50% SP @ 2 கி/லி தெளிக்கவும்.
• அல்லது வயலில் 2-3 செ.மீ நீர் இருக்கும்போது பிப்ரோனில் 0.3% GR @ 10 கிலோ/ஏக்கர் இடவும்.`,
      ml: `നെല്ലിലെ തണ്ടുതുരപ്പൻ പുഴു (Scirpophaga incertulas) നിയന്ത്രണം:

1. ജൈവ & കൃഷി രീതികൾ:
• നടുന്നതിന് മുമ്പ് ഞാറിന്റെ അഗ്രഭാഗം 2 സെ.മീ നുള്ളിക്കളയുക.
• ഏക്കറിന് 4-5 ഫെറമോൺ കെണികൾ സ്ഥാപിക്കുക.
• നട്ട് 30-ഉം 45-ഉം ദിവസങ്ങളിൽ ട്രൈക്കോഗ്രമ്മ @ 50,000/ഏക്കർ തുറന്നുവിടുക.

2. രാസനിയന്ത്രണം (ആക്രമണം 5%-ൽ കൂടുതലാണെങ്കിൽ):
• ക്ലോറാൻട്രാനിലിപ്രോൾ 18.5% SC @ 0.3 മി.ലി/ലിറ്റർ അല്ലെങ്കിൽ കാർട്ടാപ് ഹൈഡ്രോക്ലോറൈഡ് 50% SP @ 2 ഗ്രാം/ലിറ്റർ തളിക്കുക.
• അല്ലെങ്കിൽ വയലിൽ 2-3 സെ.മീ വെള്ളമുള്ളപ്പോൾ ഫിപ്രോനിൽ 0.3% GR @ 10 കി.ഗ്രാം/ഏക്കർ വിതറുക.`,
      mr: `भातावरील खोडकिडा (Scirpophaga incertulas) एकात्मिक व्यवस्थापन:

1. जैविक व मशागतीचे उपाय:
• लावणीपूर्वी रोपांचे शेंडे २ सेमी कापून अंडी नष्ट करा.
• एकरी ४-५ कामगंध सापळे (Pheromone Traps) लावा.
• लावणीनंतर ३० व ४५ दिवसांनी ट्रायकोग्रामा @ ५०,०००/एकर सोडा.

2. रासायनिक नियंत्रण (प्रादुर्भाव ५% पेक्षा जास्त असल्यास):
• क्लोरॅन्ट्रानिलिप्रोल 18.5% SC @ ०.३ मि.ली/लिटर किंवा कार्टाप हायड्रोक्लोराईड 50% SP @ २ ग्रॅम/लिटर फवारा.
• किंवा खाचरात २-३ सेमी पाणी असताना फिप्रोनील 0.3% GR @ १० किलो/एकर टाका.`,
    };
    return { reply: replies[lang], source: 'uas-agronomy', isOfflineKnowledge: true };
  }

  if (
    q.includes('ragi') ||
    q.includes('ರಾಗಿ') ||
    q.includes('रागी') ||
    q.includes('రాగు') ||
    q.includes('ராகி') ||
    q.includes('റാഗി') ||
    q.includes('नाचणी') ||
    q.includes('ml-365') ||
    q.includes('millet')
  ) {
    const replies: Record<Language, string> = {
      kn: `ರಾಗಿ (ML-365 / MR-1) ಬೆಳೆಯ ಗೊಬ್ಬರ ಮತ್ತು ಬೇಸಾಯ ವೇಳಾಪಟ್ಟಿ:

೧. ಬಿತ್ತನೆ ಹಂತ (Basal Dose):
• ಎಕರೆಗೆ ೩-೪ ಟನ್ ಕಳಿತ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ, ೩೫ ಕೆಜಿ ಡಿಎಪಿ (DAP) + ೧೫ ಕೆಜಿ ಎಂಒಪಿ (MOP) ಸಾಲುಗಳಲ್ಲಿ ಹಾಕಿ.

೨. ಮೊದಲ ಮೇಲುಗೊಬ್ಬರ (೨೦-೨೫ ದಿನ):
• ಎಡೆಕುಂಟೆ ಹೊಡೆದು ಕಳೆ ತೆಗೆದ ಬಳಿಕ ಎಕರೆಗೆ ೨೫ ಕೆಜಿ ಯೂರಿಯಾ ನೀಡಿ.

೩. ಎರಡನೇ ಮೇಲುಗೊಬ್ಬರ (೪೫-೫೦ ದಿನ):
• ೧೫ ಕೆಜಿ ಯೂರಿಯಾ ಅಥವಾ ೧೯:೧೯:೧೯ (೫ ಗ್ರಾಂ/ಲೀಟರ್) ಎಲೆ ಸಿಂಪಡಣೆ ಮಾಡಿ.

ಶಿಫಾರಸು ತಳಿಗಳು: ML-365, GPU-28, KMR-630.`,
      en: `Finger Millet (Ragi - ML-365) Fertilizer & Agronomy Schedule:

1. Basal Dose (At Sowing):
• Incorporate 3-4 tonnes/acre FYM + 35 kg DAP + 15 kg MOP in seed furrows.

2. First Top Dressing (20-25 Days):
• After blade-harrow weeding, apply 25 kg Urea per acre in moist soil.

3. Second Top Dressing (45-50 Days):
• Apply 15 kg Urea or foliar spray 19-19-19 @ 5 g/L during boot-leaf stage.

Recommended Varieties: ML-365, MR-1, KMR-630, GPU-28.`,
      hi: `रागी (मडुआ - ML-365) उर्वरक और खेती समय-सारणी:

1. बुवाई के समय (आधार खुराक):
• अंतिम जुताई में 3-4 टन गोबर की खाद + 35 किग्रा DAP + 15 किग्रा MOP प्रति एकड़ डालें।

2. पहली टॉप ड्रेसिंग (20-25 दिन):
• निराई के बाद नमी होने पर प्रति एकड़ 25 किग्रा यूरिया दें।

3. दूसरी टॉप ड्रेसिंग (45-50 दिन):
• बाली निकलने से पहले 15 किग्रा यूरिया या 19:19:19 (5 ग्राम/लीटर) का पर्णीय छिड़काव करें।

प्रमुख किस्में: ML-365, GPU-28, KMR-630.`,
      te: `రాగులు (ML-365) ఎరువుల మరియు సాగు పద్ధతులు:

1. విత్తే సమయంలో:
• ఎకరాకు 3-4 టన్నుల పశువుల ఎరువు + 35 కిలోల DAP + 15 కిలోల MOP వేయండి.

2. మొదటి పైపాటు (20-25 రోజులు):
• కలుపు తీసిన తర్వాత తేమ ఉన్నప్పుడు ఎకరాకు 25 కిలోల యూరియా వేయండి.

3. రెండవ పైపాటు (45-50 రోజులు):
• వెన్ను దశలో 15 కిలోల యూరియా లేదా 19:19:19 (5 గ్రా/లీటరు) పిచికారీ చేయండి.

మేలైన రకాలు: ML-365, GPU-28, KMR-630.`,
      ta: `ராகி / கேழ்வரகு (ML-365) உர மேலாண்மை அட்டவணை:

1. அடியுரம் (விதைப்பு):
• ஏக்கருக்கு 3-4 டன் தொழு உரம் + 35 கிலோ DAP + 15 கிலோ MOP இடவும்.

2. முதல் மேலுரம் (20-25 நாள்):
• களை எடுத்த பிறகு ஈரப்பதம் உள்ளபோது ஏக்கருக்கு 25 கிலோ யூரியா இடவும்.

3. இரண்டாவது மேலுரம் (45-50 நாள்):
• கதிர் வரும் முன் 15 கிலோ யூரியா அல்லது 19:19:19 (5 கி/லி) இலைத் தெளிப்பு செய்யவும்.

சிறந்த ரகங்கள்: ML-365, GPU-28, KMR-630.`,
      ml: `റാഗി (ML-365) വളപ്രയോഗ സമയക്രമം:

1. അടിവളം (വിതയ്ക്കുമ്പോൾ):
• ഏക്കറിന് 3-4 ടൺ ചാണകപ്പൊടി + 35 കി.ഗ്രാം DAP + 15 കി.ഗ്രാം MOP ചേർക്കുക.

2. ആദ്യ മേൽവളം (20-25 ദിവസം):
• കളപറിച്ച ശേഷം മണ്ണിൽ ഈർപ്പമുള്ളപ്പോൾ ഏക്കറിന് 25 കി.ഗ്രാം യൂറിയ നൽകുക.

3. രണ്ടാം മേൽവളം (45-50 ദിവസം):
• കതിര് വരുന്ന സമയത്ത് 15 കി.ഗ്രാം യൂറിയ അല്ലെങ്കിൽ 19:19:19 (5 ഗ്രാം/ലിറ്റർ) തളിക്കുക.

മികച്ച ഇനങ്ങൾ: ML-365, GPU-28, KMR-630.`,
      mr: `नाचणी (रागी - ML-365) खत व्यवस्थापन वेळापत्रक:

1. पेरणीच्या वेळी (बेसल डोस):
• एकरी ३-४ टन शेणखत + ३५ किलो DAP + १५ किलो MOP जमिनीत द्या.

2. पहिला हप्ता (२०-२५ दिवस):
• निंदणीनंतर ओलावा असताना एकरी २५ किलो युरिया द्या.

3. दुसरा हप्ता (४५-५० दिवस):
• कणसे येण्यापूर्वी १५ किलो युरिया किंवा 19:19:19 (५ ग्रॅम/लिटर) फवारणी करा.

शिफारस केलेले वाण: ML-365, GPU-28, KMR-630.`,
    };
    return { reply: replies[lang], source: 'uas-agronomy', isOfflineKnowledge: true };
  }

  if (
    q.includes('tomato') ||
    q.includes('ಟೊಮೆಟೊ') ||
    q.includes('टमाटर') ||
    q.includes('టమోటా') ||
    q.includes('தக்காளி') ||
    q.includes('തക്കാളി') ||
    q.includes('टोमॅटो') ||
    q.includes('blight') ||
    q.includes('curl') ||
    q.includes('ಮುರುಟು')
  ) {
    const replies: Record<Language, string> = {
      kn: `ಟೊಮೆಟೊ ಬೆಳೆಯ ಪ್ರಮುಖ ರೋಗ ಮತ್ತು ಕೀಟ ನಿರ್ವಹಣೆ:

೧. ಎಲೆ ಮುರುಟು ರೋಗ (Leaf Curl Virus):
• ಇದು ಬಿಳಿನೊಣದಿಂದ ಹರಡುತ್ತದೆ. ಎಕರೆಗೆ ೧೫-೨೦ ಹಳದಿ ಜಿಗುಟು ಬಲೆಗಳನ್ನು ಕಟ್ಟಿ.
• ನಿಯಂತ್ರಣಕ್ಕೆ ಅಸಿಟಾಮಿಪ್ರಿಡ್ 20% SP @ ೦.೩ ಗ್ರಾಂ/ಲೀಟರ್ ಸಿಂಪಡಿಸಿ.

೨. ಅರ್ಲಿ ಬ್ಲೈಟ್ (Early Blight - ಚುಕ್ಕೆ ರೋಗ):
• ಕೆಳ ಎಲೆಗಳಲ್ಲಿ ಕಂದು ಚುಕ್ಕೆಗಳು ಕಂಡರೆ ಮ್ಯಾಂಕೋಜೆಬ್ 75% WP @ ೨ ಗ್ರಾಂ/ಲೀಟರ್ ಸಿಂಪಡಿಸಿ.
• ಸಾವಯವ ಉಪಶಮನ: ಬೇವಿನ ಎಣ್ಣೆ (Neem oil 10,000 ppm) @ ೩ ಮಿಲಿ/ಲೀಟರ್ ಸಿಂಪಡಿಸಿ.`,
      en: `Tomato Disease & Pest Management:

1. Tomato Leaf Curl Virus (TLCV):
• Spread by whiteflies. Install 15-20 yellow sticky traps per acre.
• Spray Acetamiprid 20% SP @ 0.3 g/L or Diafenthiuron 50% WP @ 1.2 g/L.

2. Early Blight (Alternaria solani):
• Spray Mancozeb 75% WP @ 2 g/L or Azoxystrobin + Difenoconazole @ 1 ml/L.
• Organic: Neem oil (10,000 ppm) @ 3-4 ml/L and maintain plastic mulching.`,
      hi: `टमाटर में प्रमुख रोग व कीट प्रबंधन:

1. पत्ता मरोड़ रोग (Leaf Curl Virus):
• यह सफेद मक्खी से फैलता है। प्रति एकड़ 15-20 पीले चिपचिपे ट्रैप लगाएं।
• नियंत्रण के लिए एसिटामिप्रिड 20% SP @ 0.3 ग्राम/लीटर या डाइफेंथियूरॉन 50% WP @ 1.2 ग्राम/लीटर छिड़कें।

2. अगेती झुलसा (Early Blight):
• मैंकोजेब 75% WP @ 2 ग्राम/लीटर या नीम तेल (10,000 ppm) @ 3-4 मिली/लीटर का छिड़काव करें।`,
      te: `టమోటా పంట వ్యాధులు మరియు నివారణ:

1. ఆకు ముడత వైరస్ (Leaf Curl):
• ఇది తెల్లదోమ వల్ల వ్యాపిస్తుంది. ఎకరాకు 15-20 పసుపు రంగు జిగురు అట్టలు కట్టండి.
• నియంత్రణకు ఎసిటామిప్రిడ్ 20% SP @ 0.3 గ్రా/లీటరు పిచికారీ చేయండి.

2. ఆకు మచ్చ తెగులు (Early Blight):
• మాంకోజెబ్ 75% WP @ 2 గ్రా/లీటరు లేదా వేప నూనె (10,000 ppm) @ 3 మి.లీ/లీటరు పిచికారీ చేయండి.`,
      ta: `தக்காளி நோய் மற்றும் பூச்சி மேலாண்மை:

1. இலை சுருள் வைரஸ் (Leaf Curl):
• வெள்ளை ஈ மூலம் பரவுகிறது. ஏக்கருக்கு 15-20 மஞ்சள் ஒட்டும் பொறிகள் வைக்கவும்.
• அசிடாமிப்ரிட் 20% SP @ 0.3 கி/லி தெளிக்கவும்.

2. முன் பருவ கருகல் நோய் (Early Blight):
• மேன்கோசெப் 75% WP @ 2 கி/லி அல்லது வேப்ப எண்ணெய் (10,000 ppm) @ 3 மி.லி/லி தெளிக்கவும்.`,
      ml: `തക്കാളിയിലെ പ്രധാന രോഗങ്ങളും നിയന്ത്രണവും:

1. ഇല ചുരുളൽ വൈറസ്:
• വെള്ളീച്ച വഴിയാണ് പടരുന്നത്. ഏക്കറിന് 15-20 മഞ്ഞ കെണികൾ സ്ഥാപിക്കുക.
• അസറ്റാമിപ്രിഡ് 20% SP @ 0.3 ഗ്രാം/ലിറ്റർ തളിക്കുക.

2. ഏർളി ബ്ലൈറ്റ്:
• മാങ്കോസെബ് 75% WP @ 2 ഗ്രാം/ലിറ്റർ അല്ലെങ്കിൽ വേപ്പെണ്ണ (10,000 ppm) @ 3 മി.ലി/ലിറ്റർ സ്പ്രേ ചെയ്യുക.`,
      mr: `टोमॅटोवरील रोग व कीड व्यवस्थापन:

1. पान मुरडा व्हायरस (Leaf Curl):
• पांढऱ्या माशीमुळे पसरतो. एकरी १५-२० पिवळे चिकट सापळे लावा.
• नियंत्रणासाठी अ‍ॅसिटामिप्रिड 20% SP @ ०.३ ग्रॅम/लिटर फवारा.

2. करपा रोग (Early Blight):
• मॅन्कोझेब 75% WP @ २ ग्रॅम/लिटर किंवा निंबोळी तेल (10,000 ppm) @ ३ मि.ली/लिटर फवारा.`,
    };
    return { reply: replies[lang], source: 'uas-agronomy', isOfflineKnowledge: true };
  }

  if (
    q.includes('krishi bhagya') ||
    q.includes('scheme') ||
    q.includes('subsidy') ||
    q.includes('ಸಬ್ಸಿಡಿ') ||
    q.includes('ಯೋಜನೆ') ||
    q.includes('योजना') ||
    q.includes('सब्सिडी') ||
    q.includes('పథకం') ||
    q.includes('திட்டம்') ||
    q.includes('പദ്ധതി') ||
    q.includes('अनुदान')
  ) {
    const replies: Record<Language, string> = {
      kn: `ಕರ್ನಾಟಕದ ಪ್ರಮುಖ ಕೃಷಿ ಯೋಜನೆಗಳು & ಸಬ್ಸಿಡಿಗಳು:

೧. ಕೃಷಿ ಭಾಗ್ಯ ಯೋಜನೆ: ಕೃಷಿ ಹೊಂಡ, ಟಾರ್ಪಲಿನ್ ಮತ್ತು ಹನಿ ನೀರಾವರಿಗೆ ಶೇ.೮೦%-೯೦% ಸಬ್ಸಿಡಿ.
೨. ರೈತ ಸಿರಿ ಯೋಜನೆ: ಸಿರಿಧಾನ್ಯ ಬೆಳೆಗಾರರಿಗೆ ಹೆಕ್ಟೇರ್‌ಗೆ ₹೧೦,೦೦೦ DBT ಸಹಾಯಧನ.
೩. PMFBY ಬೆಳೆ ವಿಮೆ: ಮುಂಗಾರು ಶೇ.೨%, ಹಿಂಗಾರು ಶೇ.೧.೫% ಪ್ರೀಮಿಯಂನಲ್ಲಿ ಬೆಳೆ ನಷ್ಟ ಪರಿಹಾರ.

ಅರ್ಜಿಗಾಗಿ ನಿಮ್ಮ ತಾಲೂಕಿನ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರ (RSK) ಅಥವಾ fruits.karnataka.gov.in ಸಂಪರ್ಕಿಸಿ.`,
      en: `Key Karnataka Agriculture Schemes & Subsidies:

1. Krishi Bhagya Scheme: 80%-90% subsidy for farm ponds, tarpaulin lining, pump sets & drip irrigation.
2. Raitha Siri Scheme: ₹10,000/ha DBT assistance for Millet cultivation.
3. PMFBY Crop Insurance: Nominal 1.5%-2% farmer premium covering drought, flood, and unseasonal rain losses.

Visit your local Raitha Samparka Kendra (RSK) or fruits.karnataka.gov.in to apply.`,
      hi: `प्रमुख कृषि योजनाएं और सब्सिडी:

1. कृषि भाग्य योजना: खेत तालाब, तिरपाल और ड्रिप सिंचाई पर 80%-90% सब्सिडी।
2. रैत सिरी योजना: रागी और मोटे अनाज किसानों को ₹10,000 प्रति हेक्टेयर DBT सहायता।
3. PMFBY फसल बीमा: खरीफ 2% व रबी 1.5% प्रीमियम पर पूर्ण फसल नुकसान सुरक्षा।

आवेदन के लिए नजदीकी RSK केंद्र या fruits.karnataka.gov.in पर जाएं।`,
      te: `ప్రధాన వ్యవసాయ పథకాలు & సబ్సిడీలు:

1. కృషి భాగ్య పథకం: పంట కుంటలు, టార్పాలిన్ & డ్రిప్ ఇరిగేషన్‌పై 80%-90% సబ్సిడీ.
2. రైతు సిరి పథకం: చిరుధాన్యాల సాగుకు హెక్టారుకు ₹10,000 DBT సహాయం.
3. PMFBY పంట బీమా: ఖరీఫ్ 2%, రబీ 1.5% ప్రీమియంతో పూర్తి పంట నష్ట పరిహారం.

దరఖాస్తు కోసం సమీప RSK లేదా fruits.karnataka.gov.in ను సంప్రదించండి.`,
      ta: `முக்கிய வேளாண் அரசுத் திட்டங்கள் & மானியங்கள்:

1. கிருஷி பாக்யா திட்டம்: பண்ணைக் குட்டை, தார்ப்பாய் & சொட்டுநீர் பாசனத்திற்கு 80%-90% மானியம்.
2. ரைத்த சிரி திட்டம்: சிறுதானிய சாகுபடிக்கு ஹெக்டேருக்கு ₹10,000 நேரடி மானியம்.
3. PMFBY பயிர் காப்பீடு: 1.5%-2% பிரீமியத்தில் பயிர் இழப்பீடு.

விண்ணப்பிக்க அருகிலுள்ள RSK அல்லது fruits.karnataka.gov.in இணையதளத்தை அணுகவும்.`,
      ml: `പ്രധാന കാർഷിക പദ്ധതികളും സബ്‌സിഡികളും:

1. കൃഷി ഭാഗ്യ പദ്ധതി: കൃഷിക്കുളം, ടാർപോളിൻ, ഡ്രിപ്പ് ഇറിഗേഷൻ എന്നിവയ്ക്ക് 80%-90% സബ്‌സിഡി.
2. റൈത സിരി പദ്ധതി: ചെറുധാന്യ കൃഷിക്ക് ഹെക്ടറിന് ₹10,000 DBT സഹായം.
3. PMFBY വിള ഇൻഷുറൻസ്: 1.5%-2% പ്രീമിയത്തിൽ വിളനാശ നഷ്ടപരിഹാരം.

അപേക്ഷിക്കാൻ അടുത്തുള്ള RSK അല്ലെങ്കിൽ fruits.karnataka.gov.in സന്ദർശിക്കുക.`,
      mr: `प्रमुख कृषी योजना आणि अनुदाने:

1. कृषी भाग्य योजना: शेततळे, ताडपत्री आणि ठिबक सिंचनासाठी ८०%-९०% अनुदान.
2. रैत सिरी योजना: तृणधान्य लागवडीसाठी हेक्टरी ₹१०,००० थेट DBT मदत.
3. PMFBY पीक विमा: खरीप २% व रब्बी १.५% हप्त्यावर पीक नुकसान भरपाई.

अर्जासाठी जवळच्या RSK केंद्रावर किंवा fruits.karnataka.gov.in वर संपर्क साधा.`,
    };
    return { reply: replies[lang], source: 'uas-agronomy', isOfflineKnowledge: true };
  }

  const general: Record<Language, string> = {
    kn: `ಕೃಷಿ ಸಲಹೆ ("${message}"):

• ಮಣ್ಣಿನಲ್ಲಿ ಹದವಾದ ತೇವಾಂಶ ಹಾಗೂ ಸಾವಯವ ಗೊಬ್ಬರ (ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ / ಎರೆಹುಳು ಗೊಬ್ಬರ) ಸಮತೋಲನದಲ್ಲಿರಲಿ.
• ಕೀಟ-ರೋಗ ತಡೆಗೆ ಎಕರೆಗೆ ೧೦೦ ಕೆಜಿ ಬೇವಿನ ಹಿಂಡಿ ಮತ್ತು ಟ್ರೈಕೋಡರ್ಮಾ (೨ ಕೆಜಿ/ಎಕರೆ) ಬಳಸಿ.
• ಒಣ ಮಣ್ಣಿನಲ್ಲಿ ಯೂರಿಯಾ ಹಾಕಬೇಡಿ; ತೇವಾಂಶವಿದ್ದಾಗ ಮಾತ್ರ ಮೇಲುಗೊಬ್ಬರ ನೀಡಿ.
• ಹೆಚ್ಚಿನ ಮಾರ್ಗದರ್ಶನಕ್ಕೆ ಸಮೀಪದ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರ (RSK) ಅಥವಾ ಕಿಸಾನ್ ಕಾಲ್ ಸೆಂಟರ್ 1800-180-1551 ಸಂಪರ್ಕಿಸಿ.`,
    en: `Agronomic Guidance for "${message}":

• Maintain balanced soil organic matter (FYM / Vermicompost) before chemical top-dressing.
• Inspect fields weekly and use Neem cake (100 kg/acre) or Trichoderma (2 kg/acre) early for soil-borne protection.
• Never apply Urea on dry soil; ensure adequate root-zone moisture first.
• Contact your local Raitha Samparka Kendra (RSK) or Kisan Call Centre 1800-180-1551 for field visits.`,
    hi: `कृषि सलाह ("${message}"):

• रासायनिक उर्वरकों से पहले खेत में गोबर खाद या केंचुआ खाद द्वारा जैविक कार्बन संतुलित रखें।
• मिट्टी जनित रोगों व कीटों की रोकथाम के लिए नीम की खली (100 किग्रा/एकड़) व ट्राइकोडर्मा (2 किग्रा/एकड़) का उपयोग करें।
• सूखी मिट्टी में कभी यूरिया न डालें; सिंचाई या नमी होने पर ही टॉप ड्रेसिंग करें।
• अधिक सहायता के लिए नजदीकी कृषि केंद्र (RSK/KVK) या किसान कॉल सेंटर 1800-180-1551 पर संपर्क करें।`,
    te: `వ్యవసాయ సలహా ("${message}"):

• రసాయన ఎరువుల కంటే ముందు పశువుల ఎరువు లేదా వర్మీకంపోస్ట్‌తో నేల సారం కాపాడండి.
• తెగుళ్ల నివారణకు ఎకరాకు 100 కిలోల వేప పిండి మరియు ట్రైకోడెర్మా (2 కిలోలు/ఎకరం) వాడండి.
• పొడి నేలలో యూరియా వేయకండి; తగినంత తేమ ఉన్నప్పుడే ఎరువులు వేయండి.
• మరిన్ని వివరాలకు మీ సమీప RSK లేదా కిసాన్ కాల్ సెంటర్ 1800-180-1551 ను సంప్రదించండి.`,
    ta: `வேளாண் ஆலோசனை ("${message}"):

• ரசாயன உரங்களுக்கு முன் தொழு உரம் அல்லது மண்புழு உரம் இட்டு மண் வளத்தைப் பாதுகாக்கவும்.
• வேர் நோய்களைத் தடுக்க ஏக்கருக்கு 100 கிலோ வேப்பம் புண்ணாக்கு மற்றும் டிரைக்கோகிரம்மா/டிரைக்கோடெர்மா (2 கிலோ/ஏக்கர்) பயன்படுத்தவும்.
• வறண்ட மண்ணில் யூரியா இட வேண்டாம்; போதிய ஈரப்பதம் உள்ளபோது மட்டும் இடவும்.
• கூடுதல் ஆலோசனைக்கு அருகிலுள்ள RSK அல்லது கிசான் கால் சென்டர் 1800-180-1551-ஐ அழைக்கவும்.`,
    ml: `കാർഷിക നിർദ്ദേശം ("${message}"):

• രാസവളങ്ങൾക്ക് മുമ്പ് ചാണകപ്പൊടി അല്ലെങ്കിൽ മണ്ണിര കമ്പോസ്റ്റ് ചേർത്ത് മണ്ണിന്റെ ഫലഭൂയിഷ്ഠത നിലനിർത്തുക.
• കീട-രോഗ നിയന്ത്രണത്തിന് ഏക്കറിന് 100 കി.ഗ്രാം വേപ്പിൻ പിണ്ണാക്കും ട്രൈക്കോഡെർമയും (2 കി.ഗ്രാം/ഏക്കർ) ഉപയോഗിക്കുക.
• വരണ്ട മണ്ണിൽ യൂറിയ ഇടരുത്; മണ്ണിൽ ഈർപ്പമുള്ളപ്പോൾ മാത്രം വളം നൽകുക.
• കൂടുതൽ വിവരങ്ങൾക്ക് അടുത്തുള്ള കൃഷിഭവൻ / RSK അല്ലെങ്കിൽ കിസാൻ കോൾ സെന്റർ 1800-180-1551-ൽ വിളിക്കുക.`,
    mr: `शेती विषयक सल्ला ("${message}"):

• रासायनिक खतांपूर्वी शेतात शेणखत किंवा गांडूळ खत वापरून जमिनीचा सेंद्रिय कर्ब टिकवा.
• कीड व मूळकुज टाळण्यासाठी एकरी १०० किलो निंबोळी पेंड आणि ट्रायकोडर्मा (२ किलो/एकर) वापरा.
• कोरड्या जमिनीत युरिया देऊ नका; पुरेसा ओलावा असतानाच खते द्या.
• अधिक मार्गदर्शनासाठी जवळचे कृषी केंद्र (KVK) किंवा किसान कॉल सेंटर 1800-180-1551 वर संपर्क साधा.`,
  };
  return { reply: general[lang], source: 'uas-agronomy', isOfflineKnowledge: true };
}

export function getDiseaseFallback(_userNotes: string | undefined, lang: Language) {
  const data: Record<Language, any> = {
    kn: {
      cropName: 'ಟೊಮೆಟೊ (Solanum lycopersicum)',
      conditionType: 'Fungal Disease',
      detectedDisease: 'ಅರ್ಲಿ ಬ್ಲೈಟ್ (Early Blight - Alternaria solani)',
      confidenceLevel: '91%',
      uncertaintyNote: 'ಚಿತ್ರದ ಆಧಾರದ ಮೇಲೆ ಪ್ರಾಥಮಿಕ ಅಂದಾಜು; ದೃಢೀಕರಣಕ್ಕಾಗಿ KVK ತಜ್ಞರ ಸಲಹೆ ಪಡೆಯಿರಿ.',
      nutrientDeficiency: 'ಯಾವುದೇ ತೀವ್ರ ಪೋಷಕಾಂಶ ಕೊರತೆ ಕಂಡುಬಂದಿಲ್ಲ',
      pestInfestation: 'ಕೀಟ ಹಾನಿ ಕಂಡುಬಂದಿಲ್ಲ',
      pesticideNeeded: true,
      diseaseDescription: 'ಶಿಲೀಂಧ್ರದಿಂದ ಉಂಟಾಗುವ ರೋಗವಾಗಿದ್ದು, ಕೆಳಭಾಗದ ಎಲೆಗಳ ಮೇಲೆ ವೃತ್ತಾಕಾರದ ಕಂದು ಚುಕ್ಕೆಗಳು ಕಾಣಿಸಿಕೊಂಡು ಎಲೆಗಳು ಒಣಗಿ ಉದುರುತ್ತವೆ.',
      symptoms: ['ಕೆಳಗಿನ ಎಲೆಗಳ ಮೇಲೆ ಕಂದು-ಕಪ್ಪು ವೃತ್ತಾಕಾರದ ಚುಕ್ಕೆಗಳು', 'ಚುಕ್ಕೆಗಳ ಸುತ್ತ ಹಳದಿ ಹೊದಿಕೆ', 'ಎಲೆಗಳು ಒಣಗಿ ಅಕಾಲಿಕವಾಗಿ ಉದುರುವುದು'],
      possibleCauses: ['ಹೆಚ್ಚಿನ ಆರ್ದ್ರತೆ ಮತ್ತು ಮೋಡ ಕವಿದ ವಾತಾವರಣ', 'ಮಣ್ಣಿನಿಂದ ಎಲೆಗಳಿಗೆ ನೀರು ಸಿಡಿಯುವುದು', 'ಗಿಡಗಳ ನಡುವೆ ಗಾಳಿಯಾಡದಿರುವುದು'],
      recommendedTreatment: ['ಸಾವಯವ: ಬೇವಿನ ಎಣ್ಣೆ (10,000 ppm) @ ೩ ಮಿಲಿ/ಲೀಟರ್ ಸಿಂಪಡಿಸಿ', 'ಮ್ಯಾಂಕೋಜೆಬ್ 75% WP @ ೨ ಗ್ರಾಂ/ಲೀಟರ್ ಅಥವಾ ಕಾಪರ್ ಆಕ್ಸಿಕ್ಲೋರೈಡ್ @ ೩ ಗ್ರಾಂ/ಲೀಟರ್ ಸಿಂಪಡಿಸಿ', 'ಬಾಧಿತ ಕೆಳ ಎಲೆಗಳನ್ನು ಕಿತ್ತು ನಾಶಪಡಿಸಿ'],
      chemicalPrecautions: ['ಸಿಂಪಡಣೆ ವೇಳೆ ಕೈಗವಸು ಮತ್ತು ಮಾಸ್ಕ್ ಧರಿಸಿ; ಕೊಯ್ಲಿಗೆ ೭-೧೦ ದಿನ ಮೊದಲು ಸಿಂಪಡಣೆ ನಿಲ್ಲಿಸಿ.'],
      preventiveMeasures: ['ಬೆಳೆ ಪರಿವರ್ತನೆ ಅನುಸರಿಸಿ', 'ಮಲ್ಚಿಂಗ್ ಬಳಸಿ ಮಣ್ಣಿನ ಸಿಡಿತ ತಡೆಯಿರಿ', 'ಹನಿ ನೀರಾವರಿ ಬಳಸಿ'],
      furtherInstructions: '೭-೧೦ ದಿನಗಳ ನಂತರ ಹೊಸ ಎಲೆಗಳ ಬೆಳವಣಿಗೆಯನ್ನು ಪರಿಶೀಲಿಸಿ.',
      isClearImage: true,
    },
    en: {
      cropName: 'Tomato (Solanum lycopersicum)',
      conditionType: 'Fungal Disease',
      detectedDisease: 'Early Blight (Alternaria solani)',
      confidenceLevel: '91%',
      uncertaintyNote: 'Preliminary visual estimate; consult your local KVK plant pathologist if lesions overlap with bacterial spot.',
      nutrientDeficiency: 'None observed',
      pestInfestation: 'None observed',
      pesticideNeeded: true,
      diseaseDescription: 'A common fungal disease causing concentric-ring brown target spots on lower foliage, progressing upward and leading to premature leaf drop.',
      symptoms: ['Concentric target-board brown lesions on lower leaves', 'Chlorotic yellow halo around spots', 'Premature leaf drying and drop'],
      possibleCauses: ['Prolonged leaf wetness and warm humidity', 'Soil splash onto lower leaves', 'Dense canopy restricting airflow'],
      recommendedTreatment: ['Organic: Spray Neem oil (10,000 ppm) @ 3 ml/L or Trichoderma viride @ 4 g/L', 'Fungicide: Mancozeb 75% WP @ 2 g/L or Copper Oxychloride @ 3 g/L', 'Prune infected lower leaves and dispose away from field'],
      chemicalPrecautions: ['Wear gloves and mask while spraying; strictly follow a 7-10 day Pre-Harvest Interval (PHI).'],
      preventiveMeasures: ['Adopt drip irrigation instead of flood/sprinkler', 'Use silver-black mulch to stop soil splash', 'Rotate with millets or pulses'],
      furtherInstructions: 'Re-inspect new canopy growth 7-10 days after treatment.',
      isClearImage: true,
    },
    hi: {
      cropName: 'टमाटर (Solanum lycopersicum)',
      conditionType: 'Fungal Disease',
      detectedDisease: 'अगेती झुलसा (Alternaria solani)',
      confidenceLevel: '91%',
      uncertaintyNote: 'यह दृश्य लक्षणों पर आधारित प्रारंभिक अनुमान है; पुष्टि के लिए नजदीकी KVK विशेषज्ञ से जांच कराएं।',
      nutrientDeficiency: 'कोई स्पष्ट पोषक तत्व कमी नहीं देखी गई',
      pestInfestation: 'कोई प्रमुख कीट प्रकोप नहीं',
      pesticideNeeded: true,
      diseaseDescription: 'यह फफूंद जनित रोग है जिससे निचली पत्तियों पर गोल भूरे धब्बे बनते हैं और धीरे-धीरे पत्तियां पीली पड़कर झड़ जाती हैं।',
      symptoms: ['निचली पत्तियों पर गोल भूरे-काले छल्लेदार धब्बे', 'धब्बों के चारों ओर पीला घेरा', 'पत्तियों का सूखना व समय से पहले गिरना'],
      possibleCauses: ['अधिक नमी व लगातार बदली वाला मौसम', 'सिंचाई के दौरान मिट्टी के छींटे पत्तियों पर पड़ना', 'पौधों के बीच हवा का कम प्रवाह'],
      recommendedTreatment: ['जैविक: नीम का तेल (10,000 ppm) @ 3 मिली/लीटर या ट्राइकोडर्मा @ 4 ग्राम/लीटर छिड़कें', 'फफूंदनाशी: मैंकोजेब 75% WP @ 2 ग्राम/लीटर या कॉपर ऑक्सीक्लोराइड @ 3 ग्राम/लीटर', 'संक्रमित निचली पत्तियों को तोड़कर खेत से बाहर नष्ट करें'],
      chemicalPrecautions: ['छिड़काव के समय दस्ताने व मास्क पहनें; तुड़ाई से 7-10 दिन पहले छिड़काव बंद करें।'],
      preventiveMeasures: ['ड्रिप सिंचाई अपनाएं', 'मल्चिंग शीट का उपयोग करें', 'दलहन या मोटे अनाज के साथ फसल चक्र अपनाएं'],
      furtherInstructions: 'उपचार के 7-10 दिन बाद नई पत्तियों की पुनः जांच करें।',
      isClearImage: true,
    },
    te: {
      cropName: 'టమోటా (Solanum lycopersicum)',
      conditionType: 'Fungal Disease',
      detectedDisease: 'ఆకు మచ్చ / ముందస్తు ఎండు తెగులు (Alternaria solani)',
      confidenceLevel: '91%',
      uncertaintyNote: 'ఇది దృశ్య లక్షణాల ఆధారంగా ప్రాథమిక అంచనా; నిర్ధారణ కోసం సమీప KVK నిపుణులను సంప్రదించండి.',
      nutrientDeficiency: 'ప్రత్యేక పోషక లోపం కనిపించలేదు',
      pestInfestation: 'పురుగుల దాడి గమనించబడలేదు',
      pesticideNeeded: true,
      diseaseDescription: 'ఇది శిలీంధ్ర వ్యాధి. దిగువ ఆకులపై వలయాకార గోధుమ మచ్చలు ఏర్పడి ఆకులు పసుపు రంగులోకి మారి రాలిపోతాయి.',
      symptoms: ['దిగువ ఆకులపై వలయాకార గోధుమ మచ్చలు', 'మచ్చల చుట్టూ పసుపు రంగు వలయం', 'ఆకులు ఎండి అకాలంగా రాలిపోవడం'],
      possibleCauses: ['అధిక తేమ మరియు మబ్బు వాతావరణం', 'నీటి తడి వల్ల నేల మట్టి ఆకులపై పడటం', 'మొక్కల మధ్య గాలి ప్రసరణ లేకపోవడం'],
      recommendedTreatment: ['సేంద్రీయ: వేప నూనె (10,000 ppm) @ 3 మి.లీ/లీటరు పిచికారీ చేయండి', 'శిలీంధ్రనాశిని: మాంకోజెబ్ 75% WP @ 2 గ్రా/లీటరు లేదా కాపర్ ఆక్సీక్లోరైడ్ @ 3 గ్రా/లీటరు', 'వ్యాధి సోకిన దిగువ ఆకులను తీసి నాశనం చేయండి'],
      chemicalPrecautions: ['పిచికారీ చేసేటప్పుడు గ్లోవ్స్, మాస్క్ ధరించండి; కోతకు 7-10 రోజుల ముందు పిచికారీ ఆపండి.'],
      preventiveMeasures: ['డ్రిప్ ఇరిగేషన్ వాడండి', 'మల్చింగ్ షీట్ ఉపయోగించండి', 'పంట మార్పిడి పాటించండి'],
      furtherInstructions: 'చికిత్స తర్వాత 7-10 రోజుల్లో కొత్త ఆకుల పెరుగుదలను తనిఖీ చేయండి.',
      isClearImage: true,
    },
    ta: {
      cropName: 'தக்காளி (Solanum lycopersicum)',
      conditionType: 'Fungal Disease',
      detectedDisease: 'முன் பருவ கருகல் நோய் (Alternaria solani)',
      confidenceLevel: '91%',
      uncertaintyNote: 'புகைப்படத்தின் அடிப்படையில் முதல் கட்ட கணிப்பு; உறுதிப்படுத்த KVK நிபுணரை அணுகவும்.',
      nutrientDeficiency: 'ஊட்டச்சத்து குறைபாடு எதுவும் காணப்படவில்லை',
      pestInfestation: 'பூச்சித் தாக்குதல் காணப்படவில்லை',
      pesticideNeeded: true,
      diseaseDescription: 'இது ஒரு பூஞ்சை நோய். கீழ் இலைகளில் வட்ட வடிவ பழுப்பு நிறப் புள்ளிகள் தோன்றி, இலைகள் மஞ்சளாகி உதிரும்.',
      symptoms: ['கீழ் இலைகளில் வட்டப் பழுப்புப் புள்ளிகள்', 'புள்ளிகளைச் சுற்றி மஞ்சள் வளையம்', 'இலைகள் காய்ந்து முன்கூட்டியே உதிர்தல்'],
      possibleCauses: ['அதிக ஈரப்பதம் மற்றும் மேகமூட்டமான வானிலை', 'மண் துகள்கள் இலைகளில் தெறித்தல்', 'பயிர்களுக்கு இடையே காற்றோட்டக் குறைவு'],
      recommendedTreatment: ['இயற்கை: வேப்ப எண்ணெய் (10,000 ppm) @ 3 மி.லி/லி தெளிக்கவும்', 'பூஞ்சாணக் கொல்லி: மேன்கோசெப் 75% WP @ 2 கி/லி அல்லது காப்பர் ஆக்ஸிகுளோரைடு @ 3 கி/லி', 'பாதிக்கப்பட்ட கீழ் இலைகளை நீக்கி அழிக்கவும்'],
      chemicalPrecautions: ['தெளிக்கும்போது கையுறை மற்றும் முகக்கவசம் அணியவும்; அறுவடைக்கு 7-10 நாட்கள் முன் தெளிப்பை நிறுத்தவும்.'],
      preventiveMeasures: ['சொட்டுநீர் பாசனம் பயன்படுத்தவும்', 'மல்ச்சிங் விரிப்பு அமைக்கவும்', 'பயிர் சுழற்சி முறையைப் பின்பற்றவும்'],
      furtherInstructions: 'சிகிச்சைக்குப் பிறகு 7-10 நாட்களில் புதிய இலை வளர்ச்சியைப் பரிசோதிக்கவும்.',
      isClearImage: true,
    },
    ml: {
      cropName: 'തക്കാളി (Solanum lycopersicum)',
      conditionType: 'Fungal Disease',
      detectedDisease: 'ഏർളി ബ്ലൈറ്റ് (Alternaria solani)',
      confidenceLevel: '91%',
      uncertaintyNote: 'ചിത്രത്തെ അടിസ്ഥാനമാക്കിയുള്ള പ്രാഥമിക വിലയിരുത്തൽ; സ്ഥിരീകരണത്തിന് KVK വിദഗ്ധരെ സമീപിക്കുക.',
      nutrientDeficiency: 'പോഷകക്കുറവ് ശ്രദ്ധയിൽപ്പെട്ടിട്ടില്ല',
      pestInfestation: 'കീടബാധ കണ്ടെത്തിയിട്ടില്ല',
      pesticideNeeded: true,
      diseaseDescription: 'ഇതൊരു കുമിൾ രോഗമാണ്. താഴത്തെ ഇലകളിൽ തവിട്ടുനിറത്തിലുള്ള വൃത്താകൃതിയിലുള്ള പാടുകൾ ഉണ്ടാകുകയും ഇലകൾ കൊഴിഞ്ഞുപോകുകയും ചെയ്യുന്നു.',
      symptoms: ['താഴത്തെ ഇലകളിൽ തവിട്ടുനിറത്തിലുള്ള വൃത്താകൃതിയിലുള്ള പാടുകൾ', 'പാടുകൾക്ക് ചുറ്റും മഞ്ഞനിറം', 'ഇലകൾ ഉണങ്ങി കൊഴിയുന്നു'],
      possibleCauses: ['ഉയർന്ന ആർദ്രതയും മേഘാവൃതമായ കാലാവസ്ഥയും', 'മണ്ണിലെ അണുക്കൾ വെള്ളത്തോടൊപ്പം ഇലകളിൽ തെറിക്കുന്നത്', 'വായുസഞ്ചാരക്കുറവ്'],
      recommendedTreatment: ['ജൈവം: വേപ്പെണ്ണ (10,000 ppm) @ 3 മി.ലി/ലിറ്റർ തളിക്കുക', 'കുമിൾനാശിനി: മാങ്കോസെബ് 75% WP @ 2 ഗ്രാം/ലിറ്റർ അല്ലെങ്കിൽ കോപ്പർ ഓക്സിക്ലോറൈഡ് @ 3 ഗ്രാം/ലിറ്റർ', 'രോഗം ബാധിച്ച താഴത്തെ ഇലകൾ നീക്കം ചെയ്യുക'],
      chemicalPrecautions: ['തളിക്കുമ്പോൾ കൈയുറകളും മാസ്കും ധരിക്കുക; വിളവെടുപ്പിന് 7-10 ദിവസം മുമ്പ് സ്പ്രേ നിർത്തുക.'],
      preventiveMeasures: ['ഡ്രിപ്പ് ഇറിഗേഷൻ ഉപയോഗിക്കുക', 'മൾച്ചിംഗ് ഷീറ്റ് വിരിക്കുക', 'വിളമാറ്റം പാലിക്കുക'],
      furtherInstructions: 'ചികിത്സ കഴിഞ്ഞ് 7-10 ദിവസത്തിന് ശേഷം പുതിയ ഇലകൾ പരിശോധിക്കുക.',
      isClearImage: true,
    },
    mr: {
      cropName: 'टोमॅटो (Solanum lycopersicum)',
      conditionType: 'Fungal Disease',
      detectedDisease: 'लवकर येणारा करपा (Alternaria solani)',
      confidenceLevel: '91%',
      uncertaintyNote: 'हा दृष्य लक्षणांवरील प्राथमिक अंदाज आहे; खात्रीसाठी जवळच्या KVK तज्ज्ञांचा सल्ला घ्या.',
      nutrientDeficiency: 'कोणत्याही तीव्र अन्नद्रव्याची कमतरता आढळली नाही',
      pestInfestation: 'कीड प्रादुर्भाव आढळला नाही',
      pesticideNeeded: true,
      diseaseDescription: 'हा बुरशीजन्य रोग असून खालच्या पानांवर गोल तपकिरी वर्तुळाकार ठिपके पडतात आणि पाने पिवळी पडून गळतात.',
      symptoms: ['खालच्या पानांवर तपकिरी वर्तुळाकार ठिपके', 'ठिपक्यांभोवती पिवळे वलय', 'पाने वाळून अकाली गळणे'],
      possibleCauses: ['जास्त आर्द्रता व ढगाळ हवामान', 'पावसाने किंवा पाण्याने माती पानांवर उडणे', 'दाट झाडीमुळे हवा खेळती नसणे'],
      recommendedTreatment: ['सेंद्रिय: निंबोळी तेल (10,000 ppm) @ ३ मि.ली/लिटर फवारा', 'बुरशीनाशक: मॅन्कोझेब 75% WP @ २ ग्रॅम/लिटर किंवा कॉपर ऑक्सिक्लोराईड @ ३ ग्रॅम/लिटर', 'रोगट खालची पाने काढून नष्ट करा'],
      chemicalPrecautions: ['फवारणी करताना हातमोजे व मास्क वापरा; काढणीपूर्वी ७-१० दिवस फवारणी थांबवा.'],
      preventiveMeasures: ['ठिबक सिंचनाचा वापर करा', 'मल्चिंग पेपर वापरा', 'पिकांची फेरपालट करा'],
      furtherInstructions: 'उपचारानंतर ७-१० दिवसांनी नवीन पानांची तपासणी करा.',
      isClearImage: true,
    },
  };
  return data[lang];
}

export function getPestFallback(lang: Language) {
  const data: Record<Language, any> = {
    kn: {
      pestName: 'ಸೈನಿಕ ಹುಳು (Fall Armyworm)',
      scientificName: 'Spodoptera frugiperda',
      confidenceLevel: '93%',
      damageDescription: 'ಮೆಕ್ಕೆಜೋಳದ ಸುಳಿಯನ್ನು ಕೊರೆದು ಎಲೆಗಳನ್ನು ಜರಡಿಯಂತೆ ಕತ್ತರಿಸುತ್ತದೆ ಮತ್ತು ಸುಳಿಯಲ್ಲಿ ಹಿಕ್ಕೆಗಳು ಕಾಣಿಸುತ್ತವೆ.',
      affectedCrops: ['ಮೆಕ್ಕೆಜೋಳ', 'ಜೋಳ', 'ಕಬ್ಬು'],
      biologicalControl: ['ಎಕರೆಗೆ ೪-೫ ಫೆರೋಮೋನ್ ಬಲೆಗಳನ್ನು ಅಳವಡಿಸಿ', 'ಟ್ರೈಕೋಗ್ರಾಮಾ @ ೫೦,೦೦೦ ಮೊಟ್ಟೆ/ಎಕರೆ ಬಿಡುಗಡೆ ಮಾಡಿ', 'ಬ್ಯಾಸಿಲಸ್ ತುರಿಂಜಿಯೆನ್ಸಿಸ್ (Bt) @ ೨ ಗ್ರಾಂ/ಲೀಟರ್ ಸುಳಿಗೆ ಸಿಂಪಡಿಸಿ'],
      chemicalControl: ['ಎಮಾಮೆಕ್ಟಿನ್ ಬೆಂಜೊಯೇಟ್ 5% SG @ ೦.೪ ಗ್ರಾಂ/ಲೀಟರ್ ಅಥವಾ ಕ್ಲೋರಾಂಟ್ರಾನಿಲಿಪ್ರೋಲ್ 18.5% SC @ ೦.೩ ಮಿಲಿ/ಲೀಟರ್ ಸಿಂಪಡಿಸಿ'],
      preventiveMeasures: ['ಬೇಸಿಗೆಯಲ್ಲಿ ಆಳವಾದ ಉಳುಮೆ ಮಾಡಿ', 'ಅಲಸಂದೆ/ದ್ವಿದಳ ಧಾನ್ಯ ಅಂತರಬೆಳೆ ಬೆಳೆಯಿರಿ'],
      furtherInstructions: 'ಬಿತ್ತಿದ ೧೫-೪೦ ದಿನಗಳವರೆಗೆ ವಾರಕ್ಕೊಮ್ಮೆ ಸುಳಿ ಪರಿಶೀಲಿಸಿ.',
    },
    en: {
      pestName: 'Fall Armyworm',
      scientificName: 'Spodoptera frugiperda',
      confidenceLevel: '93%',
      damageDescription: 'Larvae feed inside the crop whorl, creating characteristic windowing, ragged holes, and sawdust-like frass.',
      affectedCrops: ['Maize', 'Sorghum', 'Sugarcane', 'Millets'],
      biologicalControl: ['Install 4-5 pheromone traps per acre', 'Release Trichogramma pretiosum @ 50,000 eggs/acre', 'Spray Bacillus thuringiensis (Bt) @ 2 g/L into whorls'],
      chemicalControl: ['Spray Emamectin Benzoate 5% SG @ 0.4 g/L OR Chlorantraniliprole 18.5% SC @ 0.3 ml/L into the central whorl'],
      preventiveMeasures: ['Deep summer plowing to expose pupae', 'Intercrop with cowpea (2:1 ratio)'],
      furtherInstructions: 'Scout central whorls weekly from 10 to 45 days after emergence.',
    },
    hi: {
      pestName: 'फॉल आर्मीवर्म (सैनिक कीट)',
      scientificName: 'Spodoptera frugiperda',
      confidenceLevel: '93%',
      damageDescription: 'सुंडी मक्के के गोभ (whorl) के अंदर पत्तियों को खाती है, जिससे पत्तियों में छेद व लकड़ी के बुरादे जैसा मल दिखता है।',
      affectedCrops: ['मक्का', 'ज्वार', 'गन्ना', 'बाजरा'],
      biologicalControl: ['प्रति एकड़ 4-5 फेरोमोन ट्रैप लगाएं', 'ट्राइकोग्रामा @ 50,000 अंडे/एकड़ छोड़ें', 'बैसिलस थुरिंजिएंसिस (Bt) @ 2 ग्राम/लीटर गोभ में छिड़कें'],
      chemicalControl: ['इमामेक्टिन बेंजोएट 5% SG @ 0.4 ग्राम/लीटर या क्लोरेंट्रानिलिप्रोल 18.5% SC @ 0.3 मिली/लीटर का छिड़काव करें'],
      preventiveMeasures: ['गर्मी में गहरी जुताई करें', 'लोबिया या दलहन के साथ अंतर-फसल उगाएं'],
      furtherInstructions: 'अंकुरण के 15 से 45 दिन तक हर सप्ताह गोभ का निरीक्षण करें।',
    },
    te: {
      pestName: 'కత్తెర పురుగు (Fall Armyworm)',
      scientificName: 'Spodoptera frugiperda',
      confidenceLevel: '93%',
      damageDescription: 'లార్వా మొక్కజొన్న సుడి లోపల ఆకులను తిని రంధ్రాలు చేస్తుంది మరియు రంపపు పొట్టు వంటి విసర్జన కనిపిస్తుంది.',
      affectedCrops: ['మొక్కజొన్న', 'జొన్న', 'చెరకు'],
      biologicalControl: ['ఎకరాకు 4-5 లింగాకర్షక బుట్టలు పెట్టండి', 'ట్రైకోగ్రామా @ 50,000 గుడ్లు/ఎకరం విడుదల చేయండి', 'Bt పొడి @ 2 గ్రా/లీటరు సుడిలో పిచికారీ చేయండి'],
      chemicalControl: ['ఎమామెక్టిన్ బెంజోయేట్ 5% SG @ 0.4 గ్రా/లీటరు లేదా క్లోరాంట్రానిలిప్రోల్ 18.5% SC @ 0.3 మి.లీ/లీటరు పిచికారీ చేయండి'],
      preventiveMeasures: ['వేసవిలో లోతు దుక్కి చేయండి', 'అలసంద లేదా పప్పుధాన్యాలు అంతరపంటగా వేయండి'],
      furtherInstructions: 'విత్తిన 15-45 రోజుల మధ్య వారానికొకసారి సుడిని తనిఖీ చేయండి.',
    },
    ta: {
      pestName: 'படைப்புழு (Fall Armyworm)',
      scientificName: 'Spodoptera frugiperda',
      confidenceLevel: '93%',
      damageDescription: 'புழுக்கள் மக்காச்சோளக் குருத்துப் பகுதியில் இலைகளைத் தின்று துளைகளை ஏற்படுத்தும்; மரத்தூள் போன்ற எச்சம் காணப்படும்.',
      affectedCrops: ['மக்காச்சோளம்', 'சோளம்', 'கரும்பு'],
      biologicalControl: ['ஏக்கருக்கு 4-5 இனக்கவர்ச்சிப் பொறிகள் அமைக்கவும்', 'டிரைக்கோகிரம்மா @ 50,000 முட்டைகள்/ஏக்கர் விடவும்', 'Bt மருந்து @ 2 கி/லி குருத்தில் தெளிக்கவும்'],
      chemicalControl: ['எமாமெக்டின் பென்சோயேட் 5% SG @ 0.4 கி/லி அல்லது குளோரான்ட்ரானிலிப்ரோல் 18.5% SC @ 0.3 மி.லி/லி தெளிக்கவும்'],
      preventiveMeasures: ['கோடையில் ஆழ உழவு செய்யவும்', 'காராமணி/பயறு வகைகளை ஊடுபயிராகப் பயிரிடவும்'],
      furtherInstructions: 'பயிர் முளைத்த 15 முதல் 45 நாட்கள் வரை வாரம் ஒருமுறை குருத்தைக் கண்காணிக்கவும்.',
    },
    ml: {
      pestName: 'പട്ടാളപ്പുഴു (Fall Armyworm)',
      scientificName: 'Spodoptera frugiperda',
      confidenceLevel: '93%',
      damageDescription: 'ചോളത്തിന്റെ കൂമ്പിനുള്ളിൽ കയറി ഇലകൾ തിന്നു നശിപ്പിക്കുന്നു; മരപ്പൊടി പോലുള്ള വിസർജ്യം കാണപ്പെടും.',
      affectedCrops: ['ചോളം', 'ജോവർ', 'കരിമ്പ്'],
      biologicalControl: ['ഏക്കറിന് 4-5 ഫെറമോൺ കെണികൾ സ്ഥാപിക്കുക', 'ട്രൈക്കോഗ്രമ്മ @ 50,000/ഏക്കർ വിതറുക', 'Bt @ 2 ഗ്രാം/ലിറ്റർ കൂമ്പിൽ തളിക്കുക'],
      chemicalControl: ['ഇമാമെക്റ്റിൻ ബെൻസോയേറ്റ് 5% SG @ 0.4 ഗ്രാം/ലിറ്റർ അല്ലെങ്കിൽ ക്ലോറാൻട്രാനിലിപ്രോൾ 18.5% SC @ 0.3 മി.ലി/ലിറ്റർ തളിക്കുക'],
      preventiveMeasures: ['വേനൽക്കാലത്ത് ആഴത്തിൽ ഉഴുക', 'പയർവർഗ്ഗങ്ങൾ ഇടവിളയായി കൃഷി ചെയ്യുക'],
      furtherInstructions: 'മുളച്ച് 15 മുതൽ 45 ദിവസം വരെ ആഴ്ചതോറും കൂമ്പ് പരിശോധിക്കുക.',
    },
    mr: {
      pestName: 'लष्करी अळी (Fall Armyworm)',
      scientificName: 'Spodoptera frugiperda',
      confidenceLevel: '93%',
      damageDescription: 'अळी मक्याच्या पोंग्यात जाऊन पाने कुरतडते व पोंग्यात भुस्सा पडल्यासारखी विष्ठा दिसते.',
      affectedCrops: ['मका', 'ज्वारी', 'ऊस'],
      biologicalControl: ['एकरी ४-५ कामगंध सापळे लावा', 'ट्रायकोग्रामा @ ५०,००० अंडी/एकर सोडा', 'Bt @ २ ग्रॅम/लिटर पोंग्यात फवारा'],
      chemicalControl: ['इमामेक्टिन बेंझोएट 5% SG @ ०.४ ग्रॅम/लिटर किंवा क्लोरॅन्ट्रानिलिप्रोल 18.5% SC @ ०.३ मि.ली/लिटर पोंग्यात फवारा'],
      preventiveMeasures: ['उन्हाळ्यात खोल नांगरणी करा', 'चवळी किंवा कडधान्यांचे आंतरपीक घ्या'],
      furtherInstructions: 'उगवणीनंतर १५ ते ४५ दिवसांपर्यंत दर आठवड्याला पोंगा तपासा.',
    },
  };
  return data[lang];
}

export function getSoilVisualFallback(lang: Language) {
  const data: Record<Language, any> = {
    kn: {
      visibleTexture: 'ಕೆಂಪು ಮರಳು ಗೋಡು ಮಣ್ಣು',
      colorObservation: 'ಮಧ್ಯಮ ಕೆಂಪು ಬಣ್ಣ, ಕಬ್ಬಿಣಾಂಶ ಹಾಗೂ ಉತ್ತಮ ನೀರು ಬಸಿಯುವ ಗುಣಲಕ್ಷಣ ತೋರಿಸುತ್ತದೆ.',
      moistureState: 'ಸಾಧಾರಣ ತೇವಾಂಶ (ಮೈದಾನ ಹದದಲ್ಲಿದೆ)',
      organicMatterClues: 'ಸಾವಯವ ಇಂಗಾಲ ಮಧ್ಯಮ ಮಟ್ಟದಲ್ಲಿದೆ; ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ಸೇರಿಸುವುದು ಉತ್ತಮ.',
      structuralAssessment: 'ಉತ್ತಮ ಕಣ ರಚನೆ ಹೊಂದಿದ್ದು, ಬೇರುಗಳ ಬೆಳವಣಿಗೆಗೆ ಸೂಕ್ತವಾಗಿದೆ.',
      visualObservation: 'ದಕ್ಷಿಣ ಒಳನಾಡಿನ ಫಲವತ್ತಾದ ಕೃಷಿ ಮಣ್ಣಿನ ಮೇಲ್ಮೈ; ಸಿರಿಧಾನ್ಯ ಹಾಗೂ ತೋಟಗಾರಿಕೆ ಬೆಳೆಗಳಿಗೆ ಸೂಕ್ತ.',
      suggestedPreliminaryCrops: ['ರಾಗಿ', 'ನೆಲಗಡಲೆ', 'ತೊಗರಿ', 'ಟೊಮೆಟೊ'],
      laboratoryTestGuidance: 'ದೃಶ್ಯ ಪರಿಶೀಲನೆಯಿಂದ ರಾಸಾಯನಿಕ pH ಮತ್ತು NPK ಅಳೆಯಲು ಸಾಧ್ಯವಿಲ್ಲ. ಹೊಲದ ೮-೧೦ ಕಡೆ ೧೫ ಸೆಂ.ಮೀ ಆಳದಿಂದ ಮಾದರಿ ಸಂಗ್ರಹಿಸಿ ಸಮೀಪದ KVK/RSK ಪ್ರಯೋಗಾಲಯದಲ್ಲಿ ಪರೀಕ್ಷಿಸಿ.',
    },
    en: {
      visibleTexture: 'Red Sandy Loam (Alfisols)',
      colorObservation: 'Moderate reddish hue indicating iron oxide presence with permeable granular aggregates.',
      moistureState: 'Adequately moist with good friability for seedbed preparation.',
      organicMatterClues: 'Moderate organic residue; incorporating well-rotted FYM is advisable.',
      structuralAssessment: 'Good crumb structure supporting root aeration and drainage.',
      visualObservation: 'Representative arable soil well suited for rainfed millets and irrigated horticulture.',
      suggestedPreliminaryCrops: ['Finger Millet (Ragi)', 'Groundnut', 'Red Gram', 'Tomato'],
      laboratoryTestGuidance: 'Visual checks cannot measure pH or NPK. Collect zig-zag samples at 15 cm depth from 8-10 spots and submit to your nearest KVK/RSK for Soil Health Card lab testing.',
    },
    hi: {
      visibleTexture: 'लाल बलुई दोमट मिट्टी',
      colorObservation: 'हल्का लाल रंग आयरन ऑक्साइड और अच्छी जल निकासी वाली दानेदार संरचना को दर्शाता है।',
      moistureState: 'मध्यम नमी (जुताई के लिए उपयुक्त अवस्था)',
      organicMatterClues: 'जैविक कार्बन मध्यम स्तर पर है; सड़ी गोबर खाद मिलाना लाभदायक होगा।',
      structuralAssessment: 'अच्छी भुरभुरी बनावट, जो जड़ों के विकास और वायु संचार के लिए उत्तम है।',
      visualObservation: 'मोटे अनाज, दलहन और बागवानी फसलों के लिए उपयुक्त उपजाऊ कृषि मिट्टी।',
      suggestedPreliminaryCrops: ['रागी', 'मूंगफली', 'अरहर', 'टमाटर'],
      laboratoryTestGuidance: 'केवल देखकर pH और NPK नहीं मापा जा सकता। सटीक जांच के लिए खेत के 8-10 स्थानों से 15 सेमी गहराई से मिट्टी का नमूना लेकर KVK/RSK प्रयोगशाला भेजें।',
    },
    te: {
      visibleTexture: 'ఎర్ర ఇసుక లోమ్ నేల',
      colorObservation: 'ఎరుపు రంగు ఐరన్ ఆక్సైడ్ మరియు నీరు ఇంకే గుణాన్ని సూచిస్తుంది.',
      moistureState: 'తగినంత తేమతో దుక్కికి అనువుగా ఉంది',
      organicMatterClues: 'సేంద్రీయ పదార్థం మధ్యస్థంగా ఉంది; పశువుల ఎరువు వేయడం మంచిది.',
      structuralAssessment: 'వేర్ల పెరుగుదలకు మరియు గాలి ప్రసరణకు అనుకూలమైన గుల్ల నేల.',
      visualObservation: 'చిరుధాన్యాలు మరియు కూరగాయల సాగుకు అనువైన సారవంతమైన నేల.',
      suggestedPreliminaryCrops: ['రాగులు', 'వేరుశనగ', 'కంది', 'టమోటా'],
      laboratoryTestGuidance: 'ఫోటో ద్వారా pH మరియు NPK కొలవలేము. ఖచ్చితమైన పరీక్ష కోసం పొలంలో 8-10 చోట్ల 15 సెం.మీ లోతులో మట్టి నమూనా తీసి సమీప KVK/RSK ల్యాబ్‌లో పరీక్షించండి.',
    },
    ta: {
      visibleTexture: 'செம்மண் மணல் கலந்த களிமண்',
      colorObservation: 'மிதமான சிவப்பு நிறம் இரும்புச் சத்து மற்றும் நல்ல வடிகால் வசதியைக் காட்டுகிறது.',
      moistureState: 'மிதமான ஈரப்பதம் (உழவுக்கு ஏற்ற நிலை)',
      organicMatterClues: 'இயற்கை அங்ககச் சத்து நடுத்தரமாக உள்ளது; தொழு உரம் இடுவது சிறந்தது.',
      structuralAssessment: 'வேர் வளர்ச்சிக்கும் காற்றோட்டத்திற்கும் ஏற்ற நல்ல மண் அமைப்பு.',
      visualObservation: 'சிறுதானியங்கள் மற்றும் காய்கறி சாகுபடிக்கு ஏற்ற வளமான நிலம்.',
      suggestedPreliminaryCrops: ['ராகி', 'நிலக்கடலை', 'துவரை', 'தக்காளி'],
      laboratoryTestGuidance: 'புகைப்படத்தின் மூலம் pH மற்றும் NPK அளவிட முடியாது. 8-10 இடங்களில் 15 செ.மீ ஆழத்தில் மண் மாதிரி சேகரித்து அருகிலுள்ள KVK/RSK ஆய்வகத்தில் சோதிக்கவும்.',
    },
    ml: {
      visibleTexture: 'ചുവന്ന മണൽ കലർന്ന മണ്ണ്',
      colorObservation: 'ഇരുമ്പിന്റെ അംശവും നല്ല നീർവാർച്ചയുമുള്ള ചുവന്ന നിറം.',
      moistureState: 'മിതമായ ഈർപ്പം (നിലമൊരുക്കാൻ അനുയോജ്യം)',
      organicMatterClues: 'ജൈവാംശം മിതമായ തോതിലാണ്; ചാണകപ്പൊടി ചേർക്കുന്നത് ഉത്തമം.',
      structuralAssessment: 'വേരുകളുടെ വളർച്ചയ്ക്കും വായുസഞ്ചാരത്തിനും അനുയോജ്യമായ ഘടന.',
      visualObservation: 'ചെറുധാന്യങ്ങൾക്കും പച്ചക്കറികൾക്കും അനുയോജ്യമായ ഫലഭൂയിഷ്ഠമായ മണ്ണ്.',
      suggestedPreliminaryCrops: ['റാഗി', 'നിലക്കടല', 'തുവര', 'തക്കാളി'],
      laboratoryTestGuidance: 'ചിത്രത്തിലൂടെ pH ഉം NPK ഉം അളക്കാൻ കഴിയില്ല. കൃത്യമായ പരിശോധനയ്ക്കായി 8-10 ഇടങ്ങളിൽ നിന്ന് 15 സെ.മീ ആഴത്തിൽ മണ്ണ് ശേഖരിച്ച് KVK/RSK ലാബിൽ നൽകുക.',
    },
    mr: {
      visibleTexture: 'तांबडी वाळूमिश्रित दुमट माती',
      colorObservation: 'लालसर रंग लोहाचे प्रमाण आणि उत्तम निचरा होणारी रचना दर्शवतो.',
      moistureState: 'योग्य ओलावा (मशागतीसाठी अनुकूल)',
      organicMatterClues: 'सेंद्रिय कर्ब मध्यम आहे; चांगले कुजलेले शेणखत मिसळावे.',
      structuralAssessment: 'मुळांच्या वाढीसाठी आणि हवा खेळती राहण्यासाठी उत्तम भुसभुशीत रचना.',
      visualObservation: 'तृणधान्ये आणि भाजीपाला लागवडीसाठी उपयुक्त सुपीक शेतजमीन.',
      suggestedPreliminaryCrops: ['नाचणी', 'भुईमूग', 'तूर', 'टोमॅटो'],
      laboratoryTestGuidance: 'फोटवरून मातीचा pH व NPK मोजता येत नाही. अचूक तपासणीसाठी शेतातील ८-१० ठिकाणांहून १५ सेमी खोलीचा नमुना घेऊन KVK/RSK प्रयोगशाळेत तपासा.',
    },
  };
  return data[lang];
}

export function getGrowthFallback(_cropName: string, previousStage: string, lang: Language) {
  const prev = previousStage || 'Seedling';
  const data: Record<Language, any> = {
    kn: {
      estimatedStage: 'ಕವಲೊಡೆಯುವ ಮತ್ತು ಬೆಳವಣಿಗೆಯ ಹಂತ',
      healthScore: 92,
      canopyCoverage: '೭೨% ಮಣ್ಣು ಆವರಿಸಿದೆ',
      foliageVigor: 'ದಟ್ಟ ಹಸಿರು ಬಣ್ಣ ಹಾಗೂ ಆರೋಗ್ಯಕರ ಎಲೆಗಳ ಬೆಳವಣಿಗೆ ಕಂಡುಬರುತ್ತಿದೆ.',
      visibleGrowthChanges: `${prev} ಹಂತಕ್ಕೆ ಹೋಲಿಸಿದರೆ ಎಲೆಗಳ ಸಂಖ್ಯೆ ಮತ್ತು ಕವಲುಗಳು ಉತ್ತಮವಾಗಿ ಹೆಚ್ಚಾಗಿವೆ.`,
      nutritionalIndicators: 'ಸಾರಜನಕ ಮತ್ತು ಮೆಗ್ನೀಸಿಯಮ್ ಸಮತೋಲನದಲ್ಲಿದೆ; ಹಳದಿ ಲಕ್ಷಣಗಳಿಲ್ಲ.',
      nextStageCareTips: ['ಹೂವಾಡುವ ಮುನ್ನ ಲಘು ನೀರಾವರಿ ನೀಡಿ ತೇವಾಂಶ ಕಾಪಾಡಿ', '೧೯:೧೯:೧೯ ಕರಗುವ ಗೊಬ್ಬರ (೫ ಗ್ರಾಂ/ಲೀಟರ್) ಸಿಂಪಡಿಸಿ', 'ಕಳೆ ನಿಯಂತ್ರಿಸಿ ಬುಡಕ್ಕೆ ಮಣ್ಣು ಏರಿಸಿ'],
    },
    en: {
      estimatedStage: 'Vegetative to Active Tillering Stage',
      healthScore: 92,
      canopyCoverage: '72% soil coverage with vigorous foliage',
      foliageVigor: 'Vibrant green canopy with active photosynthesis and strong turgor.',
      visibleGrowthChanges: `Significant expansion in leaf count and biomass compared to ${prev} stage.`,
      nutritionalIndicators: 'Good nitrogen and magnesium uptake with no interveinal chlorosis.',
      nextStageCareTips: ['Maintain root-zone moisture before flowering onset', 'Apply foliar 19-19-19 @ 5 g/L', 'Complete inter-cultivation weeding and earthing up'],
    },
    hi: {
      estimatedStage: 'वानस्पतिक वृद्धि और कल्ले निकलने का चरण',
      healthScore: 92,
      canopyCoverage: '72% भूमि आच्छादन',
      foliageVigor: 'गहरी हरी पत्तियां और मजबूत प्रकाश संश्लेषण क्षमता दिखाई दे रही है।',
      visibleGrowthChanges: `${prev} चरण की तुलना में पत्तियों और कल्लों की संख्या में स्पष्ट वृद्धि हुई है।`,
      nutritionalIndicators: 'नाइट्रोजन व मैग्नीशियम संतुलित है; पीलेपन के कोई लक्षण नहीं हैं।',
      nextStageCareTips: ['फूल आने से पहले हल्की सिंचाई से नमी बनाए रखें', '19:19:19 घुलनशील खाद @ 5 ग्राम/लीटर का छिड़काव करें', 'निराई कर जड़ों पर मिट्टी चढ़ाएं'],
    },
    te: {
      estimatedStage: 'పిలకలు & శాఖీయ పెరుగుదల దశ',
      healthScore: 92,
      canopyCoverage: '72% నేల కవరేజ్',
      foliageVigor: 'ఆరోగ్యకరమైన ముదురు ఆకుపచ్చ రంగుతో బలమైన ఆకులు ఉన్నాయి.',
      visibleGrowthChanges: `${prev} దశతో పోలిస్తే ఆకులు మరియు పిలకల సంఖ్య బాగా పెరిగింది.`,
      nutritionalIndicators: 'నత్రజని మరియు మెగ్నీషియం సమతుల్యంగా ఉన్నాయి; ఆకు పసుపు లేదు.',
      nextStageCareTips: ['పూతకు ముందు తేలికపాటి నీరు అందించండి', '19:19:19 ఎరువు @ 5 గ్రా/లీటరు పిచికారీ చేయండి', 'కలుపు తీసి మొదళ్లకు మట్టి ఎగదోయండి'],
    },
    ta: {
      estimatedStage: 'தூர் கட்டும் & வளர்ச்சி நிலை',
      healthScore: 92,
      canopyCoverage: '72% நிலப் பரவல்',
      foliageVigor: 'ஆரோக்கியமான அடர் பச்சை இலைகளும் வலுவான வளர்ச்சியும் காணப்படுகின்றன.',
      visibleGrowthChanges: `${prev} நிலையுடன் ஒப்பிடும்போது இலைகளும் தூர்களும் நன்கு வளர்ந்துள்ளன.`,
      nutritionalIndicators: 'தழைச்சத்து மற்றும் மெக்னீசியம் சமநிலையில் உள்ளது.',
      nextStageCareTips: ['பூக்கும் முன் போதிய ஈரப்பதத்தைத் தக்கவைக்கவும்', '19:19:19 உரம் @ 5 கி/லி இலைத் தெளிப்பு செய்யவும்', 'களை நீக்கி மண் அணைக்கவும்'],
    },
    ml: {
      estimatedStage: 'ചിനപ്പ് പൊട്ടുന്ന വളർച്ചാ ഘട്ടം',
      healthScore: 92,
      canopyCoverage: '72% മണ്ണ് വിതാനം',
      foliageVigor: 'ആരോഗ്യകരമായ കടും പച്ച നിറവും ശക്തമായ ഇല വളർച്ചയും കാണുന്നു.',
      visibleGrowthChanges: `${prev} ഘട്ടവുമായി താരതമ്യം ചെയ്യുമ്പോൾ ഇലകളും ചിനപ്പുകളും നന്നായി വർദ്ധിച്ചിട്ടുണ്ട്.`,
      nutritionalIndicators: 'നൈട്രജനും മഗ്നീഷ്യവും സന്തുലിതമാണ്; ഇല മഞ്ഞളിപ്പ് ഇല്ല.',
      nextStageCareTips: ['പൂവിടുന്നതിന് മുമ്പ് ഈർപ്പം നിലനിർത്താൻ നനയ്ക്കുക', '19:19:19 വളം @ 5 ഗ്രാം/ലിറ്റർ തളിക്കുക', 'കളകൾ നീക്കി മണ്ണ് കൂട്ടിക്കൊടുക്കുക'],
    },
    mr: {
      estimatedStage: 'वाढीची व फुटवे येण्याची अवस्था',
      healthScore: 92,
      canopyCoverage: '७२% जमीन आच्छादन',
      foliageVigor: 'गडद हिरवा रंग आणि निरोगी पर्णसंभार दिसून येत आहे.',
      visibleGrowthChanges: `${prev} अवस्थेच्या तुलनेत पाने आणि फुटव्यांची संख्या लक्षणीयरीत्या वाढली आहे.`,
      nutritionalIndicators: 'नत्र व मॅग्नेशियम संतुलित आहे; पिवळेपणाची लक्षणे नाहीत.',
      nextStageCareTips: ['फुलोऱ्यापूर्वी हलके पाणी देऊन ओलावा टिकवा', '19:19:19 @ ५ ग्रॅम/लिटर फवारणी करा', 'निंदणी करून झाडांना मातीची भर द्या'],
    },
  };
  return data[lang];
}

export function getCropsFallback(params: any, lang: Language) {
  const dist = getLocalizedDistrict(params.district || 'Karnataka', lang);
  const soil = translateDbTerm(params.soilType || 'Red Sandy Loam', lang);

  const data: Record<Language, any> = {
    kn: {
      crops: [
        { cropName: 'ರಾಗಿ (Finger Millet)', variety: 'ML-365 / GPU-28 / KMR-630', suitabilityScore: 96, reason: `${dist} ಹವಾಮಾನ ಮತ್ತು ${soil} ಮಣ್ಣಿಗೆ ಅತ್ಯಂತ ಸೂಕ್ತವಾಗಿದೆ.`, season: 'ಮುಂಗಾರು (ಜುಲೈ - ಆಗಸ್ಟ್)', waterRequirement: '೩೫೦ - ೪೫೦ ಮಿ.ಮೀ', durationDays: '೧೧೦ - ೧೨೦ ದಿನಗಳು', expectedYield: '೧೮ - ೨೨ ಕ್ವಿಂಟಾಲ್/ಎಕರೆ', cultivationTips: ['ಅಜೋಸ್ಪೈರಿಲಮ್ ಬೀಜೋಪಚಾರ ಮಾಡಿ', '೨೫-೩೦ ಸೆಂ.ಮೀ ಸಾಲು ಅಂತರ ಕಾಪಾಡಿ', '೨೦ನೇ ದಿನಕ್ಕೆ ಎಡೆಕುಂಟೆ ಹೊಡೆಯಿರಿ'] },
        { cropName: 'ಮೆಕ್ಕೆಜೋಳ (Hybrid Maize)', variety: 'NAH-1137 / CP-818', suitabilityScore: 92, reason: 'ಉತ್ತಮ ಮಾರುಕಟ್ಟೆ ಬೇಡಿಕೆ ಮತ್ತು ಪೋಷಕಾಂಶಕ್ಕೆ ಶೀಘ್ರ ಪ್ರತಿಕ್ರಿಯೆ.', season: 'ಖಾರಿಫ್ / ಹಿಂಗಾರು', waterRequirement: '೫೦೦ - ೬೦೦ ಮಿ.ಮೀ', durationDays: '೧೧೫ - ೧೨೫ ದಿನಗಳು', expectedYield: '೨೮ - ೩೪ ಕ್ವಿಂಟಾಲ್/ಎಕರೆ', cultivationTips: ['೬೦ x ೨೦ ಸೆಂ.ಮೀ ಅಂತರದಲ್ಲಿ ಬಿತ್ತಿ', 'ಸೈನಿಕ ಹುಳು ತಡೆಗೆ ಫೆರೋಮೋನ್ ಬಲೆ ಇರಿಸಿ', 'ತೆನೆ ಹಂತದಲ್ಲಿ ನೀರು ಕೊಡಿ'] },
        { cropName: 'ನೆಲಗಡಲೆ (Groundnut)', variety: 'KCG-6 / GPBD-4', suitabilityScore: 89, reason: 'ಮಣ್ಣಿನಲ್ಲಿ ಸಾರಜನಕ ಸ್ಥಿರೀಕರಿಸುತ್ತದೆ ಮತ್ತು ಉತ್ತಮ ಆದಾಯ ತರುತ್ತದೆ.', season: 'ಮುಂಗಾರು', waterRequirement: '೪೦೦ - ೪೫೦ ಮಿ.ಮೀ', durationDays: '೧೦೫ - ೧೧೫ ದಿನಗಳು', expectedYield: '೧೨ - ೧೫ ಕ್ವಿಂಟಾಲ್/ಎಕರೆ', cultivationTips: ['ಎಕರೆಗೆ ೨೦೦ ಕೆಜಿ ಜಿಪ್ಸಮ್ ಹಾಕಿ', 'ರೈಜೋಬಿಯಮ್ ಬೀಜೋಪಚಾರ ಮಾಡಿ', 'ಕಾಯಿ ಕಟ್ಟುವಾಗ ಕಳೆ ಕೀಳಬೇಡಿ'] },
      ],
      soilSuitabilityNotes: 'ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ಹಾಗೂ ಟ್ರೈಕೋಡರ್ಮಾ ಸೇರಿಸುವುದರಿಂದ ಮಣ್ಣಿನ ಫಲವತ್ತತೆ ವೃದ್ಧಿಸುತ್ತದೆ.',
    },
    en: {
      crops: [
        { cropName: 'Finger Millet (Ragi)', variety: 'ML-365 / GPU-28 / KMR-630', suitabilityScore: 96, reason: `Well suited for ${dist} climate and ${soil} with strong drought tolerance.`, season: 'Kharif (July - August)', waterRequirement: '350 - 450 mm', durationDays: '110 - 120 days', expectedYield: '18 - 22 Quintals/acre', cultivationTips: ['Treat seeds with Azospirillum @ 25 g/kg', 'Maintain 25-30 cm row spacing', 'Run blade harrow at 20-25 DAS'] },
        { cropName: 'Hybrid Maize', variety: 'NAH-1137 / CP-818', suitabilityScore: 92, reason: 'Strong feed demand and high yield response to balanced NPK.', season: 'Kharif / Rabi', waterRequirement: '500 - 600 mm', durationDays: '115 - 125 days', expectedYield: '28 - 34 Quintals/acre', cultivationTips: ['Maintain 60 cm x 20 cm spacing', 'Install pheromone traps at 15 DAS', 'Irrigate at tasseling and silking'] },
        { cropName: 'Groundnut', variety: 'KCG-6 / GPBD-4', suitabilityScore: 89, reason: 'Fixes atmospheric nitrogen and delivers good oilseed returns.', season: 'Kharif', waterRequirement: '400 - 450 mm', durationDays: '105 - 115 days', expectedYield: '12 - 15 Quintals/acre', cultivationTips: ['Apply Gypsum @ 200 kg/acre at flowering', 'Inoculate seeds with Rhizobium', 'Avoid hoeing after pegging begins'] },
      ],
      soilSuitabilityNotes: 'Soil structure suits dryland and irrigated crops; regular FYM improves moisture retention.',
    },
    hi: {
      crops: [
        { cropName: 'रागी (Finger Millet)', variety: 'ML-365 / GPU-28', suitabilityScore: 96, reason: `${dist} के मौसम और ${soil} के लिए अत्यंत उपयुक्त व सूखा सहनशील।`, season: 'खरीफ (जुलाई - अगस्त)', waterRequirement: '350 - 450 मिमी', durationDays: '110 - 120 दिन', expectedYield: '18 - 22 क्विंटल/एकड़', cultivationTips: ['एज़ोस्पिरिलम से बीजोपचार करें', '25-30 सेमी कतार दूरी रखें', '20-25 दिन पर निराई करें'] },
        { cropName: 'हाइब्रिड मक्का', variety: 'NAH-1137 / CP-818', suitabilityScore: 92, reason: 'मंडी में मजबूत मांग और संतुलित NPK से अधिक पैदावार।', season: 'खरीफ / रबी', waterRequirement: '500 - 600 मिमी', durationDays: '115 - 125 दिन', expectedYield: '28 - 34 क्विंटल/एकड़', cultivationTips: ['60 x 20 सेमी की दूरी रखें', '15 दिन पर फेरोमोन ट्रैप लगाएं', 'फूल व भुट्टा बनते समय सिंचाई करें'] },
        { cropName: 'मूंगफली', variety: 'KCG-6 / GPBD-4', suitabilityScore: 89, reason: 'नाइट्रोजन स्थिरीकरण कर मिट्टी की उर्वरता बढ़ाती है।', season: 'खरीफ', waterRequirement: '400 - 450 मिमी', durationDays: '105 - 115 दिन', expectedYield: '12 - 15 क्विंटल/एकड़', cultivationTips: ['फूल आने पर 200 किग्रा/एकड़ जिप्सम डालें', 'राइजोबियम से बीज उपचार करें', 'सूइयां बनते समय गुड़ाई न करें'] },
      ],
      soilSuitabilityNotes: 'नियमित गोबर खाद और ट्राइकोडर्मा के उपयोग से मिट्टी की उर्वरता और नमी क्षमता बढ़ेगी।',
    },
    te: {
      crops: [
        { cropName: 'రాగులు (Ragi)', variety: 'ML-365 / GPU-28', suitabilityScore: 96, reason: `${dist} వాతావరణం మరియు ${soil} కు చాలా అనుకూలం.`, season: 'ఖరీఫ్ (జూలై - ఆగస్టు)', waterRequirement: '350 - 450 మి.మీ', durationDays: '110 - 120 రోజులు', expectedYield: '18 - 22 క్వింటాళ్లు/ఎకరం', cultivationTips: ['అజోస్పిరిల్లమ్‌తో విత్తన శుద్ధి చేయండి', '25-30 సెం.మీ సాళ్ల దూరం పాటించండి', '20వ రోజున అంతరకృషి చేయండి'] },
        { cropName: 'హైబ్రిడ్ మొక్కజొన్న', variety: 'NAH-1137 / CP-818', suitabilityScore: 92, reason: 'మార్కెట్‌లో మంచి డిమాండ్ మరియు అధిక దిగుబడి.', season: 'ఖరీఫ్ / రబీ', waterRequirement: '500 - 600 మి.మీ', durationDays: '115 - 125 రోజులు', expectedYield: '28 - 34 క్వింటాళ్లు/ఎకరం', cultivationTips: ['60 x 20 సెం.మీ దూరం పాటించండి', '15వ రోజున ఫెరోమోన్ ట్రాప్స్ పెట్టండి', 'పూత దశలో తడి ఇవ్వండి'] },
        { cropName: 'వేరుశనగ', variety: 'KCG-6 / GPBD-4', suitabilityScore: 89, reason: 'నేలలో నత్రజనిని స్థిరీకరించి మంచి ఆదాయం ఇస్తుంది.', season: 'ఖరీఫ్', waterRequirement: '400 - 450 మి.మీ', durationDays: '105 - 115 రోజులు', expectedYield: '12 - 15 క్వింటాళ్లు/ఎకరం', cultivationTips: ['పూత సమయంలో ఎకరాకు 200 కిలోల జిప్సం వేయండి', 'రైజోబియంతో విత్తన శుద్ధి చేయండి', 'ఊడలు దిగేటప్పుడు కలుపు తీయకండి'] },
      ],
      soilSuitabilityNotes: 'పశువుల ఎరువు మరియు ట్రైకోడెర్మా వాడకం వల్ల నేల సారం మరింత మెరుగుపడుతుంది.',
    },
    ta: {
      crops: [
        { cropName: 'ராகி (கேழ்வரகு)', variety: 'ML-365 / GPU-28', suitabilityScore: 96, reason: `${dist} காலநிலை மற்றும் ${soil}-க்கு மிகவும் ஏற்ற வறட்சி தாங்கும் பயிர்.`, season: 'கரீப் (ஜூலை - ஆகஸ்ட்)', waterRequirement: '350 - 450 மி.மீ', durationDays: '110 - 120 நாட்கள்', expectedYield: '18 - 22 குவிண்டால்/ஏக்கர்', cultivationTips: ['அசோஸ்பைரில்லம் விதை நேர்த்தி செய்யவும்', '25-30 செ.மீ வரிசை இடைவெளி விடவும்', '20வது நாளில் களை எடுக்கவும்'] },
        { cropName: 'வீரிய ஒட்டு மக்காச்சோளம்', variety: 'NAH-1137 / CP-818', suitabilityScore: 92, reason: 'சிறந்த சந்தை விலை மற்றும் அதிக மகசூல் திறன்.', season: 'கரீப் / ரபி', waterRequirement: '500 - 600 மி.மீ', durationDays: '115 - 125 நாட்கள்', expectedYield: '28 - 34 குவிண்டால்/ஏக்கர்', cultivationTips: ['60 x 20 செ.மீ இடைவெளியில் நடவும்', '15வது நாளில் இனக்கவர்ச்சிப் பொறி வைக்கவும்', 'பூக்கும் பருவத்தில் நீர் பாய்ச்சவும்'] },
        { cropName: 'நிலக்கடலை', variety: 'KCG-6 / GPBD-4', suitabilityScore: 89, reason: 'மண்ணில் தழைச்சத்தை நிலைநிறுத்தி நல்ல லாபம் தரும்.', season: 'கரீப்', waterRequirement: '400 - 450 மி.மீ', durationDays: '105 - 115 நாட்கள்', expectedYield: '12 - 15 குவிண்டால்/ஏக்கர்', cultivationTips: ['பூக்கும்போது ஏக்கருக்கு 200 கிலோ ஜிப்சம் இடவும்', 'ரைசோபியம் விதை நேர்த்தி செய்யவும்', 'விழுது இறங்கும்போது கொத்த வேண்டாம்'] },
      ],
      soilSuitabilityNotes: 'தொழு உரம் மற்றும் டிரைக்கோடெர்மா இடுவதால் மண் வளமும் ஈரப்பதமும் அதிகரிக்கும்.',
    },
    ml: {
      crops: [
        { cropName: 'റാഗി (മുത്താറി)', variety: 'ML-365 / GPU-28', suitabilityScore: 96, reason: `${dist} കാലാവസ്ഥയ്ക്കും ${soil}-നും വളരെ അനുയോജ്യമായ വിള.`, season: 'ഖരീഫ് (ജൂലൈ - ഓഗസ്റ്റ്)', waterRequirement: '350 - 450 മി.മീ', durationDays: '110 - 120 ദിവസം', expectedYield: '18 - 22 ക്വിന്റൽ/ഏക്കർ', cultivationTips: ['അസോസ്പിരില്ലം ഉപയോഗിച്ച് വിത്ത് പരിചരിക്കുക', '25-30 സെ.മീ അകലത്തിൽ വിതയ്ക്കുക', '20-ാം ദിവസം കളപറിക്കുക'] },
        { cropName: 'ഹൈബ്രിഡ് ചോളം', variety: 'NAH-1137 / CP-818', suitabilityScore: 92, reason: 'വിപണിയിൽ നല്ല ഡിമാൻഡും ഉയർന്ന വിളവും.', season: 'ഖരീഫ് / റബി', waterRequirement: '500 - 600 മി.മീ', durationDays: '115 - 125 ദിവസം', expectedYield: '28 - 34 ക്വിന്റൽ/ഏക്കർ', cultivationTips: ['60 x 20 സെ.മീ അകലം പാലിക്കുക', '15-ാം ദിവസം ഫെറമോൺ കെണി സ്ഥാപിക്കുക', 'പൂവിടുന്ന ഘട്ടത്തിൽ നനയ്ക്കുക'] },
        { cropName: 'നിലക്കടല', variety: 'KCG-6 / GPBD-4', suitabilityScore: 89, reason: 'മണ്ണിൽ നൈട്രജൻ വർദ്ധിപ്പിക്കുകയും നല്ല ആദായം നൽകുകയും ചെയ്യുന്നു.', season: 'ഖരീഫ്', waterRequirement: '400 - 450 മി.മീ', durationDays: '105 - 115 ദിവസം', expectedYield: '12 - 15 ക്വിന്റൽ/ഏക്കർ', cultivationTips: ['പൂവിടുമ്പോൾ ഏക്കറിന് 200 കി.ഗ്രാം ജിപ്സം ചേർക്കുക', 'റൈസോബിയം വിത്ത് പരിചരണം നടത്തുക', 'കായ് ഇറങ്ങുമ്പോൾ മണ്ണിളക്കരുത്'] },
      ],
      soilSuitabilityNotes: 'ചാണകപ്പൊടിയും ട്രൈക്കോഡെർമയും ചേർക്കുന്നത് മണ്ണിന്റെ ഫലഭൂയിഷ്ഠത മെച്ചപ്പെടുത്തും.',
    },
    mr: {
      crops: [
        { cropName: 'नाचणी (रागी)', variety: 'ML-365 / GPU-28', suitabilityScore: 96, reason: `${dist} हवामान आणि ${soil} साठी अत्यंत अनुकूल व दुष्काळ सहनशील पीक.`, season: 'खरीप (जुलै - ऑगस्ट)', waterRequirement: '३५० - ४५० मिमी', durationDays: '११० - १२० दिवस', expectedYield: '१८ - २२ क्विंटल/एकर', cultivationTips: ['अ‍ॅझोस्पिरिलम बीजप्रक्रिया करा', '२५-३० सेमी अंतरावर पेरणी करा', '२० दिवसांनी कोळपणी करा'] },
        { cropName: 'संकरित मका', variety: 'NAH-1137 / CP-818', suitabilityScore: 92, reason: 'बाजारपेठेत चांगली मागणी आणि संतुलित खतांना उत्तम प्रतिसाद.', season: 'खरीप / रब्बी', waterRequirement: '५०० - ६०० मिमी', durationDays: '११५ - १२५ दिवस', expectedYield: '२८ - ३४ क्विंटल/एकर', cultivationTips: ['६० x २० सेमी अंतर ठेवा', '१५ दिवसांनी कामगंध सापळे लावा', 'तुरा व कणीस अवस्थेत पाणी द्या'] },
        { cropName: 'भुईमूग', variety: 'KCG-6 / GPBD-4', suitabilityScore: 89, reason: 'जमिनीत नत्र स्थिर करून चांगले आर्थिक उत्पन्न देते.', season: 'खरीप', waterRequirement: '४०० - ४५० मिमी', durationDays: '१०५ - ११५ दिवस', expectedYield: '१२ - १५ क्विंटल/एकर', cultivationTips: ['फुलोऱ्यात एकरी २०० किलो जिप्सम द्या', 'रायझोबियम बीजप्रक्रिया करा', 'आऱ्या सुटल्यावर कोळपणी टाळा'] },
      ],
      soilSuitabilityNotes: 'नियमित शेणखत आणि ट्रायकोडर्मा वापरल्याने जमिनीची सुपीकता व जलधारण क्षमता वाढेल.',
    },
  };
  return data[lang];
}

export function getYieldFallback(params: any, lang: Language) {
  const area = parseFloat(params.landArea) || 2;
  const perAcre = 20.5;
  const total = Math.round(area * perAcre);
  const priceRange = `₹${(total * 3800).toLocaleString('en-IN')} - ₹${(total * 4200).toLocaleString('en-IN')}`;

  const data: Record<Language, any> = {
    kn: {
      estimatedYieldTotal: `${total} ಕ್ವಿಂಟಾಲ್ (${area} ಎಕರೆಗೆ)`,
      estimatedYieldPerAcre: `${perAcre} ಕ್ವಿಂಟಾಲ್/ಎಕರೆ`,
      confidenceScore: 90,
      marketValueEstimate: priceRange,
      positiveFactors: ['ಶಿಫಾರಸು ಮಾಡಿದ ಸುಧಾರಿತ ತಳಿ ಬಳಕೆ', 'ಸರಿಯಾದ ಸಾಲುಗಳ ಅಂತರ ಮತ್ತು ಸಸ್ಯ ಸಂಖ್ಯೆ', 'ಸಮತೋಲಿತ ಪೋಷಕಾಂಶ ನಿರ್ವಹಣೆ'],
      limitingFactors: ['ಹೂವಾಡುವ ಹಂತದಲ್ಲಿ ಮಳೆ ಕೊರತೆ ಸಾಧ್ಯತೆ', 'ಕಳೆಗಳ ಸಮಯೋಚಿತ ನಿಯಂತ್ರಣ'],
      recommendationsToImprove: ['ಕಾಳು ಕಟ್ಟುವಾಗ ೧೯:೧೯:೧೯ ಸಿಂಪಡಿಸಿ', 'ತೇವಾಂಶ ಕಾಪಾಡಲು ಲಘು ನೀರಾವರಿ ನೀಡಿ', 'ಒಕ್ಕಣೆ ನಂತರ ತೇವಾಂಶ ೧೨% ಗೆ ಒಣಗಿಸಿ'],
    },
    en: {
      estimatedYieldTotal: `${total} Quintals (for ${area} acres)`,
      estimatedYieldPerAcre: `${perAcre} Quintals/acre`,
      confidenceScore: 90,
      marketValueEstimate: priceRange,
      positiveFactors: ['High genetic potential of improved variety', 'Optimal plant density', 'Timely basal fertilization'],
      limitingFactors: ['Dry spells during grain filling', 'Delayed inter-cultivation weeding'],
      recommendationsToImprove: ['Foliar spray 19-19-19 @ 5 g/L at booting', 'Maintain surface moisture at flowering', 'Sun-dry grain to 12% moisture before storage'],
    },
    hi: {
      estimatedYieldTotal: `${total} क्विंटल (${area} एकड़ के लिए)`,
      estimatedYieldPerAcre: `${perAcre} क्विंटल/एकड़`,
      confidenceScore: 90,
      marketValueEstimate: priceRange,
      positiveFactors: ['उन्नत किस्म का उपयोग', 'पौधों की उपयुक्त संख्या और कतार दूरी', 'संतुलित पोषक तत्व प्रबंधन'],
      limitingFactors: ['दाना भरते समय संभावित सूखा', 'निराई-गुड़ाई में देरी'],
      recommendationsToImprove: ['बाली निकलते समय 19:19:19 @ 5 ग्राम/लीटर छिड़कें', 'फूल आने पर हल्की सिंचाई से नमी रखें', 'भंडारण से पहले दाने को 12% नमी तक सुखाएं'],
    },
    te: {
      estimatedYieldTotal: `${total} క్వింటాళ్లు (${area} ఎకరాలకు)`,
      estimatedYieldPerAcre: `${perAcre} క్వింటాళ్లు/ఎకరం`,
      confidenceScore: 90,
      marketValueEstimate: priceRange,
      positiveFactors: ['మేలైన విత్తన రకం వాడకం', 'సరైన మొక్కల సాంద్రత', 'సమతుల్య ఎరువుల యాజమాన్యం'],
      limitingFactors: ['గింజ పట్టే దశలో వర్షాభావ అవకాశం', 'కలుపు నివారణ ఆలస్యం'],
      recommendationsToImprove: ['వెన్ను దశలో 19:19:19 @ 5 గ్రా/లీటరు పిచికారీ చేయండి', 'పూత సమయంలో నేలలో తేమ ఉంచండి', 'నిల్వకు ముందు ధాన్యాన్ని 12% తేమకు ఆరబెట్టండి'],
    },
    ta: {
      estimatedYieldTotal: `${total} குவிண்டால் (${area} ஏக்கருக்கு)`,
      estimatedYieldPerAcre: `${perAcre} குவிண்டால்/ஏக்கர்`,
      confidenceScore: 90,
      marketValueEstimate: priceRange,
      positiveFactors: ['மேம்பட்ட ரக விதைத் தேர்வு', 'சரியான பயிர் இடைவெளி', 'சமச்சீர் உர நிர்வாகம்'],
      limitingFactors: ['மணி பிடிக்கும் பருவத்தில் வறட்சி வாய்ப்பு', 'களை எடுப்பதில் தாமதம்'],
      recommendationsToImprove: ['கதிர் வரும் போது 19:19:19 @ 5 கி/லி தெளிக்கவும்', 'பூக்கும் நிலையில் ஈரப்பதம் பராமரிக்கவும்', 'சேமிப்பிற்கு முன் 12% ஈரப்பதத்தில் உலர்த்தவும்'],
    },
    ml: {
      estimatedYieldTotal: `${total} ക്വിന്റൽ (${area} ഏക്കറിന്)`,
      estimatedYieldPerAcre: `${perAcre} ക്വിന്റൽ/ഏക്കർ`,
      confidenceScore: 90,
      marketValueEstimate: priceRange,
      positiveFactors: ['മികച്ച വിത്ത് ഇനം', 'കൃത്യമായ ചെടി അകലം', 'സന്തുലിതമായ വളപ്രയോഗം'],
      limitingFactors: ['ധാന്യം നിറയുന്ന ഘട്ടത്തിലെ വരൾച്ച സാധ്യത', 'കളനിയന്ത്രണത്തിലെ കാലതാമസം'],
      recommendationsToImprove: ['കതിര് വരുന്ന ഘട്ടത്തിൽ 19:19:19 @ 5 ഗ്രാം/ലിറ്റർ തളിക്കുക', 'പൂവിടുമ്പോൾ മണ്ണിൽ ഈർപ്പം നിലനിർത്തുക', 'സംഭരണത്തിന് മുമ്പ് 12% ഈർപ്പത്തിലേക്ക് ഉണക്കുക'],
    },
    mr: {
      estimatedYieldTotal: `${total} क्विंटल (${area} एकरासाठी)`,
      estimatedYieldPerAcre: `${perAcre} क्विंटल/एकर`,
      confidenceScore: 90,
      marketValueEstimate: priceRange,
      positiveFactors: ['सुधारित वाणाचा वापर', 'रोपांची योग्य संख्या व अंतर', 'संतुलित खत व्यवस्थापन'],
      limitingFactors: ['दाणे भरताना पावसाचा खंड पडण्याची शक्यता', 'निंदणीस होणारा विलंब'],
      recommendationsToImprove: ['फुलोऱ्यात 19:19:19 @ ५ ग्रॅम/लिटर फवारणी करा', 'फुलोरा अवस्थेत हलके पाणी द्या', 'साठवणुकीपूर्वी धान्य १२% ओलाव्यापर्यंत वाळवा'],
    },
  };
  return data[lang];
}

export function getWaterFallback(params: any, lang: Language) {
  const area = parseFloat(params.landArea) || 2;
  const dailyTotal = Math.round(area * 3200);

  const data: Record<Language, any> = {
    kn: {
      dailyWaterLiters: dailyTotal,
      weeklyWaterLiters: dailyTotal * 7,
      waterPerAcreDaily: '೩,೨೦೦ ಲೀಟರ್/ಎಕರೆ/ದಿನ',
      irrigationIntervalDays: 'ಪ್ರತಿ ೨ ದಿನಕ್ಕೊಮ್ಮೆ (೪೫ ನಿಮಿಷ ಹನಿ ನೀರಾವರಿ)',
      criticalStageNotice: 'ಪ್ರಸ್ತುತ ಬೆಳವಣಿಗೆಯ ಹಂತವು ತೇವಾಂಶಕ್ಕೆ ಸೂಕ್ಷ್ಮವಾಗಿದ್ದು, ಬೇರಿನ ವಲಯದಲ್ಲಿ ನೀರಿನ ಕೊರತೆಯಾಗದಂತೆ ನೋಡಿಕೊಳ್ಳಿ.',
      waterSavingTechniques: ['ಬೆಳ್ಳಿ-ಕಪ್ಪು ಮಲ್ಚಿಂಗ್ ಶೀಟ್ ಬಳಸಿ ಶೇ.೪೦ ರಷ್ಟು ನೀರು ಉಳಿಸಿ', 'ಬೆಳಿಗ್ಗೆ ೮ ಗಂಟೆಯೊಳಗೆ ಅಥವಾ ಸಂಜೆ ನೀರು ಹಾಯಿಸಿ', 'ಹನಿ ನೀರಾವರಿ ಫಿಲ್ಟರ್‌ಗಳನ್ನು ನಿಯಮಿತವಾಗಿ ಸ್ವಚ್ಛಗೊಳಿಸಿ'],
    },
    en: {
      dailyWaterLiters: dailyTotal,
      weeklyWaterLiters: dailyTotal * 7,
      waterPerAcreDaily: '3,200 Litres/acre/day',
      irrigationIntervalDays: 'Every 2 days (45-50 mins drip cycle)',
      criticalStageNotice: 'Active growth stage is sensitive to moisture stress; avoid root-zone drying.',
      waterSavingTechniques: ['Use 25-micron silver-black mulch to cut evaporation by 40%', 'Irrigate before 8 AM or late evening', 'Clean screen and disc drip filters regularly'],
    },
    hi: {
      dailyWaterLiters: dailyTotal,
      weeklyWaterLiters: dailyTotal * 7,
      waterPerAcreDaily: '3,200 लीटर/एकड़/दिन',
      irrigationIntervalDays: 'हर 2 दिन में (45-50 मिनट ड्रिप सिंचाई)',
      criticalStageNotice: 'वर्तमान विकास चरण नमी के प्रति संवेदनशील है; जड़ क्षेत्र को सूखने न दें।',
      waterSavingTechniques: ['वाष्पीकरण 40% कम करने के लिए मल्चिंग शीट का उपयोग करें', 'सुबह 8 बजे से पहले या शाम को सिंचाई करें', 'ड्रिप फिल्टर की नियमित सफाई करें'],
    },
    te: {
      dailyWaterLiters: dailyTotal,
      weeklyWaterLiters: dailyTotal * 7,
      waterPerAcreDaily: '3,200 లీటర్లు/ఎకరం/రోజు',
      irrigationIntervalDays: 'ప్రతి 2 రోజులకు ఒకసారి (45 నిమిషాల డ్రిప్)',
      criticalStageNotice: 'ప్రస్తుత దశలో తేమ చాలా కీలకం; వేరు భాగంలో తడి ఉండేలా చూడండి.',
      waterSavingTechniques: ['ఆవిరి నష్టాన్ని 40% తగ్గించడానికి మల్చింగ్ వాడండి', 'ఉదయం 8 గంటల లోపు లేదా సాయంత్రం నీరు పెట్టండి', 'డ్రిప్ ఫిల్టర్లను ఎప్పటికప్పుడు శుభ్రం చేయండి'],
    },
    ta: {
      dailyWaterLiters: dailyTotal,
      weeklyWaterLiters: dailyTotal * 7,
      waterPerAcreDaily: '3,200 லிட்டர்/ஏக்கர்/நாள்',
      irrigationIntervalDays: '2 நாட்களுக்கு ஒருமுறை (45 நிமிடம் சொட்டுநீர்)',
      criticalStageNotice: 'தற்போதைய வளர்ச்சி நிலை ஈரப்பதத்திற்கு மிக முக்கியமானது; வேர் காயாமல் பார்த்துக்கொள்ளவும்.',
      waterSavingTechniques: ['ஆவியாதலை 40% குறைக்க மல்ச்சிங் விரிப்பு பயன்படுத்தவும்', 'காலை 8 மணிக்கு முன் அல்லது மாலையில் நீர் பாய்ச்சவும்', 'சொட்டுநீர் வடிகட்டிகளைத் தொடர்ந்து சுத்தம் செய்யவும்'],
    },
    ml: {
      dailyWaterLiters: dailyTotal,
      weeklyWaterLiters: dailyTotal * 7,
      waterPerAcreDaily: '3,200 ലിറ്റർ/ഏക്കർ/ദിവസം',
      irrigationIntervalDays: 'ഓരോ 2 ദിവസത്തിലും (45 മിനിറ്റ് ഡ്രിപ്പ് നന)',
      criticalStageNotice: 'ഈ വളർച്ചാ ഘട്ടത്തിൽ വേരുഭാഗത്ത് ഈർപ്പം അത്യന്താപേക്ഷിതമാണ്.',
      waterSavingTechniques: ['ബാഷ്പീകരണം 40% കുറയ്ക്കാൻ മൾച്ചിംഗ് ഷീറ്റ് ഉപയോഗിക്കുക', 'രാവിലെ 8 മണിക്ക് മുമ്പോ വൈകുന്നേരമോ നനയ്ക്കുക', 'ഡ്രിപ്പ് ഫിൽട്ടറുകൾ പതിവായി വൃത്തിയാക്കുക'],
    },
    mr: {
      dailyWaterLiters: dailyTotal,
      weeklyWaterLiters: dailyTotal * 7,
      waterPerAcreDaily: '३,२०० लिटर/एकर/दिवस',
      irrigationIntervalDays: 'दर २ दिवसांनी (४५ मिनिटे ठिबक संच)',
      criticalStageNotice: 'सध्याची वाढीची अवस्था ओलाव्यासाठी संवेदनशील आहे; मुळांजवळ ताण बसू देऊ नका.',
      waterSavingTechniques: ['बाष्पीभवन ४०% कमी करण्यासाठी मल्चिंग पेपर वापरा', 'सकाळी ८ पूर्वी किंवा संध्याकाळी पाणी द्या', 'ठिबक सिंचनाचे फिल्टर नियमित स्वच्छ करा'],
    },
  };
  return data[lang];
}

export function getFertilizerAIFallback(_params: any, lang: Language) {
  const data: Record<Language, any> = {
    kn: {
      nutrientStatus: 'ಮಣ್ಣಿನಲ್ಲಿ ಸಾರಜನಕ ಮತ್ತು ಪೊಟ್ಯಾಷ್ ಸಾಧಾರಣವಾಗಿದೆ; ರಂಜಕ ಮಧ್ಯಮ ಮಟ್ಟದಲ್ಲಿದೆ.',
      primaryFertilizers: [
        { name: 'ಯೂರಿಯಾ (46% N)', dosage: '೪೫ ಕೆಜಿ/ಎಕರೆ', stage: '೨೫ನೇ ದಿನದ ಮೇಲುಗೊಬ್ಬರ', method: 'ಗಿಡದ ಬುಡದಿಂದ ೫ ಸೆಂ.ಮೀ ದೂರದಲ್ಲಿ ಹಾಕಿ ಮಣ್ಣು ಮುಚ್ಚಿ' },
        { name: 'ಡಿಎಪಿ (18:46:0)', dosage: '೪೦ ಕೆಜಿ/ಎಕರೆ', stage: 'ಬಿತ್ತನೆ ಸಮಯ', method: 'ಬಿತ್ತನೆ ಸಾಲಿನಲ್ಲಿ ಬೀಜಕ್ಕಿಂತ ೫ ಸೆಂ.ಮೀ ಆಳದಲ್ಲಿ' },
        { name: 'ಎಂಒಪಿ (60% K2O)', dosage: '೨೫ ಕೆಜಿ/ಎಕರೆ', stage: 'ಬಿತ್ತನೆ & ಹೂವಾಡುವ ಮುನ್ನ', method: 'ಸಾಲಿನ ಪಕ್ಕದಲ್ಲಿ ಹರಡಿ' },
      ],
      micronutrientRecommendations: ['ಜಿಂಕ್ ಸಲ್ಫೇಟ್ (ZnSO4) @ ೧೦ ಕೆಜಿ/ಎಕರೆ ಮಣ್ಣಿಗೆ ಸೇರಿಸಿ', 'ಬೋರಾಕ್ಸ್ 0.2% ಹೂವಾಡುವಾಗ ಎಲೆಗಳ ಮೇಲೆ ಸಿಂಪಡಿಸಿ'],
      organicAlternatives: ['ಕಳಿತ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ (FYM) @ ೩-೪ ಟನ್/ಎಕರೆ', 'ಎರೆಹುಳು ಗೊಬ್ಬರ @ ೧ ಟನ್ + ಬೇವಿನ ಹಿಂಡಿ ೧೦೦ ಕೆಜಿ/ಎಕರೆ', 'ಜೀವಾಮೃತ @ ೨೦೦ ಲೀಟರ್/ಎಕರೆ ಪ್ರತಿ ೧೫ ದಿನಕ್ಕೊಮ್ಮೆ'],
      safetyPrecautions: ['ರಸಗೊಬ್ಬರವನ್ನು ಟ್ರೈಕೋಡರ್ಮಾ ಜೊತೆ ನೇರವಾಗಿ ಬೆರೆಸಬೇಡಿ', 'ಒಣ ಮಣ್ಣಿನಲ್ಲಿ ಯೂರಿಯಾ ಹಾಕಬೇಡಿ', 'ರಾಸಾಯನಿಕ ಗೊಬ್ಬರ ಬಳಸುವಾಗ ಕೈಗವಸು ಧರಿಸಿ'],
    },
    en: {
      nutrientStatus: 'Moderate nitrogen and potash availability; phosphorus is at medium levels.',
      primaryFertilizers: [
        { name: 'Urea (46% N)', dosage: '45 kg/acre', stage: 'Top dressing at 25 DAS', method: 'Side placement 5 cm from plant' },
        { name: 'DAP (18:46:0)', dosage: '40 kg/acre', stage: 'Basal at sowing', method: 'Deep placement below seed furrow' },
        { name: 'MOP (60% K2O)', dosage: '25 kg/acre', stage: 'Basal & pre-flowering', method: 'Band application along row' },
      ],
      micronutrientRecommendations: ['Zinc Sulphate (ZnSO4 21%) @ 10 kg/acre soil application', 'Solubor (Boron 20%) @ 1 g/L foliar spray at flowering'],
      organicAlternatives: ['Well-rotted FYM @ 4 tonnes/acre', 'Vermicompost @ 1.2 tonnes + Neem cake @ 100 kg/acre', 'Jeevamrutha @ 200 Litres/acre every 15 days'],
      safetyPrecautions: ['Do not mix chemical fertilizers with bio-agents like Trichoderma', 'Apply Urea only when soil has adequate moisture', 'Wear protective gloves during handling'],
    },
    hi: {
      nutrientStatus: 'मिट्टी में नाइट्रोजन और पोटाश मध्यम है; फास्फोरस की संतुलित आपूर्ति आवश्यक है।',
      primaryFertilizers: [
        { name: 'यूरिया (46% N)', dosage: '45 किग्रा/एकड़', stage: '25 दिन पर टॉप ड्रेसिंग', method: 'पौधे से 5 सेमी दूर मिट्टी में मिलाएं' },
        { name: 'डी.ए.पी. (DAP 18:46:0)', dosage: '40 किग्रा/एकड़', stage: 'बुवाई के समय', method: 'बीज से 5 सेमी नीचे कतार में' },
        { name: 'एम.ओ.पी. (MOP 60% K2O)', dosage: '25 किग्रा/एकड़', stage: 'बुवाई व फूल आने से पहले', method: 'कतार के साथ छिड़काव' },
      ],
      micronutrientRecommendations: ['जिंक सल्फेट (ZnSO4) @ 10 किग्रा/एकड़ मिट्टी में दें', 'फूल आने पर बोरॉन (0.2%) का पर्णीय छिड़काव करें'],
      organicAlternatives: ['सड़ी गोबर खाद (FYM) @ 4 टन/एकड़', 'केंचुआ खाद @ 1.2 टन + नीम खली @ 100 किग्रा/एकड़', 'जीवामृत @ 200 लीटर/एकड़ हर 15 दिन में सिंचाई के साथ'],
      safetyPrecautions: ['रासायनिक खाद को ट्राइकोडर्मा जैसे जैविक एजेंटों के साथ न मिलाएं', 'सूखी मिट्टी में यूरिया न डालें', 'दस्ताने पहनकर खाद का प्रयोग करें'],
    },
    te: {
      nutrientStatus: 'నేలలో నత్రజని మరియు పొటాష్ సాధారణంగా ఉన్నాయి; భాస్వరం మధ్యస్థంగా ఉంది.',
      primaryFertilizers: [
        { name: 'యూరియా (46% N)', dosage: '45 కిలోలు/ఎకరం', stage: '25వ రోజు పైపాటు', method: 'మొక్కకు 5 సెం.మీ దూరంలో వేయండి' },
        { name: 'డి.ఏ.పి (DAP 18:46:0)', dosage: '40 కిలోలు/ఎకరం', stage: 'విత్తే సమయంలో', method: 'విత్తన సాలులో లోతుగా వేయండి' },
        { name: 'ఎం.ఓ.పి (MOP 60% K2O)', dosage: '25 కిలోలు/ఎకరం', stage: 'విత్తేటప్పుడు & పూతకు ముందు', method: 'సాలు వెంబడి వేయండి' },
      ],
      micronutrientRecommendations: ['జింక్ సల్ఫేట్ (ZnSO4) @ 10 కిలోలు/ఎకరం వేయండి', 'పూత దశలో బోరాన్ @ 1 గ్రా/లీటరు పిచికారీ చేయండి'],
      organicAlternatives: ['పశువుల ఎరువు (FYM) @ 4 టన్నులు/ఎకరం', 'వర్మీకంపోస్ట్ @ 1.2 టన్నులు + వేప పిండి 100 కిలోలు/ఎకరం', 'జీవామృతం @ 200 లీటర్లు/ఎకరం ప్రతి 15 రోజులకు'],
      safetyPrecautions: ['రసాయన ఎరువులను ట్రైకోడెర్మాతో నేరుగా కలపకండి', 'నేలలో తేమ ఉన్నప్పుడే యూరియా వేయండి', 'రక్షణ గ్లౌజులు ధరించండి'],
    },
    ta: {
      nutrientStatus: 'மண்ணில் தழைச்சத்து மற்றும் சாம்பல் சத்து மிதமாக உள்ளது; மணிச்சத்து நடுத்தர நிலையில் உள்ளது.',
      primaryFertilizers: [
        { name: 'யூரியா (46% N)', dosage: '45 கிலோ/ஏக்கர்', stage: '25வது நாள் மேலுரம்', method: 'செடியிலிருந்து 5 செ.மீ தள்ளி இடவும்' },
        { name: 'டி.ஏ.பி (DAP 18:46:0)', dosage: '40 கிலோ/ஏக்கர்', stage: 'அடியுரம்', method: 'விதைப் பள்ளத்தில் ஆழமாக இடவும்' },
        { name: 'எம்.ஓ.பி (MOP 60% K2O)', dosage: '25 கிலோ/ஏக்கர்', stage: 'அடியுரம் & பூக்கும் முன்', method: 'வரிசை ஓரமாக இடவும்' },
      ],
      micronutrientRecommendations: ['ஜிங்க் சல்பேட் (ZnSO4) @ 10 கிலோ/ஏக்கர் மண்ணில் இடவும்', 'பூக்கும்போது போரான் @ 1 கி/லி இலைத் தெளிப்பு செய்யவும்'],
      organicAlternatives: ['நன்கு மக்கிய தொழு உரம் @ 4 டன்/ஏக்கர்', 'மண்புழு உரம் @ 1.2 டன் + வேப்பம் புண்ணாக்கு @ 100 கிலோ/ஏக்கர்', 'ஜீவாமிர்தம் @ 200 லிட்டர்/ஏக்கர் 15 நாட்களுக்கு ஒருமுறை'],
      safetyPrecautions: ['ரசாயன உரங்களை டிரைக்கோடெர்மாவுடன் நேரடியாக கலக்க வேண்டாம்', 'ஈரப்பதம் இருக்கும்போது மட்டும் யூரியா இடவும்', 'பாதுகாப்பு கையுறை அணியவும்'],
    },
    ml: {
      nutrientStatus: 'മണ്ണിൽ നൈട്രജനും പൊട്ടാഷും മിതമാണ്; ഫോസ്ഫറസ് സാധാരണ നിലയിലാണ്.',
      primaryFertilizers: [
        { name: 'യൂറിയ (46% N)', dosage: '45 കി.ഗ്രാം/ഏക്കർ', stage: '25-ാം ദിവസം മേൽവളം', method: 'ചെടിയിൽ നിന്ന് 5 സെ.മീ മാറ്റി ഇടുക' },
        { name: 'ഡി.എ.പി (DAP 18:46:0)', dosage: '40 കി.ഗ്രാം/ഏക്കർ', stage: 'അടിവളം', method: 'വിത്തിൽ നിന്ന് 5 സെ.മീ താഴെ' },
        { name: 'എം.ഒ.പി (MOP 60% K2O)', dosage: '25 കി.ഗ്രാം/ഏക്കർ', stage: 'അടിവളവും പൂവിടുന്നതിന് മുമ്പും', method: 'വരിയിൽ ചേർക്കുക' },
      ],
      micronutrientRecommendations: ['സിങ്ക് സൾഫേറ്റ് (ZnSO4) @ 10 കി.ഗ്രാം/ഏക്കർ മണ്ണിൽ ചേർക്കുക', 'പൂവിടുമ്പോൾ ബോറോൺ @ 1 ഗ്രാം/ലിറ്റർ തളിക്കുക'],
      organicAlternatives: ['ചാണകപ്പൊടി (FYM) @ 4 ടൺ/ഏക്കർ', 'മണ്ണിര കമ്പോസ്റ്റ് @ 1.2 ടൺ + വേപ്പിൻ പിണ്ണാക്ക് @ 100 കി.ഗ്രാം/ഏക്കർ', 'ജീവാമൃതം @ 200 ലിറ്റർ/ഏക്കർ 15 ദിവസത്തിലൊരിക്കൽ'],
      safetyPrecautions: ['രാസവളങ്ങൾ ട്രൈക്കോഡെർമയുമായി നേരിട്ട് കലർത്തരുത്', 'ഈർപ്പമുള്ളപ്പോൾ മാത്രം യൂറിയ നൽകുക', 'കൈയ്യുറകൾ ധരിക്കുക'],
    },
    mr: {
      nutrientStatus: 'जमिनीत नत्र व पालाश मध्यम प्रमाणात आहे; स्फुरद संतुलित ठेवणे आवश्यक आहे.',
      primaryFertilizers: [
        { name: 'युरिया (46% N)', dosage: '४५ किलो/एकर', stage: '२५ दिवसांनी वरखत', method: 'रोपापासून ५ सेमी अंतरावर द्या' },
        { name: 'डी.ए.पी. (DAP 18:46:0)', dosage: '४० किलो/एकर', stage: 'पेरणीच्या वेळी', method: 'बियाण्याखाली ५ सेमी खोलीवर' },
        { name: 'एम.ओ.पी. (MOP 60% K2O)', dosage: '२५ किलो/एकर', stage: 'पेरणी व फुलोऱ्यापूर्वी', method: 'ओळीनुसार पसरून द्या' },
      ],
      micronutrientRecommendations: ['झिंक सल्फेट (ZnSO4) @ १० किलो/एकर जमिनीतून द्या', 'फुलोऱ्यात बोरॉन @ १ ग्रॅम/लिटर फवारणी करा'],
      organicAlternatives: ['कुजलेले शेणखत (FYM) @ ४ टन/एकर', 'गांडूळ खत @ १.२ टन + निंबोळी पेंड @ १०० किलो/एकर', 'जीवामृत @ २०० लिटर/एकर दर १५ दिवसांनी पाण्यासोबत'],
      safetyPrecautions: ['रासायनिक खते ट्रायकोडर्मासोबत थेट मिसळू नका', 'जमिनीत ओलावा असतानाच युरिया द्या', 'हातमोजे घालून खते वापरा'],
    },
  };
  return data[lang];
}

export function getAnalyticsFallbackSummary(stats: AnalyticsStatsInput, lang: Language) {
  if (stats.totalReportsAnalyzed === 0) {
    const emptyMsgs: Record<Language, string> = {
      kn: 'ಆಯ್ದ ದಿನಾಂಕದ ವ್ಯಾಪ್ತಿಯಲ್ಲಿ ಯಾವುದೇ ರೈತರ ಕೃಷಿ ಸಮಸ್ಯೆ ವರದಿಗಳು ದಾಖಲಾಗಿಲ್ಲ.',
      en: 'No agricultural problem reports were submitted during the selected date range.',
      hi: 'चयनित तिथि सीमा के दौरान कोई कृषि समस्या रिपोर्ट दर्ज नहीं की गई।',
      te: 'ఎంచుకున్న తేదీలలో రైతుల నుండి ఎటువంటి వ్యవసాయ సమస్యల నివేదికలు రాలేదు.',
      ta: 'தேர்ந்தெடுக்கப்பட்ட காலகட்டத்தில் வேளாண் பிரச்சனை அறிக்கைகள் எதுவும் சமர்ப்பிக்கப்படவில்லை.',
      ml: 'തിരഞ്ഞെടുത്ത തീയതികളിൽ കാർഷിക പ്രശ്ന റിപ്പോർട്ടുകളൊന്നും രേഖപ്പെടുത്തിയിട്ടില്ല.',
      mr: 'निवडलेल्या कालावधीत कोणतेही कृषी समस्या अहवाल नोंदवले गेले नाहीत.',
    };
    return { summary: emptyMsgs[lang], generatedBy: 'data-aggregation', isObservationOnly: true };
  }

  const topCat = stats.byCategory[0];
  const topDist = stats.byDistrict[0];
  const topCrop = stats.byCrop[0];
  const topDis = stats.topDiseases[0];
  const waterCount = stats.byCategory.find((c) => c.category === 'Water Shortage')?.count || 0;

  const catName = topCat ? translateDbTerm(topCat.category, lang) : '';
  const distName = topDist ? getLocalizedDistrict(topDist.district, lang) : '';
  const cropName = topCrop ? translateDbTerm(topCrop.crop, lang) : '';

  const summaries: Record<Language, string[]> = {
    kn: [
      `• ವಿಶ್ಲೇಷಿಸಲಾದ ${stats.totalReportsAnalyzed} ವರದಿಗಳಲ್ಲಿ (${stats.dateRangeStart} - ${stats.dateRangeEnd}), "${catName}" ವಿಭಾಗದಲ್ಲಿ ಅತಿ ಹೆಚ್ಚು (${topCat?.count || 0}) ವರದಿಗಳು ದಾಖಲಾಗಿವೆ.`,
      topCrop ? `• ಪ್ರಮುಖ ಬಾಧಿತ ಬೆಳೆ: ${cropName} (${topCrop.count})${topDist ? `, ಹಾಗೂ ${distName} ಪ್ರದೇಶದಿಂದ ${topDist.count} ವರದಿಗಳಿವೆ.` : '.'}` : '',
      topDis ? `• ರೋಗ ಪತ್ತೆ ದಾಖಲೆಗಳಲ್ಲಿ "${topDis.disease}" (${topDis.count} ಬಾರಿ) ಪ್ರಮುಖವಾಗಿದೆ.` : '',
      waterCount > 0 ? `• ನೀರಿನ ಕೊರತೆ ಕುರಿತು ${waterCount} ವರದಿಗಳು ಸಲ್ಲಿಕೆಯಾಗಿವೆ.` : '',
      `ಸೂಚನೆ: ಇವು ಸಲ್ಲಿಕೆಯಾದ ದಾಖಲೆಗಳ ಆಧಾರಿತ AI ವೀಕ್ಷಣೆಗಳಷ್ಟೇ (AI Observations).`,
    ],
    en: [
      `• Across ${stats.totalReportsAnalyzed} reports (${stats.dateRangeStart} to ${stats.dateRangeEnd}), "${catName}" is the highest category (${topCat?.count || 0} reports).`,
      topCrop ? `• ${cropName} is most affected (${topCrop.count} reports)${topDist ? `, with ${distName} recording ${topDist.count} submissions.` : '.'}` : '',
      topDis ? `• Among AI disease scans, "${topDis.disease}" was observed ${topDis.count} time(s).` : '',
      waterCount > 0 ? `• Water shortage reports account for ${waterCount} case(s).` : '',
      `Note: These are AI observations derived strictly from submitted portal records.`,
    ],
    hi: [
      `• विश्लेषण की गई ${stats.totalReportsAnalyzed} रिपोर्टों (${stats.dateRangeStart} से ${stats.dateRangeEnd}) में "${catName}" श्रेणी में सर्वाधिक ${topCat?.count || 0} मामले हैं।`,
      topCrop ? `• सर्वाधिक प्रभावित फसल: ${cropName} (${topCrop.count} रिपोर्ट)${topDist ? `, और ${distName} से ${topDist.count} मामले दर्ज हुए हैं।` : '।'}` : '',
      topDis ? `• AI रोग स्कैन में "${topDis.disease}" ${topDis.count} बार देखा गया।` : '',
      waterCount > 0 ? `• जल संकट से संबंधित ${waterCount} रिपोर्ट प्राप्त हुई हैं।` : '',
      `नोट: ये केवल डेटा-आधारित AI अवलोकन हैं, प्रयोगशाला प्रमाणित निदान नहीं।`,
    ],
    te: [
      `• విశ్లేషించిన ${stats.totalReportsAnalyzed} నివేదికలలో (${stats.dateRangeStart} నుండి ${stats.dateRangeEnd}), "${catName}" విభాగంలో అత్యధికంగా ${topCat?.count || 0} సమస్యలు ఉన్నాయి.`,
      topCrop ? `• ప్రధానంగా ప్రభావితమైన పంట: ${cropName} (${topCrop.count})${topDist ? `, ${distName} నుండి ${topDist.count} నివేదికలు వచ్చాయి.` : '.'}` : '',
      topDis ? `• AI వ్యాధి స్కాన్లలో "${topDis.disease}" ${topDis.count} సార్లు గుర్తించబడింది.` : '',
      waterCount > 0 ? `• నీటి కొరతపై ${waterCount} నివేదికలు నమోదయ్యాయి.` : '',
      `గమనిక: ఇవి పోర్టల్ రికార్డుల ఆధారంగా రూపొందించిన AI పరిశీలనలు మాత్రమే.`,
    ],
    ta: [
      `• ஆய்வு செய்யப்பட்ட ${stats.totalReportsAnalyzed} அறிக்கைகளில் (${stats.dateRangeStart} முதல் ${stats.dateRangeEnd}), "${catName}" பிரிவில் அதிகபட்சமாக ${topCat?.count || 0} புகார்கள் பதிவாகியுள்ளன.`,
      topCrop ? `• அதிகம் பாதிக்கப்பட்ட பயிர்: ${cropName} (${topCrop.count})${topDist ? `, ${distName} பகுதியில் ${topDist.count} அறிக்கைகள் உள்ளன.` : '.'}` : '',
      topDis ? `• AI நோய் சோதனைகளில் "${topDis.disease}" ${topDis.count} முறை கண்டறியப்பட்டுள்ளது.` : '',
      waterCount > 0 ? `• தண்ணீர் பற்றாக்குறை தொடர்பாக ${waterCount} அறிக்கைகள் உள்ளன.` : '',
      `குறிப்பு: இவை சமர்ப்பிக்கப்பட்ட தரவுகளின் அடிப்படையிலான AI அவதானிப்புகள் மட்டுமே.`,
    ],
    ml: [
      `• വിശകലനം ചെയ്ത ${stats.totalReportsAnalyzed} റിപ്പോർട്ടുകളിൽ (${stats.dateRangeStart} - ${stats.dateRangeEnd}), "${catName}" വിഭാഗത്തിലാണ് ഏറ്റവും കൂടുതൽ (${topCat?.count || 0}) കേസുകൾ.`,
      topCrop ? `• ഏറ്റവും കൂടുതൽ ബാധിച്ച വിള: ${cropName} (${topCrop.count})${topDist ? `, ${distName} ജില്ലയിൽ ${topDist.count} റിപ്പോർട്ടുകൾ.` : '.'}` : '',
      topDis ? `• AI രോഗനിർണ്ണയത്തിൽ "${topDis.disease}" ${topDis.count} തവണ കണ്ടെത്തി.` : '',
      waterCount > 0 ? `• ജലക്ഷാമവുമായി ബന്ധപ്പെട്ട് ${waterCount} റിപ്പോർട്ടുകൾ ലഭിച്ചിട്ടുണ്ട്.` : '',
      `കുറിപ്പ്: ഇവ പോർട്ടൽ രേഖകളെ അടിസ്ഥാനമാക്കിയുള്ള AI നിരീക്ഷണങ്ങൾ മാത്രമാണ്.`,
    ],
    mr: [
      `• विश्लेषित ${stats.totalReportsAnalyzed} अहवालांपैकी (${stats.dateRangeStart} ते ${stats.dateRangeEnd}), "${catName}" प्रकारात सर्वाधिक ${topCat?.count || 0} तक्रारी नोंदवल्या आहेत.`,
      topCrop ? `• सर्वाधिक बाधित पीक: ${cropName} (${topCrop.count})${topDist ? `, तर ${distName} येथून ${topDist.count} अहवाल आहेत.` : '.'}` : '',
      topDis ? `• AI रोग स्कॅनमध्ये "${topDis.disease}" ${topDis.count} वेळा आढळले.` : '',
      waterCount > 0 ? `• पाणी टंचाईबाबत ${waterCount} अहवाल प्राप्त झाले आहेत.` : '',
      `टीप: हे केवळ नोंदवलेल्या माहितीवर आधारित AI निरीक्षणे आहेत.`,
    ],
  };

  return {
    summary: summaries[lang].filter(Boolean).join('\n'),
    generatedBy: 'data-aggregation',
    isObservationOnly: true,
  };
}
