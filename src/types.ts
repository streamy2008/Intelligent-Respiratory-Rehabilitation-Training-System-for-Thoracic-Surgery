export type SystemTab = 
  | 'patient_app' 
  | 'doctor_saas' 
  | 'device_simulator' 
  | 'clinical_pathways' 
  | 'ai_assistant' 
  | 'architecture_map';

export type ClinicalPhase = 'preop' | 'acute_postop' | 'home_recovery';

export type GamificationScene = 'dandelion' | 'balloon' | 'koi' | 'rhythm';

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: '男' | '女';
  bedNumber: string;
  surgeryType: string; // e.g., VATS左上肺叶切除术, 右下肺段切除术, 食管癌根治术
  cutLungRatio: number; // e.g., 20%
  clinicalPhase: ClinicalPhase;
  postOpDayText: string; // e.g., "术后第2天 (带引流管)"
  mip: number; // Maximum Inspiratory Pressure (cmH2O)
  mep: number; // Maximum Expiratory Pressure (cmH2O)
  predictedMip: number;
  predictedMep: number;
  baselineTidalVolume: number; // ml
  painVas: number; // 0-10
  chestTubeStatus: 'in_place_no_leak' | 'in_place_leak' | 'removed';
  targetInhaleResistance: number; // cmH2O
  targetExhaleResistance: number; // cmH2O
  prescriptionMode: 'inspiratory_rmt' | 'expiratory_rmt' | 'dual_rmt' | 'deep_inflation' | 'airway_clearance';
  complianceRate: number; // %
  activeAlertCount: number;
  avatarUrl?: string;
}

export interface DeviceStatus {
  bleConnected: boolean;
  bleSignalStrength: number; // dBm e.g. -65
  batteryPercent: number;
  curResistanceCmH2O: number; // 3 - 200
  targetResistanceCmH2O: number;
  dampingValveAngle: number; // 0-90°
  airwaySanitised: boolean;
  lastSanitisedTime: string;
  realtimePressure: number; // cmH2O
  realtimeFlow: number; // L/min
  noiseFilterCough: boolean;
  noiseFilterLeak: boolean;
  noiseFilterWaterDroplets: boolean;
  autoRmtActive: boolean;
  servoMotorStatus: 'normal' | 'calibrating' | 'overheat' | 'idle';
}

export interface TrainingSession {
  id: string;
  patientId: string;
  patientName: string;
  timestamp: string;
  mode: string;
  targetInhaleRes: number;
  targetExhaleRes: number;
  durationSec: number;
  completedSets: number;
  totalSets: number;
  volumeLiters: number;
  totalWorkJoules: number;
  peakInhalePressure: number;
  peakExhalePressure: number;
  prePainVas: number;
  postPainVas: number;
  coughSpikeFiltered: number;
  leakDropFiltered: number;
  complianceScore: number;
  gamificationScene: GamificationScene;
}

export interface SafetyAlert {
  id: string;
  patientId: string;
  patientName: string;
  severity: 'critical' | 'warning' | 'info';
  code: string;
  message: string;
  triggeredAt: string;
  resolved: boolean;
  actionSuggested: string;
}

export interface Prescription {
  id: string;
  patientId: string;
  patientName: string;
  phase: ClinicalPhase;
  inhaleResMin: number;
  inhaleResMax: number;
  exhaleResMin: number;
  exhaleResMax: number;
  setsPerDay: number;
  repsPerSet: number;
  restIntervalSec: number;
  audioGuidanceSpeed: 'slow' | 'normal' | 'fast';
  gamificationTheme: GamificationScene;
  specialInstructions: string;
}

export interface RealtimeWavePoint {
  time: number; // seconds
  rawPressure: number; // cmH2O before filter
  filteredPressure: number; // cmH2O after Auto RMT filter
  targetPressure: number;
  flowRate: number; // L/min
  phase: 'inhale' | 'hold' | 'exhale' | 'rest';
  isCoughNoise?: boolean;
  isLeakNoise?: boolean;
}
