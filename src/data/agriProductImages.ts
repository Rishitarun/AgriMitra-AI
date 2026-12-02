import npkImg from '../assets/images/agri_fertilizer_npk_1796133677963.jpg';
import compostImg from '../assets/images/agri_organic_compost_1796133677913.jpg';
import fungicideImg from '../assets/images/agri_fungicide_bottle_1796133678616.jpg';
import insecticideImg from '../assets/images/agri_insecticide_neem_1796133677924.jpg';
import herbicideImg from '../assets/images/agri_herbicide_bottle_1796133678701.jpg';
import seedsImg from '../assets/images/agri_hybrid_seeds_1796133678119.jpg';
import tractorImg from '../assets/images/equip_tractor_tiller_1796148721121.jpg';
import dripImg from '../assets/images/equip_drip_controller_1796148722141.jpg';
import solarPumpImg from '../assets/images/equip_solar_pump_1796148721740.jpg';
import seedDrillImg from '../assets/images/equip_seed_transplanter_1796148722121.jpg';
import harvesterImg from '../assets/images/equip_harvester_weeder_1796148723590.jpg';
import soilGreenhouseImg from '../assets/images/equip_soil_greenhouse_1796148723693.jpg';
import type { AgriImageKey } from './agriProducts';

const makeSvg = (svgBody: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">${svgBody}</svg>`)}`;

const SPRAYER_EQUIPMENT_SVG = makeSvg(`
  <defs>
    <linearGradient id="bgS" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#f0fdf4"/><stop offset="100%" stop-color="#dcfce7"/></linearGradient>
    <linearGradient id="tankS" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#16a34a"/><stop offset="100%" stop-color="#14532d"/></linearGradient>
  </defs>
  <rect width="640" height="480" fill="url(#bgS)"/>
  <ellipse cx="320" cy="410" rx="170" ry="24" fill="#bbf7d0"/>
  <rect x="210" y="135" width="165" height="240" rx="34" fill="url(#tankS)" stroke="#052e16" stroke-width="5"/>
  <rect x="255" y="102" width="75" height="36" rx="10" fill="#f59e0b" stroke="#78350f" stroke-width="4"/>
  <rect x="235" y="185" width="115" height="66" rx="12" fill="#ffffff" fill-opacity="0.95"/>
  <text x="292" y="214" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#14532d">16L PRO</text>
  <text x="292" y="237" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#15803d">12V SPRAYER</text>
  <path d="M375 300 C430 300 445 250 450 205 L495 145" fill="none" stroke="#1e293b" stroke-width="10" stroke-linecap="round"/>
  <line x1="495" y1="145" x2="545" y2="115" stroke="#d97706" stroke-width="8" stroke-linecap="round"/>
  <circle cx="552" cy="111" r="10" fill="#f59e0b" stroke="#78350f" stroke-width="3"/>
  <path d="M565 104 L595 85 M567 113 L602 113 M565 122 L595 140" stroke="#0284c7" stroke-width="4" stroke-linecap="round" stroke-dasharray="6 5"/>
`);

const NANO_UREA_SVG = makeSvg(`
  <defs>
    <linearGradient id="bgNU" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#eff6ff"/><stop offset="100%" stop-color="#dbeafe"/></linearGradient>
    <linearGradient id="btlNU" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#1d4ed8"/><stop offset="100%" stop-color="#1e3a8a"/></linearGradient>
  </defs>
  <rect width="640" height="480" fill="url(#bgNU)"/>
  <ellipse cx="320" cy="415" rx="150" ry="22" fill="#bfdbfe"/>
  <rect x="278" y="68" width="84" height="40" rx="8" fill="#16a34a" stroke="#14532d" stroke-width="4"/>
  <path d="M265 108 L375 108 L405 160 L405 385 Q405 405 385 405 L255 405 Q235 405 235 385 L235 160 Z" fill="url(#btlNU)" stroke="#172554" stroke-width="5"/>
  <rect x="255" y="185" width="130" height="145" rx="14" fill="#ffffff"/>
  <text x="320" y="220" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#15803d">IFFCO LIQUID</text>
  <text x="320" y="254" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#1e3a8a">NANO UREA</text>
  <text x="320" y="284" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#0284c7">4% N · 500 ml</text>
  <circle cx="320" cy="308" r="10" fill="#22c55e"/>
`);

const COPPER_BACTERICIDE_SVG = makeSvg(`
  <defs>
    <linearGradient id="bgCB" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ecfeff"/><stop offset="100%" stop-color="#cffafe"/></linearGradient>
  </defs>
  <rect width="640" height="480" fill="url(#bgCB)"/>
  <ellipse cx="320" cy="415" rx="160" ry="22" fill="#a5f3fc"/>
  <rect x="200" y="95" width="240" height="305" rx="22" fill="#0891b2" stroke="#164e63" stroke-width="5"/>
  <rect x="224" y="145" width="192" height="185" rx="14" fill="#ffffff"/>
  <text x="320" y="190" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#0e7490">COPPER 50% WP</text>
  <text x="320" y="225" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="bold" fill="#0f172a">BACTERICIDE</text>
  <text x="320" y="255" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" fill="#475569">Blister · Blight · Canker</text>
  <rect x="260" y="278" width="120" height="28" rx="8" fill="#06b6d4"/>
  <text x="320" y="297" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#ffffff">500 g PACK</text>
`);

const LARVICIDE_BOTTLE_SVG = makeSvg(`
  <defs>
    <linearGradient id="bgLB" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fefce8"/><stop offset="100%" stop-color="#fef08a"/></linearGradient>
  </defs>
  <rect width="640" height="480" fill="url(#bgLB)"/>
  <ellipse cx="320" cy="415" rx="145" ry="22" fill="#fde047"/>
  <rect x="275" y="70" width="90" height="38" rx="8" fill="#dc2626" stroke="#7f1d1d" stroke-width="4"/>
  <rect x="225" y="108" width="190" height="295" rx="26" fill="#0f766e" stroke="#134e4a" stroke-width="5"/>
  <rect x="245" y="165" width="150" height="165" rx="14" fill="#ffffff"/>
  <text x="320" y="205" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="bold" fill="#0f766e">SELECTIVE IPM</text>
  <text x="320" y="236" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#1e293b">18.5% SC</text>
  <text x="320" y="264" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" fill="#475569">Stem Borer &amp; Armyworm</text>
  <rect x="265" y="284" width="110" height="26" rx="6" fill="#eab308"/>
  <text x="320" y="302" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="#422006">60 ml / ACRE</text>
`);

const PADDY_SEEDS_SVG = makeSvg(`
  <defs>
    <linearGradient id="bgPS" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#f7fee7"/><stop offset="100%" stop-color="#d9f99d"/></linearGradient>
  </defs>
  <rect width="640" height="480" fill="url(#bgPS)"/>
  <ellipse cx="320" cy="415" rx="175" ry="22" fill="#bef264"/>
  <rect x="190" y="88" width="260" height="312" rx="20" fill="#3f6212" stroke="#1a2e05" stroke-width="5"/>
  <rect x="215" y="135" width="210" height="200" rx="14" fill="#ffffff"/>
  <text x="320" y="175" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#4d7c0f">CERTIFIED GRAIN SEEDS</text>
  <text x="320" y="212" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#14532d">PADDY &amp; RAGI</text>
  <text x="320" y="242" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" fill="#475569">Sona Masoori / IR-64 / ML-365</text>
  <rect x="250" y="270" width="140" height="34" rx="10" fill="#65a30d"/>
  <text x="320" y="292" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#ffffff">PURITY &gt; 98%</text>
`);

const POWER_TILLER_SVG = makeSvg(`
  <rect width="640" height="480" fill="#fff7ed"/>
  <ellipse cx="320" cy="405" rx="220" ry="22" fill="#fed7aa"/>
  <rect x="180" y="185" width="160" height="100" rx="16" fill="#ea580c" stroke="#7c2d12" stroke-width="5"/>
  <rect x="210" y="140" width="90" height="48" rx="10" fill="#1e293b"/>
  <circle cx="260" cy="315" r="78" fill="#1e293b" stroke="#0f172a" stroke-width="6"/>
  <circle cx="260" cy="315" r="36" fill="#f97316"/>
  <path d="M340 220 L515 155 L540 165" fill="none" stroke="#1e293b" stroke-width="14" stroke-linecap="round"/>
  <rect x="115" y="285" width="95" height="65" rx="12" fill="#9a3412" stroke="#431407" stroke-width="4"/>
  <text x="320" y="75" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#9a3412">VST SHAKTI 13 HP POWER TILLER</text>
`);

const PADDY_TRANSPLANTER_SVG = makeSvg(`
  <rect width="640" height="480" fill="#ecfdf5"/>
  <rect x="0" y="345" width="640" height="135" fill="#bae6fd" fill-opacity="0.55"/>
  <rect x="170" y="170" width="230" height="115" rx="18" fill="#059669" stroke="#064e3b" stroke-width="5"/>
  <path d="M190 170 L280 95 L385 95 L385 170" fill="#d1fae5" stroke="#065f46" stroke-width="4"/>
  <circle cx="235" cy="325" r="56" fill="#1e293b" stroke="#0f172a" stroke-width="5"/>
  <circle cx="370" cy="325" r="56" fill="#1e293b" stroke="#0f172a" stroke-width="5"/>
  <path d="M400 215 L520 145" stroke="#0f172a" stroke-width="12" stroke-linecap="round"/>
  <text x="320" y="65" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#065f46">4-ROW PADDY TRANSPLANTER</text>
`);

const WATER_PUMP_SVG = makeSvg(`
  <rect width="640" height="480" fill="#f0f9ff"/>
  <ellipse cx="320" cy="395" rx="200" ry="24" fill="#bae6fd"/>
  <rect x="165" y="335" width="310" height="34" rx="8" fill="#1e293b"/>
  <rect x="180" y="185" width="180" height="150" rx="20" fill="#0284c7" stroke="#0c4a6e" stroke-width="5"/>
  <circle cx="405" cy="260" r="82" fill="#0369a1" stroke="#0c4a6e" stroke-width="6"/>
  <circle cx="405" cy="260" r="34" fill="#e0f2fe"/>
  <rect x="385" y="120" width="40" height="65" rx="6" fill="#0284c7" stroke="#0c4a6e" stroke-width="4"/>
  <rect x="468" y="238" width="65" height="44" rx="6" fill="#0284c7" stroke="#0c4a6e" stroke-width="4"/>
  <text x="320" y="75" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#0c4a6e">KIRLOSKAR 5 HP MONOBLOCK PUMP</text>
`);

const IRRIGATION_CONTROLLER_SVG = makeSvg(`
  <rect width="640" height="480" fill="#f8fafc"/>
  <ellipse cx="320" cy="410" rx="165" ry="22" fill="#cbd5e1"/>
  <rect x="195" y="95" width="250" height="295" rx="24" fill="#0f172a" stroke="#334155" stroke-width="6"/>
  <rect x="225" y="130" width="190" height="100" rx="12" fill="#38bdf8"/>
  <text x="320" y="172" text-anchor="middle" font-family="monospace" font-size="24" font-weight="bold" fill="#082f49">06:00 AM</text>
  <text x="320" y="206" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#0c4a6e">ZONE 1 ACTIVE · 45 MIN</text>
  <circle cx="265" cy="288" r="22" fill="#22c55e"/>
  <circle cx="320" cy="288" r="22" fill="#0ea5e9"/>
  <circle cx="375" cy="288" r="22" fill="#f59e0b"/>
  <rect x="235" y="335" width="170" height="26" rx="8" fill="#1e293b"/>
  <text x="320" y="65" text-anchor="middle" font-family="Arial, sans-serif" font-size="21" font-weight="bold" fill="#0f172a">AUTO IRRIGATION CONTROLLER</text>
`);

const CULTIVATOR_SVG = makeSvg(`
  <rect width="640" height="480" fill="#fef2f2"/>
  <ellipse cx="320" cy="400" rx="220" ry="22" fill="#fecaca"/>
  <rect x="115" y="160" width="410" height="32" rx="8" fill="#b91c1c" stroke="#7f1d1d" stroke-width="4"/>
  <polygon points="280,160 320,90 360,160" fill="none" stroke="#b91c1c" stroke-width="10"/>
  <path d="M150 192 L150 285 L128 335 M206 192 L206 285 L184 335 M262 192 L262 285 L240 335 M320 192 L320 285 L298 335 M378 192 L378 285 L356 335 M434 192 L434 285 L412 335 M490 192 L490 285 L468 335" fill="none" stroke="#1e293b" stroke-width="10" stroke-linecap="round"/>
  <text x="320" y="62" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#7f1d1d">9-TYNE SPRING CULTIVATOR</text>
`);

const POWER_WEEDER_SVG = makeSvg(`
  <rect width="640" height="480" fill="#f0fdf4"/>
  <ellipse cx="320" cy="405" rx="205" ry="22" fill="#bbf7d0"/>
  <rect x="215" y="175" width="145" height="90" rx="16" fill="#dc2626" stroke="#7f1d1d" stroke-width="4"/>
  <circle cx="275" cy="315" r="68" fill="none" stroke="#1e293b" stroke-width="14" stroke-dasharray="18 12"/>
  <circle cx="275" cy="315" r="24" fill="#16a34a"/>
  <path d="M360 215 L505 140" stroke="#1e293b" stroke-width="12" stroke-linecap="round"/>
  <text x="320" y="68" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#14532d">INTER-ROW POWER WEEDER</text>
`);

const GREENHOUSE_SVG = makeSvg(`
  <rect width="640" height="480" fill="#f0fdfa"/>
  <rect x="60" y="340" width="520" height="65" rx="8" fill="#dcfce7"/>
  <path d="M120 350 L120 205 Q320 85 520 205 L520 350 Z" fill="#99f6e4" fill-opacity="0.45" stroke="#0f766e" stroke-width="6"/>
  <path d="M220 350 L220 158 M320 350 L320 142 M420 350 L420 158" stroke="#0d9488" stroke-width="4" stroke-dasharray="6 4"/>
  <rect x="285" y="255" width="70" height="95" fill="#14b8a6" fill-opacity="0.6" stroke="#0f766e" stroke-width="4"/>
  <text x="320" y="72" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#115e59">UV POLYHOUSE &amp; SHADE NET KIT</text>
`);

const HAND_TOOLS_SVG = makeSvg(`
  <rect width="640" height="480" fill="#f8fafc"/>
  <ellipse cx="320" cy="405" rx="190" ry="22" fill="#e2e8f0"/>
  <path d="M185 335 L295 190 Q340 130 370 155 Q315 235 235 350 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="4"/>
  <path d="M355 340 L265 200 Q240 145 275 135 Q315 205 395 330 Z" fill="#16a34a" stroke="#14532d" stroke-width="4"/>
  <circle cx="290" cy="215" r="14" fill="#94a3b8" stroke="#334155" stroke-width="4"/>
  <rect x="425" y="135" width="44" height="190" rx="10" fill="#b45309" stroke="#78350f" stroke-width="4"/>
  <polygon points="415,135 480,135 462,80 432,80" fill="#64748b" stroke="#334155" stroke-width="4"/>
  <text x="320" y="445" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" font-weight="bold" fill="#0f172a">PRUNING SECATEURS &amp; HAND TOOL KIT</text>
`);

export const AGRI_PRODUCT_IMAGES: Record<AgriImageKey, string> = {
  fertilizer_npk: npkImg,
  fertilizer_dap: NANO_UREA_SVG,
  organic_compost: compostImg,
  fungicide_bottle: fungicideImg,
  pesticide_bactericide: COPPER_BACTERICIDE_SVG,
  insecticide_neem: insecticideImg,
  insecticide_larvicide: LARVICIDE_BOTTLE_SVG,
  herbicide_bottle: herbicideImg,
  hybrid_seeds: seedsImg,
  hybrid_seeds_paddy: PADDY_SEEDS_SVG,
  equipment_sprayer: SPRAYER_EQUIPMENT_SVG,
  equip_tractor: tractorImg,
  equip_power_tiller: POWER_TILLER_SVG,
  equip_seed_drill: seedDrillImg,
  equip_transplanter: PADDY_TRANSPLANTER_SVG,
  equip_water_pump: WATER_PUMP_SVG,
  equip_harvester: harvesterImg,
  equip_drip: dripImg,
  equip_irrigation_controller: IRRIGATION_CONTROLLER_SVG,
  equip_soil_tester: soilGreenhouseImg,
  equip_cultivator: CULTIVATOR_SVG,
  equip_weeder: POWER_WEEDER_SVG,
  equip_greenhouse: GREENHOUSE_SVG,
  equip_solar_pump: solarPumpImg,
  equip_tools: HAND_TOOLS_SVG,
};

export function getProductImageSrc(imageKey: AgriImageKey): string {
  return AGRI_PRODUCT_IMAGES[imageKey] || npkImg;
}
