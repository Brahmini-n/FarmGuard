export type PageId =
  | 'home'
  | 'dashboard'
  | 'soil'
  | 'rain'
  | 'security'
  | 'disease'
  | 'planner'
  | 'awareness'
  | 'about'
  | 'login'
  | 'register'
  | 'forgot-password'
  | 'profile'
  | 'admin';

export type SensorSourceMode = 'demo' | 'hardware';

export type SoilStatus = 'Dry' | 'Moderate' | 'Wet';

export type AnimalType =
  | 'Wild Boar'
  | 'Stray Cattle'
  | 'Nilgai / Deer'
  | 'Monkey'
  | 'Peacock';

export type AlertType = 'animal' | 'rain' | 'soil' | 'security';

export type AlertSeverity = 'normal' | 'warning' | 'danger';

export type DataOrigin = 'DEMO' | 'HARDWARE';

export interface AlertEvent {
  id: string;
  type: AlertType;
  title: string;
  description: string;
  timestamp: string; // ISO string
  acknowledged: boolean;
  source: DataOrigin;
  severity: AlertSeverity;
  animalType?: AnimalType;
  zone?: string;
}

export interface SensorSnapshot {
  moisturePct: number;
  rainDetected: boolean;
  rainRateMmHr: number;
  animalDetected: boolean;
  detectedAnimal: AnimalType | null;
  detectedZone: string | null;
  lastAnimalAt: string | null;
  lastRainAt: string | null;
  updatedAt: string;
  source: DataOrigin;
  hardwareConnected: boolean;
}

export type Language = 'en' | 'te' | 'hi';

export interface FarmGuardPersistedState {
  language?: Language;
  mode: SensorSourceMode;
  soundMuted: boolean;
  sensor: SensorSnapshot;
  alerts: AlertEvent[];
  selectedDemoAnimal: AnimalType;
  selectedDemoZone: string;
}

export interface AwarenessTopic {
  id: string;
  category:
    | 'Water Conservation'
    | 'Soil Health'
    | 'Crop Protection'
    | 'Rain Protection'
    | 'Sustainable Farming'
    | 'Smart Technology';
  title: string;
  summary: string;
  image: string;
  imageAlt: string;
  tips: string[];
  seasonNote: string;
}

export interface SoilCropGuide {
  crop: string;
  idealRange: string;
  criticalStage: string;
  tip: string;
}

export type DiseaseSeverity = 'None' | 'Low' | 'Medium' | 'High';

export interface CropDiseaseAnalysis {
  isRecognizableCrop: boolean;
  unclearReason: string;
  cropName: string;
  isHealthy: boolean;
  diseaseName: string;
  severity: DiseaseSeverity;
  confidencePct: number;
  summaryExplanation: string;
  symptoms: string[];
  immediateActions: string[];
  cropCare: string[];
  preventionMethods: string[];
  whenToContactExpert: string;
  disclaimer: string;
}

export interface DiseaseHistoryRecord {
  id: string;
  analyzedAt: string;
  thumbnailDataUrl: string;
  cropHint: string;
  analysis: CropDiseaseAnalysis;
}

export type UserRole = 'farmer' | 'admin';

export type AccountStatus = 'active' | 'suspended';

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  mobile: string;
  village: string;
  state: string;
  role: UserRole;
  accountStatus: AccountStatus;
  language: Language;
  createdAt: string;
  updatedAt: string;
}

export type ActivityAction =
  | 'REGISTER'
  | 'LOGIN'
  | 'LOGOUT'
  | 'PROFILE_UPDATE'
  | 'DISEASE_SCAN'
  | 'ALERT_CREATED'
  | 'FARM_PLAN_SAVED'
  | 'ACCOUNT_STATUS_CHANGE'
  | 'ROLE_CHANGE';

export interface SystemActivityEntry {
  id: string;
  actorUid: string;
  actorName: string;
  action: ActivityAction;
  detail: string;
  createdAt: string;
}

export interface AdminUserSummary {
  profile: UserProfile;
  farmState: {
    moisturePct: number;
    rainDetected: boolean;
    animalDetected: boolean;
    mode: SensorSourceMode;
    updatedAt: string;
  } | null;
  alertCount: number;
  unacknowledgedCount: number;
  reportCount: number;
}

export type ChatLanguage = 'en' | 'te';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  language: ChatLanguage;
  createdAt: string;
  followUps?: string[];
  suggestedPageIds?: PageId[];
}

export interface FarmChatContext {
  isAuthenticated: boolean;
  farmerName?: string;
  village?: string;
  state?: string;
  mode?: SensorSourceMode;
  sensor?: {
    moisturePct: number;
    soilStatus: SoilStatus;
    rainDetected: boolean;
    rainRateMmHr: number;
    animalDetected: boolean;
    detectedAnimal: string | null;
    detectedZone: string | null;
    source: DataOrigin;
    hardwareConnected: boolean;
    updatedAt: string;
  };
  recentAlerts?: {
    type: AlertType;
    title: string;
    severity: AlertSeverity;
    acknowledged: boolean;
    timestamp: string;
  }[];
  recentDiseaseReports?: {
    cropName: string;
    diseaseName: string;
    isHealthy: boolean;
    severity: DiseaseSeverity;
    confidencePct: number;
    analyzedAt: string;
    summaryExplanation: string;
  }[];
  recentFarmPlan?: {
    name: string;
    totalAreaDisplay: string;
    generatedBy: string;
    summary: string;
    updatedAt: string;
  } | null;
}

