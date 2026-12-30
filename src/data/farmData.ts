import type {
  AlertEvent,
  AnimalType,
  AwarenessTopic,
  FarmGuardPersistedState,
  Language,
  SoilCropGuide,
  SoilStatus,
} from '../types/farmguard';
import { LOCALE_MAP, TRANSLATIONS } from '../i18n/translations';

export const FARM_IMAGES = {
  hero: '/src/assets/images/hero_indian_farmer_1798517098680.jpg',
  soilMoisture: '/src/assets/images/indian_soil_moisture_1798517099249.jpg',
  rainField: '/src/assets/images/indian_rain_field_1798517099179.jpg',
  womenFarmers: '/src/assets/images/indian_women_farmers_1798517100359.jpg',
  solarIrrigation: '/src/assets/images/indian_solar_irrigation_1798517101005.jpg',
  chilliCotton: '/src/assets/images/indian_chilli_cotton_farm_1798517100948.jpg',
  cropLeafInspect: '/src/assets/images/indian_crop_leaf_inspect_1798550745158.jpg',
  tomatoChilliLeaves: '/src/assets/images/indian_tomato_chilli_leaves_1798550745531.jpg',
  integratedFarm: '/src/assets/images/indian_integrated_farm_1798599276208.jpg',
  vermicompostFarm: '/src/assets/images/indian_vermicompost_farm_1798599276191.jpg',
} as const;

export const ANIMAL_TYPES: AnimalType[] = [
  'Wild Boar',
  'Stray Cattle',
  'Nilgai / Deer',
  'Monkey',
  'Peacock',
];

export const FIELD_ZONES = [
  'North Gate – Paddy Plot',
  'East Boundary – Groundnut Field',
  'West Fence – Chilli & Cotton Block',
  'South Bund – Solar Pump Area',
] as const;

export const DEMO_MOISTURE_MIN = 60;
export const DEMO_MOISTURE_MAX = 90;

export function generateNextDemoMoisture(prev: number): number {
  const safePrev =
    prev >= DEMO_MOISTURE_MIN && prev <= DEMO_MOISTURE_MAX ? prev : 74;
  // Move smoothly by 2 to 6 points so values feel realistic and clearly update every 4s
  const magnitude = Math.floor(Math.random() * 5) + 2;
  const direction = Math.random() < 0.5 ? -1 : 1;
  let next = Math.round(safePrev + direction * magnitude);
  if (next > DEMO_MOISTURE_MAX) {
    next = safePrev - magnitude;
  } else if (next < DEMO_MOISTURE_MIN) {
    next = safePrev + magnitude;
  }
  next = Math.max(DEMO_MOISTURE_MIN, Math.min(DEMO_MOISTURE_MAX, next));
  if (next === safePrev) {
    next = safePrev >= DEMO_MOISTURE_MAX ? safePrev - 3 : safePrev + 3;
  }
  return next;
}

/**
 * Converts a raw analog reading from an Arduino UNO (10-bit 0-1023)
 * or ESP32 (12-bit 0-4095) soil moisture sensor into a calibrated 0-100% value.
 * Capacitive/resistive probes typically output higher voltage when DRY and lower when WET.
 */
export function calibrateRawSoilMoisture(
  rawAdc: number,
  dryAdc: number,
  wetAdc: number
): number {
  if (!Number.isFinite(rawAdc) || dryAdc === wetAdc) return 0;
  const pct = ((dryAdc - rawAdc) / (dryAdc - wetAdc)) * 100;
  return Math.max(0, Math.min(100, Math.round(pct)));
}

export function getDetailedMoistureStatus(moisturePct: number): {
  label: string;
  tier: 'low' | 'moderate' | 'good' | 'high';
  recommendation: string;
  detail: string;
  badgeClass: string;
  textClass: string;
  barClass: string;
  strokeStart: string;
  strokeEnd: string;
  panelClass: string;
} {
  if (moisturePct < 60) {
    return {
      label: moisturePct <= 35 ? 'Low Moisture (Dry)' : 'Below Optimal',
      tier: 'low',
      recommendation: 'Water required soon.',
      detail:
        'Soil moisture is below the 60% target zone. Consider drip or furrow irrigation to protect crop roots.',
      badgeClass: 'bg-amber-100 text-amber-900 border-amber-200',
      textClass: 'text-amber-800',
      barClass: 'bg-gradient-to-r from-amber-500 to-orange-500',
      strokeStart: '#F59E0B',
      strokeEnd: '#EA580C',
      panelClass: 'bg-amber-50/70 border-amber-200',
    };
  }
  if (moisturePct <= 70) {
    return {
      label: 'Moderate Moisture',
      tier: 'moderate',
      recommendation: 'Balanced moisture — monitor normally.',
      detail:
        'Soil moisture is in the 60–70% moderate range. Root-zone hydration is steady; continue checking before evening.',
      badgeClass: 'bg-[#E7F3EC] text-[#1B4332] border-[#B7DBC6]',
      textClass: 'text-[#1B4332]',
      barClass: 'bg-gradient-to-r from-[#52B788] to-[#2D6A4F]',
      strokeStart: '#52B788',
      strokeEnd: '#1B4332',
      panelClass: 'bg-[#F2F8F4] border-[#CBE3D4]',
    };
  }
  if (moisturePct <= 85) {
    return {
      label: 'Good Moisture',
      tier: 'good',
      recommendation: 'Ideal soil moisture level.',
      detail:
        'Soil moisture is in the healthy 71–85% range. No extra irrigation is needed right now — save water and energy.',
      badgeClass: 'bg-sky-50 text-teal-900 border-teal-200',
      textClass: 'text-teal-800',
      barClass: 'bg-gradient-to-r from-[#2D6A4F] via-[#0D9488] to-[#0284C7]',
      strokeStart: '#2D6A4F',
      strokeEnd: '#0284C7',
      panelClass: 'bg-gradient-to-br from-[#F2F8F4] to-sky-50/70 border-teal-200',
    };
  }
  return {
    label: 'High Moisture',
    tier: 'high',
    recommendation: 'Pause irrigation and check drainage.',
    detail:
      'Soil moisture is in the 86–90%+ high range. Hold motor watering and ensure excess water can drain away from beds.',
    badgeClass: 'bg-blue-100 text-blue-900 border-blue-200',
    textClass: 'text-blue-800',
    barClass: 'bg-gradient-to-r from-[#0284C7] to-[#1D4ED8]',
    strokeStart: '#0EA5E9',
    strokeEnd: '#1D4ED8',
    panelClass: 'bg-blue-50/70 border-blue-200',
  };
}

export function getSoilStatus(moisturePct: number): {
  status: SoilStatus;
  recommendation: string;
  detail: string;
  severity: 'danger' | 'normal' | 'warning';
} {
  if (moisturePct <= 35) {
    return {
      status: 'Dry',
      recommendation: 'Water required',
      detail:
        'Soil moisture is low. Schedule drip or furrow irrigation soon to prevent crop wilting and stress.',
      severity: 'danger',
    };
  }
  if (moisturePct <= 70) {
    return {
      status: 'Moderate',
      recommendation: 'Soil moisture is sufficient.',
      detail:
        'Root-zone moisture is in a healthy balanced range for most groundnut, chilli, and cotton crops.',
      severity: 'normal',
    };
  }
  return {
    status: 'Wet',
    recommendation: 'Pause irrigation to prevent waterlogging.',
    detail:
      'Soil is well-saturated. Hold watering and verify field drainage channels around low-lying beds.',
    severity: 'warning',
  };
}

export function formatDateTime(iso: string | null, language: Language = 'en'): string {
  const t = TRANSLATIONS[language];
  if (!iso) return t.common.notRecorded;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return t.common.invalidDate;
  return date.toLocaleString(LOCALE_MAP[language], {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function createDemoAlerts(): AlertEvent[] {
  const now = Date.now();
  return [
    {
      id: 'demo-seed-1',
      type: 'soil',
      title: 'Soil Moisture Good (Demo)',
      description:
        'Sample reading at 74% indicates healthy moisture across the East Boundary field.',
      timestamp: new Date(now - 1000 * 60 * 95).toISOString(),
      acknowledged: true,
      source: 'DEMO',
      severity: 'normal',
      zone: 'East Boundary – Groundnut Field',
    },
    {
      id: 'demo-seed-2',
      type: 'rain',
      title: 'Light Shower Detected (Demo)',
      description:
        'Sample rain sensor trigger recorded earlier. Farmers advised to cover harvested chilli sacks.',
      timestamp: new Date(now - 1000 * 60 * 240).toISOString(),
      acknowledged: true,
      source: 'DEMO',
      severity: 'warning',
      zone: 'West Fence – Chilli & Cotton Block',
    },
    {
      id: 'demo-seed-3',
      type: 'animal',
      title: 'Sample Wild Boar Detection (Demo)',
      description:
        'Demonstration alert showing how FarmGuard logs timestamped perimeter movement near crop rows.',
      timestamp: new Date(now - 1000 * 60 * 520).toISOString(),
      acknowledged: true,
      source: 'DEMO',
      severity: 'danger',
      animalType: 'Wild Boar',
      zone: 'North Gate – Paddy Plot',
    },
  ];
}

export function createInitialState(): FarmGuardPersistedState {
  const now = new Date().toISOString();
  return {
    language: 'en',
    mode: 'demo',
    soundMuted: false,
    selectedDemoAnimal: 'Wild Boar',
    selectedDemoZone: FIELD_ZONES[0],
    sensor: {
      moisturePct: 74,
      rainDetected: false,
      rainRateMmHr: 0,
      animalDetected: false,
      detectedAnimal: null,
      detectedZone: null,
      lastAnimalAt: new Date(Date.now() - 1000 * 60 * 520).toISOString(),
      lastRainAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
      updatedAt: now,
      source: 'DEMO',
      hardwareConnected: false,
    },
    alerts: createDemoAlerts(),
  };
}

export const SOIL_CROP_GUIDES: SoilCropGuide[] = [
  {
    crop: 'Groundnut',
    idealRange: '45% – 65%',
    criticalStage: 'Flowering & pod pegging',
    tip: 'Avoid standing water near pods; light, even moisture yields healthier kernels.',
  },
  {
    crop: 'Paddy (Rice)',
    idealRange: '65% – 85%',
    criticalStage: 'Transplanting & panicle initiation',
    tip: 'Alternate wetting and drying saves irrigation water without harming grain yield.',
  },
  {
    crop: 'Red Chilli',
    idealRange: '45% – 60%',
    criticalStage: 'Flowering & fruit setting',
    tip: 'Excess moisture encourages root rot; drip irrigation keeps leaves dry and healthy.',
  },
  {
    crop: 'Cotton',
    idealRange: '40% – 60%',
    criticalStage: 'Square formation & boll filling',
    tip: 'Deep root zones allow spaced watering; monitor top 15 cm before irrigating.',
  },
];

export const ANIMAL_SAFETY_GUIDES: {
  animal: AnimalType;
  riskWindow: string;
  targetCrops: string;
  prevention: string;
}[] = [
  {
    animal: 'Wild Boar',
    riskWindow: 'Late evening & night',
    targetCrops: 'Groundnut, paddy, maize',
    prevention:
      'Solar fencing, perimeter PIR motion sensors, buzzer alarms, and trenching along edges.',
  },
  {
    animal: 'Stray Cattle',
    riskWindow: 'Early morning & dusk',
    targetCrops: 'Paddy, fodder, vegetables',
    prevention:
      'Sturdy bio-fencing (agave/thorny hedges), gate sensors, and SMS/sound alert checks.',
  },
  {
    animal: 'Nilgai / Deer',
    riskWindow: 'Dawn & late night',
    targetCrops: 'Pulses, cotton, young shoots',
    prevention:
      'Non-lethal flashing solar LED lights triggered by ultrasonic or infrared detectors.',
  },
  {
    animal: 'Monkey',
    riskWindow: 'Morning & midday',
    targetCrops: 'Chilli, fruits, groundnut',
    prevention:
      'Sound repellers with changing frequencies and active daytime perimeter patrols.',
  },
  {
    animal: 'Peacock',
    riskWindow: 'Sunrise & sunset',
    targetCrops: 'Freshly sown seeds & pods',
    prevention:
      'Humane reflective ribbons and acoustic deterrents — never harm protected wildlife.',
  },
];

export const AWARENESS_TOPICS: AwarenessTopic[] = [
  {
    id: 'water-conservation',
    category: 'Water Conservation',
    title: 'Use Drip & Mulching to Cut Water Loss',
    summary:
      'Simple irrigation habits help dryland farms in regions like Anantapur and Kurnool stretch scarce borewell and pond water through dry spells.',
    image: FARM_IMAGES.solarIrrigation,
    imageAlt: 'Solar-powered drip irrigation in an Andhra Pradesh farm',
    seasonNote: 'Rabi & Kharif Dry Spells',
    tips: [
      'Irrigate early morning or evening so less water evaporates in strong sun.',
      'Use drip lines for chilli, cotton, and groundnut to wet only the root zone.',
      'Cover bare soil with dry crop residue (mulch) to keep moisture locked longer.',
      'Check soil moisture before turning on the motor instead of watering by fixed habit.',
    ],
  },
  {
    id: 'soil-health',
    category: 'Soil Health',
    title: 'Protect Living Soil for Stronger Harvests',
    summary:
      'Healthy soil holds rainwater like a sponge, resists erosion during heavy showers, and feeds crops naturally with less chemical input.',
    image: FARM_IMAGES.soilMoisture,
    imageAlt: 'Indian farmer checking red loamy soil moisture in a groundnut field',
    seasonNote: 'Pre-Sowing Preparation',
    tips: [
      'Test soil pH and nutrients before sowing so fertilizers are applied accurately.',
      'Mix farmyard manure or vermicompost into red and black soils each season.',
      'Rotate legumes such as groundnut or red gram with cereals to restore nitrogen.',
      'Avoid over-tilling dry fields to reduce wind and topsoil loss.',
    ],
  },
  {
    id: 'crop-protection',
    category: 'Crop Protection',
    title: 'Combine Humane Wildlife Deterrence with Scouting',
    summary:
      'Early detection of stray cattle, wild boar, or birds reduces overnight crop loss while keeping both farmers and local wildlife safe.',
    image: FARM_IMAGES.chilliCotton,
    imageAlt: 'Indian farmer checking chilli and cotton crops with a smartphone',
    seasonNote: 'Pod & Grain Maturity Stage',
    tips: [
      'Install motion-triggered sound or LED lights around vulnerable entry paths.',
      'Walk field borders regularly to spot footprints, fence gaps, or burrow holes.',
      'Keep boundary hedges and solar fence wires clear of tall weeds.',
      'Use neem-based sprays and pheromone traps to manage insect pests sustainably.',
    ],
  },
  {
    id: 'rain-protection',
    category: 'Rain Protection',
    title: 'Guard Harvested Crops from Sudden Showers',
    summary:
      'Unexpected rainfall during drying or harvest can spoil chilli, groundnut pods, and paddy grain within hours unless prepared early.',
    image: FARM_IMAGES.rainField,
    imageAlt: 'Green paddy and chilli fields during monsoon rain in Andhra Pradesh',
    seasonNote: 'Monsoon & Harvest Window',
    tips: [
      'Keep waterproof tarpaulin sheets ready beside drying yards and storage sheds.',
      'Stack harvested grain bags on raised wooden pallets or bricks above ground water.',
      'Clear field drainage bunds before heavy rain warnings to avoid waterlogging.',
      'Delay fertilizer or pesticide spraying when a rain alert is active.',
    ],
  },
  {
    id: 'sustainable-farming',
    category: 'Sustainable Farming',
    title: 'Intercropping & Clean Energy Lower Farm Risk',
    summary:
      'Growing companion crops and adopting solar pumps reduces diesel costs and ensures families still earn income even if one crop faces weather stress.',
    image: FARM_IMAGES.womenFarmers,
    imageAlt: 'Indian women farmers tending green groundnut and chilli plants',
    seasonNote: 'Year-Round Resilience',
    tips: [
      'Intercrop groundnut with red gram to shelter soil and diversify harvests.',
      'Store rainwater runoff in small farm ponds for critical crop stages.',
      'Use solar-powered pumps and fencing lights to lower electricity dependency.',
      'Maintain simple seasonal logs of sowing dates, inputs, and irrigation.',
    ],
  },
  {
    id: 'smart-technology',
    category: 'Smart Technology',
    title: 'Affordable Field Sensors for Every Village Farm',
    summary:
      'Low-cost microcontrollers like Arduino UNO and ESP32 connect soil, rain, and motion sensors to a farmer-friendly mobile screen.',
    image: FARM_IMAGES.hero,
    imageAlt: 'Indian farmer inspecting lush green paddy field at sunrise',
    seasonNote: 'DICE Hardware Integration',
    tips: [
      'Capacitive soil probes resist rust better than basic exposed metal sensors.',
      'Rain-drop modules trigger instant alerts so drying crops can be covered quickly.',
      'PIR infrared and ultrasonic sensors detect movement along field boundaries.',
      'ESP32 Wi-Fi modules can push live JSON readings straight to this dashboard.',
    ],
  },
];

export const ESP32_SAMPLE_PAYLOAD = `{
  "deviceId": "FARMGUARD-NODE-01",
  "source": "HARDWARE",
  "moisturePct": 48,
  "rainDetected": false,
  "rainRateMmHr": 0,
  "animalDetected": true,
  "detectedAnimal": "Wild Boar",
  "zone": "North Gate – Paddy Plot",
  "timestamp": "2026-12-28T20:10:00+05:30"
}`;
