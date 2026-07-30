import { Patient, ClinicalPhase } from '../types';

/**
 * Auto RMT Adaptive Resistance Algorithm & Smart Sensor Filtering Engine
 */

export interface FilteringResult {
  filteredPressure: number;
  filteredFlow: number;
  detectedCough: boolean;
  detectedLeak: boolean;
  detectedWaterDroplet: boolean;
  warningNote?: string;
}

/**
 * Smart Noise Filtering Engine
 * Filters cough spikes (>140cmH2O brief impulse), air leaks (abrupt flow drop), and water condensation noise
 */
export function processSensorNoise(
  rawPressure: number,
  rawFlow: number,
  prevFilteredPressure: number,
  options: { filterCough: boolean; filterLeak: boolean; filterWater: boolean }
): FilteringResult {
  let filteredPressure = rawPressure;
  let filteredFlow = rawFlow;
  let detectedCough = false;
  let detectedLeak = false;
  let detectedWaterDroplet = false;
  let warningNote = undefined;

  // 1. Cough Spike Detection (Sharp pressure spike > 120 cmH2O with brief duration)
  if (options.filterCough && Math.abs(rawPressure) > 110) {
    detectedCough = true;
    // Suppress peak to safe threshold while logging cough event
    filteredPressure = prevFilteredPressure * 0.7 + (rawPressure > 0 ? 30 : -30) * 0.3;
    warningNote = '智能滤除咳嗽尖峰 (过滤 >110cmH2O 瞬态冲击)';
  }

  // 2. Air Leak Detection (Flow sudden drop to near 0 while pressure maintained or negative)
  if (options.filterLeak && Math.abs(rawPressure) > 15 && Math.abs(rawFlow) < 1.5) {
    detectedLeak = true;
    filteredFlow = Math.max(rawFlow, 5); // smoothed baseline
    warningNote = '监测到气道微漏气 (智能补偿流速数据)';
  }

  // 3. Condensation Water Droplet Noise (High frequency oscillation)
  if (options.filterWater && Math.abs(rawPressure - prevFilteredPressure) > 25 && Math.abs(rawPressure) < 80) {
    detectedWaterDroplet = true;
    // Apply EMA low-pass filter
    filteredPressure = prevFilteredPressure * 0.8 + rawPressure * 0.2;
    warningNote = '消除冷凝水微抖动波形噪声';
  }

  return {
    filteredPressure: Math.round(filteredPressure * 10) / 10,
    filteredFlow: Math.round(filteredFlow * 10) / 10,
    detectedCough,
    detectedLeak,
    detectedWaterDroplet,
    warningNote,
  };
}

/**
 * Predicts Baseline Normal MIP and MEP for Thoracic Surgery Patients
 * Based on Age, Gender, and Cut Lung Volume Ratio
 */
export function calculatePredictedMipMep(age: number, gender: '男' | '女', cutLungRatio: number = 0) {
  // Standard clinical reference baseline formulas
  let baseMip = gender === '男' ? 120 - 0.41 * age : 90 - 0.35 * age;
  let baseMep = gender === '男' ? 140 - 0.5 * age : 100 - 0.4 * age;

  // Adjust for lung resection volume
  const lungFactor = 1 - (cutLungRatio / 100) * 0.35;
  const predictedMip = Math.round(baseMip * lungFactor);
  const predictedMep = Math.round(baseMep * lungFactor);

  return { predictedMip, predictedMep };
}

/**
 * Auto RMT Adaptive Resistance Curve Logic
 * Dynamically scales resistance based on patient phase, pain score (VAS), and actual MIP/MEP
 */
export function calculateAdaptiveResistance(patient: Patient) {
  const { clinicalPhase, painVas, mip, mep } = patient;

  let inhaleRes = 15;
  let exhaleRes = 12;

  switch (clinicalPhase) {
    case 'preop':
      // Pre-op high capacity training (50-60% of MIP/MEP)
      inhaleRes = Math.round(mip * 0.55);
      exhaleRes = Math.round(mep * 0.50);
      break;

    case 'acute_postop':
      // Acute post-op (Chest tube in place): Gentle protective low pressure (15-25% of MIP, capped at 20 cmH2O)
      inhaleRes = Math.min(20, Math.max(5, Math.round(mip * 0.25)));
      exhaleRes = Math.min(18, Math.max(5, Math.round(mep * 0.20)));

      // Reduce further if patient has severe wound pain
      if (painVas >= 5) {
        inhaleRes = Math.max(5, Math.round(inhaleRes * 0.7));
        exhaleRes = Math.max(5, Math.round(exhaleRes * 0.7));
      }
      break;

    case 'home_recovery':
      // Home recovery phase (40-60% of MIP/MEP, progressive loading up to 150 cmH2O)
      inhaleRes = Math.min(150, Math.max(20, Math.round(mip * 0.60)));
      exhaleRes = Math.min(140, Math.max(15, Math.round(mep * 0.50)));
      break;
  }

  // Servo motor damping valve angle (0 = fully open/min resistance, 90 = max resistance)
  const valveAngle = Math.min(90, Math.round((inhaleRes / 200) * 90));

  return {
    targetInhaleRes: Math.max(3, Math.min(200, inhaleRes)),
    targetExhaleRes: Math.max(3, Math.min(200, exhaleRes)),
    valveAngle,
  };
}

/**
 * Calculates Work of Breathing (Joules) & Tidal Volume (Liters)
 */
export function calculateBreathingWorkAndVolume(
  avgPressureCmH2O: number,
  flowLmin: number,
  durationSec: number
) {
  // Pressure in Pa = cmH2O * 98.0665
  // Volume in m^3 = (L/min / 60) * durationSec / 1000
  const pressurePa = Math.abs(avgPressureCmH2O) * 98.0665;
  const volumeM3 = ((flowLmin / 60) * durationSec) / 1000;
  const workJoules = Math.round(pressurePa * volumeM3 * 10) / 10;
  const volumeLiters = Math.round(((flowLmin / 60) * durationSec) * 10) / 10;

  return { workJoules, volumeLiters };
}
