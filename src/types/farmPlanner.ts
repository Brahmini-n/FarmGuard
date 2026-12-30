export type LandUnit = 'acres' | 'cents' | 'hectares' | 'sqft';

export type LandShape = 'rectangle' | 'square' | 'irregular';

export type WaterSource = 'borewell' | 'canal' | 'rainwater' | 'pond' | 'none';

export type SoilCategory = 'red' | 'black' | 'sandy' | 'clay' | 'unknown';

export type LabourAvailability = 'family' | 'small_team' | 'hired_regular';

export type FarmActivityKey =
  | 'crops'
  | 'dairy'
  | 'goat'
  | 'poultry'
  | 'fish'
  | 'orchard'
  | 'vegetables'
  | 'vermicompost'
  | 'agroforestry'
  | 'beekeeping';

export type FarmZoneKey = FarmActivityKey | 'infrastructure';

export type FarmGoal =
  | 'max_income'
  | 'sustainable'
  | 'low_investment'
  | 'family_income'
  | 'mixed';

export type SuitabilityLevel = 'Recommended' | 'Conditional' | 'Limited by resources';

export interface FarmPlannerInput {
  totalArea: number;
  unit: LandUnit;
  shape: LandShape;
  lengthFt?: number | null;
  widthFt?: number | null;
  village: string;
  district: string;
  state: string;
  waterSource: WaterSource;
  soilType: SoilCategory;
  budgetInr: number;
  labour: LabourAvailability;
  cropChoices: string[];
  activities: FarmActivityKey[];
  goal: FarmGoal;
}

export interface FarmZoneAllocation {
  key: FarmZoneKey;
  label: string;
  areaAcres: number;
  percentage: number;
  suitability: SuitabilityLevel;
  whySelected: string;
  spaceNotes: string;
  waterRequirement: string;
  infrastructure: string;
  maintenance: string;
  benefits: string[];
  risks: string[];
  estimatedCostInr: string;
  color: string;
}

export interface FarmSynergy {
  from: string;
  to: string;
  title: string;
  explanation: string;
}

export interface FarmPlanResult {
  planTitle: string;
  summary: string;
  totalAreaAcres: number;
  totalAreaDisplay: string;
  feasibilityNotes: string[];
  allocations: FarmZoneAllocation[];
  synergies: FarmSynergy[];
  layoutNotes: string;
  nextSteps: string[];
  disclaimer: string;
  generatedBy: 'gemini-ai' | 'rule-based';
}

export interface SavedFarmPlan {
  id: string;
  ownerId: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  input: FarmPlannerInput;
  result: FarmPlanResult;
}
