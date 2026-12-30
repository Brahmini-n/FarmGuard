import type {
  FarmActivityKey,
  FarmGoal,
  FarmPlanResult,
  FarmPlannerInput,
  FarmSynergy,
  FarmZoneAllocation,
  FarmZoneKey,
  LabourAvailability,
  LandUnit,
  SoilCategory,
  WaterSource,
} from '../types/farmPlanner';

export const SQFT_PER_ACRE = 43560;
export const CENTS_PER_ACRE = 100;
export const HECTARES_PER_ACRE = 0.404686;

export const UNIT_LABELS: Record<LandUnit, string> = {
  acres: 'Acres',
  cents: 'Cents',
  hectares: 'Hectares',
  sqft: 'Sq. Ft',
};

export const WATER_LABELS: Record<WaterSource, string> = {
  borewell: 'Borewell',
  canal: 'Canal Irrigation',
  rainwater: 'Rainwater Only',
  pond: 'Existing Pond / Tank',
  none: 'No Reliable Source',
};

export const SOIL_LABELS: Record<SoilCategory, string> = {
  red: 'Red Soil',
  black: 'Black Soil',
  sandy: 'Sandy Soil',
  clay: 'Clay Soil',
  unknown: 'Unknown / Not Tested',
};

export const LABOUR_LABELS: Record<LabourAvailability, string> = {
  family: 'Family Labour Only',
  small_team: 'Family + 1–2 Helpers',
  hired_regular: 'Regular Hired Labour',
};

export const GOAL_LABELS: Record<FarmGoal, string> = {
  max_income: 'Maximum Income Potential',
  sustainable: 'Sustainable Farming',
  low_investment: 'Low Investment Farming',
  family_income: 'Family Consumption & Income',
  mixed: 'Balanced Mixed Farming',
};

export const ACTIVITY_META: Record<
  FarmZoneKey,
  {
    label: string;
    shortLabel: string;
    color: string;
    stroke: string;
    textColor: string;
    desc: string;
  }
> = {
  crops: {
    label: 'Crop Cultivation',
    shortLabel: 'Crops',
    color: '#52B788',
    stroke: '#1B4332',
    textColor: '#0B2418',
    desc: 'Main field crops such as paddy, groundnut, cotton, chilli, or millets.',
  },
  dairy: {
    label: 'Dairy Farming (Cows/Buffaloes)',
    shortLabel: 'Dairy Shed',
    color: '#D4A373',
    stroke: '#6B442A',
    textColor: '#3A2314',
    desc: 'Covered cattle shed, fodder trough, and milking space.',
  },
  goat: {
    label: 'Goat Farming',
    shortLabel: 'Goat Shelter',
    color: '#C89F7B',
    stroke: '#6C4A30',
    textColor: '#382213',
    desc: 'Elevated dry shelter and fenced grazing run.',
  },
  poultry: {
    label: 'Poultry Farming',
    shortLabel: 'Poultry',
    color: '#E9C46A',
    stroke: '#8F6B17',
    textColor: '#3E2D05',
    desc: 'Ventilated coop for backyard or layer poultry.',
  },
  fish: {
    label: 'Fish Pond / Aquaculture',
    shortLabel: 'Fish Pond',
    color: '#4895EF',
    stroke: '#1D4E89',
    textColor: '#0B2545',
    desc: 'Earthen pond doubling as rainwater storage & irrigation reserve.',
  },
  orchard: {
    label: 'Fruit Orchard',
    shortLabel: 'Orchard',
    color: '#2D6A4F',
    stroke: '#123325',
    textColor: '#FFFFFF',
    desc: 'Perennial fruit trees such as mango, guava, banana, or citrus.',
  },
  vegetables: {
    label: 'Vegetable Garden',
    shortLabel: 'Vegetables',
    color: '#80ED99',
    stroke: '#246A3C',
    textColor: '#10361E',
    desc: 'Raised seasonal beds for fast cash flow & kitchen needs.',
  },
  vermicompost: {
    label: 'Vermicompost & Organic Unit',
    shortLabel: 'Compost',
    color: '#8D6E63',
    stroke: '#4E342E',
    textColor: '#FFFFFF',
    desc: 'Shaded compost pits converting farm waste & manure to fertilizer.',
  },
  agroforestry: {
    label: 'Agroforestry & Border Trees',
    shortLabel: 'Agroforestry',
    color: '#40916C',
    stroke: '#163D2B',
    textColor: '#FFFFFF',
    desc: 'Timber, fodder, and windbreak trees along outer edges.',
  },
  beekeeping: {
    label: 'Beekeeping Zone',
    shortLabel: 'Bee Hives',
    color: '#F4A261',
    stroke: '#9C4D14',
    textColor: '#3F1D04',
    desc: 'Shaded apiary corner near flowering crops and fruit trees.',
  },
  infrastructure: {
    label: 'Water Storage, Paths & Access',
    shortLabel: 'Paths & Water',
    color: '#CBD5CC',
    stroke: '#4D5C50',
    textColor: '#1D291F',
    desc: 'Internal walkways, borewell/tank hub, tool shed, and gate access.',
  },
};

export const CROP_OPTIONS = [
  'Rice (Paddy)',
  'Groundnut',
  'Cotton',
  'Chilli',
  'Vegetables',
  'Maize',
  'Red Gram / Pulses',
  'Millets (Ragi/Bajra)',
  'Fodder Grass',
];

export const ALL_ACTIVITY_KEYS: FarmActivityKey[] = [
  'crops',
  'dairy',
  'goat',
  'poultry',
  'fish',
  'orchard',
  'vegetables',
  'vermicompost',
  'agroforestry',
  'beekeeping',
];

export function convertToAcres(area: number, unit: LandUnit): number {
  if (!Number.isFinite(area) || area <= 0) return 0;
  switch (unit) {
    case 'acres':
      return area;
    case 'cents':
      return area / CENTS_PER_ACRE;
    case 'hectares':
      return area / HECTARES_PER_ACRE;
    case 'sqft':
      return area / SQFT_PER_ACRE;
  }
}

export function convertFromAcres(acres: number, unit: LandUnit): number {
  switch (unit) {
    case 'acres':
      return acres;
    case 'cents':
      return acres * CENTS_PER_ACRE;
    case 'hectares':
      return acres * HECTARES_PER_ACRE;
    case 'sqft':
      return acres * SQFT_PER_ACRE;
  }
}

export function formatArea(acres: number, unit: LandUnit): string {
  const val = convertFromAcres(acres, unit);
  if (unit === 'sqft') {
    return `${Math.round(val).toLocaleString('en-IN')} sq. ft`;
  }
  if (unit === 'cents') {
    return `${val.toFixed(1)} cents`;
  }
  return `${val.toFixed(2)} ${unit === 'hectares' ? 'ha' : 'acres'}`;
}

export function normalizeAllocations(
  raw: FarmZoneAllocation[],
  totalAreaAcres: number
): FarmZoneAllocation[] {
  if (raw.length === 0 || totalAreaAcres <= 0) return [];
  const positive = raw.map((item) => ({
    ...item,
    areaAcres: Math.max(0.005, Number(item.areaAcres) || 0.01),
    color: ACTIVITY_META[item.key]?.color ?? item.color ?? '#52B788',
  }));
  const currentSum = positive.reduce((acc, item) => acc + item.areaAcres, 0);
  const scaled = positive.map((item) => ({
    ...item,
    areaAcres: Number(((item.areaAcres / currentSum) * totalAreaAcres).toFixed(4)),
  }));

  // Adjust rounding drift on the largest allocation so sum matches totalAreaAcres exactly.
  const scaledSum = scaled.reduce((acc, item) => acc + item.areaAcres, 0);
  const diff = Number((totalAreaAcres - scaledSum).toFixed(4));
  let largestIdx = 0;
  for (let i = 1; i < scaled.length; i += 1) {
    if (scaled[i].areaAcres > scaled[largestIdx].areaAcres) largestIdx = i;
  }
  scaled[largestIdx].areaAcres = Number(
    Math.max(0.001, scaled[largestIdx].areaAcres + diff).toFixed(4)
  );

  // Recompute percentage summing to exactly 100.0
  const withPct = scaled.map((item) => ({
    ...item,
    percentage: Number(((item.areaAcres / totalAreaAcres) * 100).toFixed(1)),
  }));
  const pctSum = withPct.reduce((acc, item) => acc + item.percentage, 0);
  const pctDiff = Number((100 - pctSum).toFixed(1));
  withPct[largestIdx].percentage = Number(
    Math.max(0.1, withPct[largestIdx].percentage + pctDiff).toFixed(1)
  );

  return withPct;
}

/**
 * Deterministic rule-based planner used explicitly when requested offline
 * or when AI service is temporarily unavailable. Always transparently labeled.
 */
export function buildRuleBasedFarmPlan(input: FarmPlannerInput): FarmPlanResult {
  const totalAreaAcres = convertToAcres(input.totalArea, input.unit);
  const selected = new Set<FarmActivityKey>(
    input.activities.length > 0 ? input.activities : ['crops']
  );

  const feasibilityNotes: string[] = [];
  if (input.waterSource === 'none') {
    feasibilityNotes.push(
      'Water limitation: Without a reliable water source, prioritize rainwater harvesting, dryland crops (millets, red gram, groundnut), and avoid water-intensive paddy or fish ponds until storage is built.'
    );
  }
  if (selected.has('fish') && (input.waterSource === 'none' || input.waterSource === 'rainwater')) {
    feasibilityNotes.push(
      'Fish farming note: With limited irrigation water, a fish pond may only support seasonal stocking during monsoon months unless lined and supplemented by a borewell or canal.'
    );
  }
  if (selected.has('fish') && totalAreaAcres < 0.5) {
    feasibilityNotes.push(
      'Space note: On holdings under 0.5 acres, excavating a fish pond reduces main cropping space; consider a compact lined farm tank instead.'
    );
  }
  if (selected.has('dairy') && input.budgetInr > 0 && input.budgetInr < 75000) {
    feasibilityNotes.push(
      'Budget note: Establishing dairy housing and acquiring cows/buffaloes typically exceeds Rs. 75,000. Consider starting with fodder crops or goat/poultry first and phasing dairy in later.'
    );
  }
  if (input.soilType === 'unknown') {
    feasibilityNotes.push(
      'Soil tip: Test soil pH and NPK at your nearest Rythu Bharosa Kendra / KVK before finalizing crop varieties and organic amendment rates.'
    );
  }

  // Base weights by activity & goal
  const baseWeights: Record<FarmActivityKey, number> = {
    crops: 50,
    dairy: 12,
    goat: 8,
    poultry: 5,
    fish: 12,
    orchard: 14,
    vegetables: 12,
    vermicompost: 4,
    agroforestry: 8,
    beekeeping: 2,
  };

  if (input.goal === 'max_income') {
    baseWeights.vegetables += 8;
    baseWeights.poultry += 3;
    baseWeights.fish += 4;
  } else if (input.goal === 'sustainable') {
    baseWeights.vermicompost += 3;
    baseWeights.agroforestry += 5;
    baseWeights.orchard += 4;
  } else if (input.goal === 'low_investment') {
    baseWeights.crops += 12;
    baseWeights.dairy = Math.max(6, baseWeights.dairy - 4);
    baseWeights.fish = Math.max(6, baseWeights.fish - 4);
  } else if (input.goal === 'family_income') {
    baseWeights.vegetables += 7;
    baseWeights.orchard += 3;
  }

  if (input.waterSource === 'none' || input.waterSource === 'rainwater') {
    baseWeights.fish = Math.max(5, baseWeights.fish - 6);
    baseWeights.vegetables = Math.max(6, baseWeights.vegetables - 4);
  }

  const infraWeight = Math.max(7, Math.min(12, totalAreaAcres < 1 ? 10 : 8));
  const rawList: FarmZoneAllocation[] = [];

  for (const key of selected) {
    const meta = ACTIVITY_META[key];
    let suitability: FarmZoneAllocation['suitability'] = 'Recommended';
    if (
      key === 'fish' &&
      (input.waterSource === 'none' || input.waterSource === 'rainwater' || totalAreaAcres < 0.5)
    ) {
      suitability = 'Conditional';
    } else if (key === 'dairy' && input.budgetInr > 0 && input.budgetInr < 75000) {
      suitability = 'Limited by resources';
    } else if (key === 'vegetables' && input.waterSource === 'none') {
      suitability = 'Conditional';
    }

    const cropListStr =
      input.cropChoices.length > 0
        ? input.cropChoices.join(', ')
        : input.soilType === 'black'
        ? 'Cotton, Chilli, Pulses'
        : input.soilType === 'red'
        ? 'Groundnut, Millets, Red Gram'
        : 'Seasonal regional crops';

    rawList.push({
      key,
      label: key === 'crops' ? `Crop Cultivation (${cropListStr})` : meta.label,
      areaAcres: baseWeights[key],
      percentage: 0,
      suitability,
      whySelected:
        key === 'crops'
          ? `Forms the backbone of your land plan, matched to ${SOIL_LABELS[input.soilType]} and ${WATER_LABELS[input.waterSource]}.`
          : `Selected in your preferences to support ${GOAL_LABELS[input.goal].toLowerCase()}.`,
      spaceNotes:
        key === 'beekeeping'
          ? 'Compact shaded strip near flowering orchard or vegetable borders.'
          : key === 'vermicompost'
          ? 'Place downwind of the main house and close to livestock sheds and crop beds.'
          : key === 'fish'
          ? 'Locate in the lowest-elevation corner to collect natural runoff safely.'
          : `Proportional space allocated based on ${formatArea(totalAreaAcres, input.unit)} total area.`,
      waterRequirement:
        key === 'fish'
          ? 'High (requires dependable water replenishment).'
          : key === 'vegetables'
          ? 'Moderate to high (drip irrigation recommended).'
          : key === 'dairy'
          ? 'Moderate (drinking water + shed cleaning).'
          : key === 'agroforestry' || key === 'beekeeping' || key === 'goat'
          ? 'Low to moderate.'
          : 'Moderate (adjust to local seasonal rainfall).',
      infrastructure:
        key === 'dairy'
          ? 'Ventilated cattle shed, concrete sloped floor, feed manger, and water trough.'
          : key === 'goat'
          ? 'Raised dry slat floor shed with mesh walls and clean fencing.'
          : key === 'poultry'
          ? 'Predator-proof mesh coop, nesting boxes, feeders, and drinkers.'
          : key === 'fish'
          ? 'Excavated bunded pond, inlet/outlet mesh screens, optional liner.'
          : key === 'vermicompost'
          ? 'Shaded brick/HDPE beds with earthworms and moisture spray setup.'
          : 'Field bunds, drip lines or irrigation channels, and soil fencing.',
      maintenance:
        key === 'dairy' || key === 'goat' || key === 'poultry'
          ? 'Daily feeding, fresh water, shed cleaning, and periodic veterinary checkups.'
          : key === 'beekeeping'
          ? 'Monthly hive inspection and keeping water bowls nearby in summer.'
          : 'Seasonal weeding, pest scouting, organic manure top-dressing, and bund upkeep.',
      benefits:
        key === 'crops'
          ? ['Primary staple or cash harvest', 'Crop residues usable as livestock fodder or mulch']
          : key === 'dairy'
          ? ['Regular milk income', 'Dung supplies compost & organic crop nutrients']
          : key === 'fish'
          ? ['Water storage reserve for dry spells', 'Nutrient-rich pond water helps irrigation']
          : key === 'vermicompost'
          ? ['Recycles manure & crop waste', 'Lowers reliance on purchased chemical fertilizers']
          : ['Diversifies farm earnings across seasons', 'Strengthens overall soil and ecological balance'],
      risks:
        key === 'fish'
          ? ['Seasonal drying if water source weakens', 'Requires bund maintenance and predation control']
          : key === 'poultry' || key === 'dairy' || key === 'goat'
          ? ['Disease risk without vaccination and hygiene', 'Fluctuating fodder and market prices']
          : ['Weather variability and pest pressure', 'Input cost changes across seasons'],
      estimatedCostInr:
        input.budgetInr > 0
          ? `Illustrative share within budget (~Rs. ${Math.round(
              (input.budgetInr * baseWeights[key]) /
                (Object.entries(baseWeights)
                  .filter(([k]) => selected.has(k as FarmActivityKey))
                  .reduce((s, [, v]) => s + v, 0) +
                  infraWeight)
            ).toLocaleString('en-IN')})`
          : 'Estimate depends on local labour and material rates.',
      color: meta.color,
    });
  }

  rawList.push({
    key: 'infrastructure',
    label: 'Water Storage, Composting Hub & Pathways',
    areaAcres: infraWeight,
    percentage: 0,
    suitability: 'Recommended',
    whySelected:
      'Essential internal paths, gate entry, irrigation pump/tank space, and farm access prevent crop trampling.',
    spaceNotes: 'Main entry gate linked via a central path to sheds, pond, and crop blocks.',
    waterRequirement: 'Houses storage tank / borewell manifold for distribution.',
    infrastructure: 'Compacted gravel/mud paths, solar/electric pump platform, and tool storage.',
    maintenance: 'Clear drainage edges before monsoon and trim encroaching weeds.',
    benefits: ['Easy tractor/cart access to every block', 'Better rainwater capture and safe sensor routing'],
    risks: ['Poor drainage on pathways can cause waterlogging during heavy rains'],
    estimatedCostInr:
      input.budgetInr > 0
        ? `Illustrative share (~Rs. ${Math.round(
            (input.budgetInr * infraWeight) /
              (Object.entries(baseWeights)
                .filter(([k]) => selected.has(k as FarmActivityKey))
                .reduce((s, [, v]) => s + v, 0) +
                infraWeight)
          ).toLocaleString('en-IN')})`
        : 'Varies by path surfacing and storage tank choice.',
    color: ACTIVITY_META.infrastructure.color,
  });

  const allocations = normalizeAllocations(rawList, totalAreaAcres);

  const synergies: FarmSynergy[] = [];
  if (selected.has('crops') && (selected.has('dairy') || selected.has('goat'))) {
    synergies.push({
      from: 'Crops',
      to: 'Livestock',
      title: 'Residue-to-Fodder Cycle',
      explanation:
        'Dry crop stalks, groundnut haulms, and weeds can supplement fodder where suitable, lowering external feed expenses.',
    });
  }
  if ((selected.has('dairy') || selected.has('goat') || selected.has('poultry')) && selected.has('vermicompost')) {
    synergies.push({
      from: 'Livestock',
      to: 'Vermicompost',
      title: 'Manure to Rich Organic Fertilizer',
      explanation:
        'Livestock manure mixed with dry leaves becomes nutrient-rich vermicompost for crop beds and vegetable plots.',
    });
  }
  if (selected.has('vermicompost') && (selected.has('crops') || selected.has('vegetables') || selected.has('orchard'))) {
    synergies.push({
      from: 'Vermicompost',
      to: 'Crops & Vegetables',
      title: 'Closed-Loop Soil Nutrition',
      explanation:
        'Applying home-made compost improves soil moisture retention and microbial health, especially on red and sandy soils.',
    });
  }
  if (selected.has('fish') && (selected.has('crops') || selected.has('vegetables'))) {
    synergies.push({
      from: 'Fish Pond',
      to: 'Irrigation',
      title: 'Stored Water & Nutrient Reuse',
      explanation:
        'Where water level permits, pond water can support dry-spell irrigation for vegetables and young fruit trees.',
    });
  }
  if (selected.has('beekeeping') && (selected.has('orchard') || selected.has('vegetables') || selected.has('crops'))) {
    synergies.push({
      from: 'Beekeeping',
      to: 'Orchard & Crops',
      title: 'Natural Pollination Support',
      explanation:
        'Bees forage on flowering vegetables and fruit trees, supporting healthier fruit set alongside modest honey harvest.',
    });
  }
  if (synergies.length === 0) {
    synergies.push({
      from: 'Paths & Water Hub',
      to: 'Cultivation Zones',
      title: 'Shared Water & Rain Harvesting',
      explanation:
        'Centralized storage and clean field bunds direct monsoon runoff toward crop roots efficiently.',
    });
  }

  return {
    planTitle: `${formatArea(totalAreaAcres, input.unit)} Integrated Farm Plan (${input.village || input.district || input.state || 'India'})`,
    summary: `Rule-based land design for ${formatArea(totalAreaAcres, input.unit)} (${totalAreaAcres.toFixed(2)} acres) combining ${selected.size} selected activities under ${GOAL_LABELS[input.goal]}. Review feasibility notes and confirm exact siting with your local agricultural officer before earthwork.`,
    totalAreaAcres,
    totalAreaDisplay: formatArea(totalAreaAcres, input.unit),
    feasibilityNotes,
    allocations,
    synergies,
    layoutNotes:
      'Placed higher-attention zones (sheds, vegetables, compost, water hub) near the main gate and pathways, with main crop fields spanning the sunlit central/rear zone and fish pond at a natural drainage corner.',
    nextSteps: [
      'Walk the plot boundaries to mark slopes, natural drainage flow, and sunny vs. shaded edges.',
      'Get a basic soil & water test at your local KVK or Rythu Bharosa Kendra before sowing.',
      'Build water storage, boundary fencing, and internal pathways before adding livestock or ponds.',
      'Phase high-investment units gradually over 1–2 seasons based on cash flow and labour.',
    ],
    disclaimer:
      'These land allocations and illustrative budget shares are planning estimates — not guaranteed yields or profits. Verify siting, veterinary rules, and subsidies with your local Agricultural Extension Officer / KVK.',
    generatedBy: 'rule-based',
  };
}

// --- Squarified Treemap Layout Geometry for Top-View Blueprint ---
export interface LayoutRect {
  x: number;
  y: number;
  w: number;
  h: number;
  allocation: FarmZoneAllocation;
}

export function computeFarmLayoutRects(
  allocations: FarmZoneAllocation[],
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number
): LayoutRect[] {
  const valid = allocations
    .filter((a) => a.areaAcres > 0)
    .sort((a, b) => b.areaAcres - a.areaAcres);
  if (valid.length === 0) return [];

  const totalValue = valid.reduce((sum, item) => sum + item.areaAcres, 0);
  const rects: LayoutRect[] = [];

  function partition(
    items: FarmZoneAllocation[],
    x: number,
    y: number,
    w: number,
    h: number,
    sumVal: number
  ) {
    if (items.length === 0 || w <= 1 || h <= 1) return;
    if (items.length === 1) {
      rects.push({ x, y, w, h, allocation: items[0] });
      return;
    }

    // Split into two balanced halves along the longer axis for clean architectural rectangles
    let halfSum = 0;
    let splitIdx = 1;
    const target = sumVal / 2;
    for (let i = 0; i < items.length - 1; i += 1) {
      halfSum += items[i].areaAcres;
      splitIdx = i + 1;
      if (halfSum >= target) break;
    }

    const first = items.slice(0, splitIdx);
    const second = items.slice(splitIdx);
    const firstRatio = halfSum / sumVal;

    if (w >= h) {
      const w1 = w * firstRatio;
      partition(first, x, y, w1, h, halfSum);
      partition(second, x + w1, y, w - w1, h, sumVal - halfSum);
    } else {
      const h1 = h * firstRatio;
      partition(first, x, y, w, h1, halfSum);
      partition(second, x, y + h1, w, h - h1, sumVal - halfSum);
    }
  }

  partition(valid, boxX, boxY, boxW, boxH, totalValue);
  return rects;
}
