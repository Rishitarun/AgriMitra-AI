import React, { useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { CameraCapture } from '../components/CameraCapture';
import { RecommendedProductsSection } from '../components/RecommendedProductsSection';
import { useApp } from '../context/AppContext';
import { detectPlantDiseaseApi } from '../services/api';
import { DiseaseDetectionResult, LocalizedText } from '../types';
import { pickLoc } from '../i18n/domainData';
import {
  ScanEye,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  ShieldAlert,
  Leaf,
  Calendar,
  FileQuestion,
  Info
} from 'lucide-react';

interface SampleLeaf {
  name: LocalizedText;
  img: string;
  notes: LocalizedText;
}

const SAMPLE_LEAVES: SampleLeaf[] = [
  {
    name: {
      kn: 'ಟೊಮೆಟೊ ಆರಂಭಿಕ ಚಿಬ್ಬು ರೋಗ',
      en: 'Tomato Early Blight',
      hi: 'टमाटर का अगेती झुलसा रोग',
      te: 'టమోటా ముందస్తు ఆకు మచ్చ తెగులు',
      ta: 'தக்காளி முன்பருவ கருகல் நோய்',
      ml: 'തക്കാളിയിലെ ഏർളി ബ്ലൈറ്റ് രോഗം',
      mr: 'टोमॅटोवरील लवकर येणारा करपा रोग',
    },
    img: 'https://images.unsplash.com/photo-1592417817098-8f3d6ef23999?w=400&auto=format&fit=crop&q=60',
    notes: {
      kn: 'ಕೆಳಭಾಗದ ಟೊಮೆಟೊ ಎಲೆಗಳ ಮೇಲೆ ಹಳದಿ ವಲಯದೊಂದಿಗೆ ಕಂದು ಬಣ್ಣದ ವರ್ತುಲಾಕಾರದ ಚುಕ್ಕೆಗಳು.',
      en: 'Brown concentric spots on lower tomato leaves with yellow halos.',
      hi: 'निचली टमाटर की पत्तियों पर पीले घेरे के साथ भूरे चकत्ते।',
      te: 'కింది టమోటా ఆకులపై పసుపు వలయంతో గోధుమ రంగు మచ్చలు.',
      ta: 'கீழ் தக்காளி இலைகளில் மஞ்சள் வளையத்துடன் பழுப்பு நிற வட்டப் புள்ளிகள்.',
      ml: 'താഴത്തെ തക്കാളി ഇലകളിൽ മഞ്ഞ വലയത്തോടുകൂടിയ തവിട്ട് പുള്ളികൾ.',
      mr: 'खालच्या टोमॅटोच्या पानांवर पिवळ्या कडा असलेले तपकिरी ठिपके.',
    },
  },
  {
    name: {
      kn: 'ಭತ್ತದ ಬೆಂಕಿ ರೋಗ (ಬ್ಲಾಸ್ಟ್)',
      en: 'Paddy Blast Disease',
      hi: 'धान का ब्लास्ट रोग',
      te: 'వరి అగ్గి తెగులు (బ్లాస్ట్)',
      ta: 'நெல் குலைநோய் (பிளாஸ்ட்)',
      ml: 'നെല്ലിലെ ബ്ലാസ്റ്റ് രോഗം',
      mr: 'भातावरील करपा (ब्लास्ट) रोग',
    },
    img: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&auto=format&fit=crop&q=60',
    notes: {
      kn: 'ಭತ್ತದ ಎಲೆಗಳ ಮೇಲೆ ಬೂದಿ ಬಣ್ಣದ ಮಧ್ಯಭಾಗವಿರುವ ಕಣ್ಣಿನ ಆಕಾರದ ಕಲೆಗಳು.',
      en: 'Spindle-shaped elliptical lesions with ash center on paddy leaf blades.',
      hi: 'धान की पत्तियों पर राख जैसे केंद्र वाले धुरी के आकार के धब्बे।',
      te: 'వరి ఆకులపై బూడిద రంగు మధ్యభాగంతో కంటి ఆకారపు మచ్చలు.',
      ta: 'நெல் இலைகளில் சாம்பல் நிற மையத்துடன் கண் வடிவப் புள்ளிகள்.',
      ml: 'നെല്ലിലകളിൽ ചാരനിറത്തിലുള്ള മധ്യഭാഗത്തോടുകൂടിയ പാടുകൾ.',
      mr: 'भाताच्या पानांवर राखाडी मध्यभागी असलेले लांबट ठिपके.',
    },
  },
  {
    name: {
      kn: 'ಆರೋಗ್ಯಕರ ಬೆಳೆ ಎಲೆ',
      en: 'Healthy Crop Leaf',
      hi: 'स्वस्थ फसल पत्ती',
      te: 'ఆరోగ్యకరమైన పంట ఆకు',
      ta: 'ஆரோக்கியமான பயிர் இலை',
      ml: 'ആരോഗ്യമുള്ള വിള ഇല',
      mr: 'निरोगी पिकाचे पान',
    },
    img: 'https://images.unsplash.com/photo-1530595467537-0b5996c41f2d?w=400&auto=format&fit=crop&q=60',
    notes: {
      kn: 'ಯಾವುದೇ ರೋಗದ ಚುಕ್ಕೆಗಳಿಲ್ಲದ ಹಸಿರು ಬಣ್ಣದ ಆರೋಗ್ಯಕರ ಎಲೆ.',
      en: 'Vibrant green healthy foliage without visible spots.',
      hi: 'बिना किसी धब्बे के चमकदार हरी और स्वस्थ पत्तियाँ।',
      te: 'ఎటువంటి మచ్చలు లేని పచ్చని ఆరోగ్యకరమైన ఆకు.',
      ta: 'எந்தப் புள்ளிகளும் இல்லாத பசுமையான ஆரோக்கியமான இலை.',
      ml: 'രോഗപ്പുള്ളികളില്ലാത്ത പച്ചപ്പ് നിറഞ്ഞ ആരോഗ്യമുള്ള ഇല.',
      mr: 'कोणतेही डाग नसलेले हिरवेगार निरोगी पान.',
    },
  },
];

export const PlantDiseasePage: React.FC = () => {
  const { language, t, addDiseaseScan } = useApp();

  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [userNotes, setUserNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<DiseaseDetectionResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleImageCaptured = (data: string, mime: string) => {
    setImageBase64(data);
    setMimeType(mime);
    setResult(null);
    setErrorMsg(null);
  };

  const handleSelectSample = async (sample: SampleLeaf) => {
    try {
      setUserNotes(pickLoc(sample.notes, language));
      const res = await fetch(sample.img);
      const blob = await res.blob();
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64data = reader.result as string;
        setImageBase64(base64data);
        setMimeType(blob.type || 'image/jpeg');
        setResult(null);
        setErrorMsg(null);
      };
      reader.readAsDataURL(blob);
    } catch (e) {
      console.error(e);
    }
  };

  const runAnalysis = async () => {
    if (!imageBase64) {
      setErrorMsg(t.disease.captureFirst);
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const data = await detectPlantDiseaseApi(imageBase64, mimeType, userNotes, language);

      if (data.error === 'GEMINI_API_KEY_NOT_CONFIGURED') {
        setErrorMsg(t.noApiKeyWarning);
        setIsLoading(false);
        return;
      }

      if (data.error || !data.detectedDisease) {
        setErrorMsg(data.message || t.common.errorGeneric);
        setIsLoading(false);
        return;
      }

      const detectionResult: DiseaseDetectionResult = {
        cropName: data.cropName || t.disease.aiVisualTitle,
        detectedDisease: data.detectedDisease || t.common.errorGeneric,
        conditionType: data.conditionType,
        confidenceLevel: data.confidenceLevel || '85%',
        uncertaintyNote: data.uncertaintyNote,
        nutrientDeficiency: data.nutrientDeficiency,
        pestInfestation: data.pestInfestation,
        pesticideNeeded: data.pesticideNeeded,
        chemicalPrecautions: data.chemicalPrecautions || [],
        diseaseDescription: data.diseaseDescription || '',
        symptoms: data.symptoms || [],
        possibleCauses: data.possibleCauses || [],
        recommendedTreatment: data.recommendedTreatment || [],
        preventiveMeasures: data.preventiveMeasures || [],
        furtherInstructions: data.furtherInstructions || '',
        isClearImage: data.isClearImage !== false,
        analyzedAt: new Date().toLocaleDateString(),
        imageUrl: imageBase64
      };

      setResult(detectionResult);
      addDiseaseScan(detectionResult);
    } catch (err: any) {
      setErrorMsg(err.message || t.common.networkError);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <Breadcrumb currentFeatureTitle={t.disease.title} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Page Hero Header */}
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 mb-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-200">
                <ScanEye className="w-8 h-8" />
              </div>
              <div>
                <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  {t.disease.badge}
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 mt-1">
                  {t.disease.title}
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
                  {t.disease.subtitle}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Camera Capture Module */}
        <CameraCapture
          onImageCaptured={handleImageCaptured}
          title={t.camera.title}
          subtitle={t.camera.subtitle}
        />

        {/* Optional Notes input & Samples */}
        <div className="bg-white rounded-2xl border border-emerald-100 p-5 mb-6 shadow-xs">
          <label className="block text-xs font-bold text-slate-800 mb-1">
            {t.disease.notesLabel}
          </label>
          <input
            type="text"
            value={userNotes}
            onChange={(e) => setUserNotes(e.target.value)}
            placeholder={t.disease.notesPlaceholder}
            className="w-full px-4 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
          />

          {/* Sample quick test cards */}
          <div className="mt-4 pt-3 border-t border-slate-100">
            <span className="text-xs font-semibold text-slate-500 block mb-2">
              {t.demoSampleTitle}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {SAMPLE_LEAVES.map((sample, i) => {
                const sampleName = pickLoc(sample.name, language);
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleSelectSample(sample)}
                    className="flex items-center gap-2.5 p-2 bg-emerald-50/50 hover:bg-emerald-100/70 border border-emerald-200/60 rounded-xl text-left transition cursor-pointer"
                  >
                    <img
                      src={sample.img}
                      alt={sampleName}
                      className="w-10 h-10 rounded-lg object-cover"
                    />
                    <div className="overflow-hidden">
                      <p className="text-xs font-bold text-emerald-950 truncate">{sampleName}</p>
                      <span className="text-[10px] text-emerald-700">
                        {t.common.view}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Analyze CTA Button */}
          <div className="mt-6 flex justify-center">
            <button
              onClick={runAnalysis}
              disabled={isLoading || !imageBase64}
              className={`flex items-center gap-2 px-8 py-3.5 rounded-2xl font-bold text-sm shadow-md transition cursor-pointer ${
                isLoading || !imageBase64
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-200 hover:scale-[1.01]'
              }`}
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>{t.disease.analyzingBtn}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 text-emerald-200" />
                  <span>{t.analyzeNow}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Error / Warning Alert */}
        {errorMsg && (
          <div className="bg-amber-50 border border-amber-300 text-amber-900 rounded-2xl p-5 mb-8 flex items-start gap-3 shadow-xs">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold">
                {t.disease.aiVisualTitle}
              </h4>
              <p className="text-xs sm:text-sm mt-0.5">{errorMsg}</p>
            </div>
          </div>
        )}

        {/* Detection Results Display */}
        {result && (
          <div className="bg-white rounded-3xl border border-emerald-200 shadow-lg p-6 sm:p-8 animate-in fade-in duration-300">
            {/* Header Badge */}
            <div className="flex flex-wrap items-center justify-between pb-5 border-b border-emerald-100 gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full inline-flex items-center gap-1.5">
                    <Leaf className="w-3.5 h-3.5 text-emerald-600" />
                    {result.cropName}
                  </span>
                  {result.conditionType && (
                    <span className="text-xs font-bold px-3 py-1 bg-slate-100 text-slate-800 rounded-full border border-slate-200">
                      {t.recommendedProducts.diseaseConditionLabel}: {result.conditionType}
                    </span>
                  )}
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 mt-2 flex items-center gap-2">
                  <span>{result.detectedDisease}</span>
                </h2>
              </div>
              <div className="bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-2xl text-center">
                <span className="text-[10px] text-slate-500 uppercase font-bold block">
                  {t.confidence}
                </span>
                <span className="text-lg font-black text-emerald-700">
                  {result.confidenceLevel}
                </span>
              </div>
            </div>

            {/* If blurry image alert */}
            {!result.isClearImage && (
              <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3 text-amber-900 text-xs sm:text-sm">
                <Info className="w-5 h-5 text-amber-600 shrink-0" />
                <span>{t.disease.unclearWarning}</span>
              </div>
            )}

            {/* Uncertainty, Nutrient & Pest Sub-checks */}
            {(result.uncertaintyNote || result.nutrientDeficiency || result.pestInfestation) && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
                {result.uncertaintyNote && (
                  <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-950">
                    <span className="font-bold block text-[10px] uppercase text-amber-800 mb-0.5">
                      {t.recommendedProducts.uncertaintyLabel}
                    </span>
                    <p>{result.uncertaintyNote}</p>
                  </div>
                )}
                {result.nutrientDeficiency && (
                  <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200 text-xs text-emerald-950">
                    <span className="font-bold block text-[10px] uppercase text-emerald-800 mb-0.5">
                      {t.recommendedProducts.nutrientCheckLabel}
                    </span>
                    <p>{result.nutrientDeficiency}</p>
                  </div>
                )}
                {result.pestInfestation && (
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800">
                    <span className="font-bold block text-[10px] uppercase text-slate-600 mb-0.5">
                      {t.recommendedProducts.pestCheckLabel}
                    </span>
                    <p>{result.pestInfestation}</p>
                  </div>
                )}
              </div>
            )}

            {/* Disease Description */}
            <div className="mt-6">
              <h4 className="text-sm font-bold text-emerald-950 mb-1">
                {t.disease.aiVisualTitle}
              </h4>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-emerald-50/30 p-4 rounded-xl border border-emerald-100">
                {result.diseaseDescription}
              </p>
            </div>

            {/* Symptoms & Causes Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <div className="bg-slate-50/70 p-5 rounded-2xl border border-slate-200">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-3">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  {t.symptomsTitle}
                </h4>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                  {result.symptoms.map((s, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-slate-50/70 p-5 rounded-2xl border border-slate-200">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-3">
                  <FileQuestion className="w-4 h-4 text-emerald-600" />
                  {t.causesTitle}
                </h4>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                  {result.possibleCauses.map((c, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Recommended Treatment (Organic + Safe Chemical) */}
            <div className="mt-6 bg-emerald-50/60 p-5 sm:p-6 rounded-2xl border border-emerald-200">
              <h4 className="text-base font-bold text-emerald-950 flex items-center gap-2 mb-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                {t.treatmentTitle}
              </h4>
              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-800">
                {result.recommendedTreatment.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 bg-white p-3 rounded-xl border border-emerald-100 shadow-2xs">
                    <span className="w-2 h-2 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Preventive Measures & Future Care */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <div className="bg-white p-5 rounded-2xl border border-emerald-100 shadow-2xs">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-3">
                  <ShieldAlert className="w-4 h-4 text-emerald-600" />
                  {t.preventionTitle}
                </h4>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                  {result.preventiveMeasures.map((p, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-emerald-100 shadow-2xs">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-3">
                  <Calendar className="w-4 h-4 text-emerald-600" />
                  {t.futureCareTitle}
                </h4>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {result.furtherInstructions || t.disease.savedBanner}
                </p>
              </div>
            </div>

            {result.chemicalPrecautions && result.chemicalPrecautions.length > 0 && (
              <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl">
                <h4 className="text-xs font-bold uppercase text-amber-900 mb-2 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-amber-600" />
                  {t.recommendedProducts.precautionsTitle}
                </h4>
                <ul className="space-y-1 text-xs text-amber-950">
                  {result.chemicalPrecautions.map((cp, i) => (
                    <li key={i}>• {cp}</li>
                  ))}
                </ul>
              </div>
            )}

            <RecommendedProductsSection
              conditionType={!result.isClearImage ? 'Unclear' : result.conditionType}
              crop={result.cropName}
              detectedDisease={result.detectedDisease}
              query={`${result.cropName} ${result.detectedDisease} ${userNotes}`}
              pesticideNeeded={result.pesticideNeeded}
              pageContext="disease"
            />
          </div>
        )}
      </div>
    </div>
  );
};
