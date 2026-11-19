// MaschinenMeister - ISO 1217 Annex C, DIN EN 286-1 / AD 2000 & BetrSichV Air Compressor & Receiver Math

export type CompressorType =
  | 'rotary_screw_oil_injected'
  | 'rotary_screw_oil_free'
  | 'reciprocating_piston'
  | 'vfd_screw';

export interface CompressorTypeData {
  type: CompressorType;
  name: string;
  nameEn: string;
  specificPowerKwPerM3m: number; // Spezifische Leistung in kW / (m³/min) bei 7,5 bar(ü)
  loadCyclesPerHourZ: number; // Zulässige Schalthäufigkeit / Lastwechsel z (1/h) nach VDMA / Kaeser
  description: string;
  descriptionEn: string;
}

export const COMPRESSOR_TYPES: Record<CompressorType, CompressorTypeData> = {
  rotary_screw_oil_injected: {
    type: 'rotary_screw_oil_injected',
    name: 'Öleingespritzter Schraubenkompressor (Kaeser Sigma, Boge, Atlas Copco)',
    nameEn: 'Oil-Injected Rotary Screw Compressor (Kaeser Sigma, Boge, Atlas Copco)',
    specificPowerKwPerM3m: 6.53,
    loadCyclesPerHourZ: 50,
    description:
      'Industrie-Standard im DACH-Maschinenbau (Volllast-/Leerlauf-Regelung gem. ISO 1217 Anhang C).',
    descriptionEn:
      'DACH industrial standard with load/idle control per ISO 1217 Annex C.',
  },
  vfd_screw: {
    type: 'vfd_screw',
    name: 'Drehzahlgeregelter Schraubenkompressor (FU / Frequenzumrichter)',
    nameEn: 'Variable Speed Drive Rotary Screw Compressor (VFD)',
    specificPowerKwPerM3m: 6.00,
    loadCyclesPerHourZ: 120,
    description:
      'Hocheffiziente Anpassung an variable Druckluftprofile (BAFA EEW Modul 1 / 4 förderfähig).',
    descriptionEn:
      'High-efficiency variable-speed drive matched to fluctuating air demand (BAFA eligible).',
  },
  rotary_screw_oil_free: {
    type: 'rotary_screw_oil_free',
    name: 'Ölfreier Schraubenkompressor (Klasse 0 nach ISO 8573-1)',
    nameEn: 'Oil-Free Rotary Screw Compressor (ISO 8573-1 Class 0)',
    specificPowerKwPerM3m: 7.24,
    loadCyclesPerHourZ: 45,
    description: 'Zweistufig verdichtend für Pharma-, Lebensmittel-, Elektronik- & Lackiertechnik.',
    descriptionEn: 'Two-stage dry screw for pharma, food, electronics, and cleanroom air.',
  },
  reciprocating_piston: {
    type: 'reciprocating_piston',
    name: 'Industrie-Kolbenkompressor (Aussetzbetrieb / Werkstatt)',
    nameEn: 'Industrial Reciprocating Piston Compressor (Intermittent Duty)',
    specificPowerKwPerM3m: 8.12,
    loadCyclesPerHourZ: 15,
    description: 'Direkt schaltender Aussetzbetrieb für Handwerksbetriebe (z_max ≈ 15 Schaltspiele/h).',
    descriptionEn: 'Direct start/stop workshop compressor (max ~15 motor starts/hr).',
  },
};

// Standard IEC motor frame ratings in kW (DIN EN 60034-1)
export const STANDARD_IEC_MOTORS_KW = [
  4, 5.5, 7.5, 11, 15, 18.5, 22, 30, 37, 45, 55, 75, 90, 110, 132, 160, 200, 250, 315, 400,
];

// Standard DIN EN 286-1 / AD 2000 vertical air receiver sizes (Liters)
export const DIN_EN_286_1_VESSEL_LITERS = [
  90, 150, 250, 350, 500, 750, 1000, 1500, 2000, 3000, 4000, 5000, 6000, 8000, 10000,
];

interface PipeDnStep {
  dn: number;
  inchesLabelDe: string;
  innerDiameterMm: number;
}

const DIN_PIPE_STEPS: PipeDnStep[] = [
  { dn: 15, inchesLabelDe: '1/2 Zoll', innerDiameterMm: 16.0 },
  { dn: 20, inchesLabelDe: '3/4 Zoll', innerDiameterMm: 21.6 },
  { dn: 25, inchesLabelDe: '1 Zoll', innerDiameterMm: 27.2 },
  { dn: 32, inchesLabelDe: '1 1/4 Zoll', innerDiameterMm: 35.9 },
  { dn: 40, inchesLabelDe: '1 1/2 Zoll', innerDiameterMm: 41.8 },
  { dn: 50, inchesLabelDe: '2 Zoll', innerDiameterMm: 53.0 },
  { dn: 65, inchesLabelDe: '2 1/2 Zoll', innerDiameterMm: 68.8 },
  { dn: 80, inchesLabelDe: '3 Zoll', innerDiameterMm: 80.8 },
  { dn: 100, inchesLabelDe: '4 Zoll', innerDiameterMm: 107.1 },
  { dn: 125, inchesLabelDe: '5 Zoll', innerDiameterMm: 131.7 },
];

export interface CompressorInputs {
  flowM3PerMin: number; // Effektive Liefermenge (FAD) in m³/min nach ISO 1217 Anhang C
  operatingPressureBar: number; // Überdruck bar(ü), e.g. 7.0, 7.5, 8.5, 10.0
  compressorType: CompressorType;
  annualOperatingHours: number; // e.g. 4000 h/a
  electricityTariffEurPerKwh: number; // Industriestromtarif (€/kWh), default 0.26
  allowablePressureDropBar: number; // Schaltspanne Δp (bar), default 1.0
  motorCyclesPerHourZ?: number; // Optionale Schalthäufigkeit z (1/h)
}

export type BetrSichvCategory = 'minor' | 'qualified_person' | 'zues';

export interface CompressorOutputs {
  flowM3PerMin: number;
  flowM3PerHour: number;
  flowLitersPerSec: number;
  operatingPressureBarGauge: number;
  operatingPressureBarAbs: number;
  specificPowerKwPerM3Min: number; // kW / (m³/min) nach ISO 1217
  shaftPowerKw: number; // Wellenleistung (kW)
  recommendedMotorKw: number; // IEC-Normmotor IE3/IE4 (kW)
  motorLoadingPercentage: number;
  calculatedReceiverLiters: number; // Rechnerisches V_B (L) nach VDMA
  receiverTankVolumeLiters: number; // Gewählter DIN-EN-286-1 Normbehälter (L)
  receiverDesignPressureBar: number; // Behälter-Nenndruck PS (11 bar oder 16 bar)
  loadCyclesPerHourZ: number;
  recommendedMainPipeDiaMm: number; // Nennweite DN
  recommendedMainPipeLabel: string; // e.g. "2 Zoll"
  pipeFlowVelocityMs: number; // Tatsächliche Strömungsgeschwindigkeit im DN-Rohr (m/s)
  annualElectricityConsumptionKwh: number;
  annualElectricityCostEur: number;
  heatRecoveryPotentialKw: number; // ~72% nutzbare thermische Leistung (kW)
  pressureVolumeProductBarLiters: number; // PS * V (bar·L)
  betrSichvCategory: BetrSichvCategory;
  betrSichvInspectionClass: string;
  iso1217StandardReference: string;
}

/**
 * Calculates compressed air plant parameters strictly in metric DACH units:
 * FAD (m³/min, m³/h, l/s) per ISO 1217 Annex C, IEC motor rating, VDMA/AD 2000 air receiver volume
 * snapped to DIN EN 286-1 standard tanks, BetrSichV (PS * V) inspection obligations, DN header velocity (< 6 m/s),
 * annual electricity costs (€/yr), and thermal heat recovery potential.
 */
export function calculateCompressor(
  inputs: CompressorInputs,
  lang: 'de' | 'en' = 'de'
): CompressorOutputs {
  const isDe = lang === 'de';
  const {
    flowM3PerMin = 4.25,
    operatingPressureBar = 7.5,
    compressorType = 'rotary_screw_oil_injected',
    annualOperatingHours = 4000,
    electricityTariffEurPerKwh = 0.26,
    allowablePressureDropBar = 1.0,
    motorCyclesPerHourZ,
  } = inputs;

  const safeFlowM3Min = Math.max(0.2, Number.isFinite(flowM3PerMin) ? flowM3PerMin : 4.25);
  const safePressureBar = Math.max(
    3.0,
    Number.isFinite(operatingPressureBar) ? operatingPressureBar : 7.5
  );
  const safeHours = Math.max(100, Number.isFinite(annualOperatingHours) ? annualOperatingHours : 4000);
  const safeTariff = Math.max(
    0.01,
    Number.isFinite(electricityTariffEurPerKwh) ? electricityTariffEurPerKwh : 0.26
  );

  const typeConfig = COMPRESSOR_TYPES[compressorType] || COMPRESSOR_TYPES.rotary_screw_oil_injected;

  // 1. Flow unit conversions (ISO 1217 Annex C Liefermenge)
  const roundedFlowM3Min = Number(safeFlowM3Min.toFixed(2));
  const flowM3PerHour = Math.round(roundedFlowM3Min * 60);
  const flowLitersPerSec = Number(((roundedFlowM3Min * 1000) / 60).toFixed(1));

  // 2. Gauge vs. Absolute Pressure
  const operatingPressureBarGauge = Number(safePressureBar.toFixed(1));
  const operatingPressureBarAbs = Number((safePressureBar + 1.0).toFixed(1));

  // 3. Specific Package Power [kW / (m³/min)] and Shaft Power [kW]
  // Thermodynamics rule: ~7% specific power delta per 1.0 bar around 7.5 bar(ü) baseline
  const pressureCorrectionFactor = 1 + (safePressureBar - 7.5) * 0.07;
  const specificPowerKwPerM3Min = Number(
    (typeConfig.specificPowerKwPerM3m * pressureCorrectionFactor).toFixed(2)
  );
  const shaftPowerKw = Number(
    (roundedFlowM3Min * typeConfig.specificPowerKwPerM3m * pressureCorrectionFactor).toFixed(1)
  );

  // 4. Recommended Standard IEC Electric Motor (DIN EN 60034-1)
  const requiredMotorCapacityKw = shaftPowerKw * 1.05;
  const recommendedMotorKw =
    STANDARD_IEC_MOTORS_KW.find((stdKw) => stdKw >= requiredMotorCapacityKw) ||
    STANDARD_IEC_MOTORS_KW[STANDARD_IEC_MOTORS_KW.length - 1];
  const motorLoadingPercentage = Number(((shaftPowerKw / recommendedMotorKw) * 100).toFixed(1));

  // 5. VDMA / Kaeser Receiver Vessel Sizing -> Snap to DIN EN 286-1 Vessel
  // V_B [L] = (Q_FAD [m³/min] * 60 * 0.25 * 1000) / (z_max [1/h] * delta_p [bar])
  const deltaP = Math.max(0.5, Number.isFinite(allowablePressureDropBar) ? allowablePressureDropBar : 1.0);
  const loadCyclesPerHourZ =
    motorCyclesPerHourZ && motorCyclesPerHourZ > 0
      ? motorCyclesPerHourZ
      : typeConfig.loadCyclesPerHourZ;

  const rawReceiverLiters = (roundedFlowM3Min * 60 * 0.25 * 1000) / (loadCyclesPerHourZ * deltaP);
  const calculatedReceiverLiters = Math.max(50, Math.round(rawReceiverLiters));
  const receiverTankVolumeLiters =
    DIN_EN_286_1_VESSEL_LITERS.find((v) => v >= calculatedReceiverLiters) ||
    Math.ceil(calculatedReceiverLiters / 1000) * 1000;

  // Standard DIN EN 286-1 receiver pressure class: 11 bar (up to 10 bar(ü)) or 16 bar above
  const receiverDesignPressureBar = safePressureBar <= 10.0 ? 11 : 16;

  // 6. BetrSichV Annex 2 Section 4 (Pressure-Volume Product PS * V)
  const pressureVolumeProductBarLiters = Math.round(
    receiverDesignPressureBar * receiverTankVolumeLiters
  );
  let betrSichvCategory: BetrSichvCategory = 'minor';
  let betrSichvInspectionClass = isDe
    ? 'Prüfung durch zur Prüfung befähigte Person (PS × V ≤ 200 bar·L)'
    : 'Inspection by Qualified Competent Person (PS × V ≤ 200 bar·L)';

  if (pressureVolumeProductBarLiters > 1000) {
    betrSichvCategory = 'zues';
    betrSichvInspectionClass = isDe
      ? 'ZÜS-Prüfpflicht nach BetrSichV (5 J. Innere / 10 J. Festigkeit)'
      : 'Mandatory ZÜS / TÜV Inspection per BetrSichV (5 yr Internal / 10 yr Hydrostatic)';
  } else if (pressureVolumeProductBarLiters > 200) {
    betrSichvCategory = 'qualified_person';
    betrSichvInspectionClass = isDe
      ? 'Wiederkehrende Prüfung durch befähigte Person (max. 10 Jahre)'
      : 'Periodic Inspection by Qualified Person (max. 10 yrs)';
  }

  // 7. Main Header Pipe Diameter Sizing (Velocity < 6.0 m/s)
  const qCompressedM3s = roundedFlowM3Min / 60 / (safePressureBar + 1.0);
  const minAreaM2 = qCompressedM3s / 6.0;
  const reqInnerDiaMm = Math.sqrt((4 * minAreaM2) / Math.PI) * 1000;

  const selectedPipe =
    DIN_PIPE_STEPS.find((step) => step.dn >= reqInnerDiaMm) ||
    DIN_PIPE_STEPS[DIN_PIPE_STEPS.length - 1];

  const pipeAreaM2 = Math.PI * Math.pow(selectedPipe.innerDiameterMm / 1000 / 2, 2);
  const pipeFlowVelocityMs = Number((qCompressedM3s / pipeAreaM2).toFixed(2));

  // 8. Annual Electricity Cost & Thermal Heat Recovery (~72% recoverable thermal energy)
  const annualElectricityConsumptionKwh = Math.round(shaftPowerKw * safeHours);
  const annualElectricityCostEur = Math.round(annualElectricityConsumptionKwh * safeTariff);
  const heatRecoveryPotentialKw = Number((shaftPowerKw * 0.72).toFixed(1));

  return {
    flowM3PerMin: roundedFlowM3Min,
    flowM3PerHour,
    flowLitersPerSec,
    operatingPressureBarGauge,
    operatingPressureBarAbs,
    specificPowerKwPerM3Min,
    shaftPowerKw,
    recommendedMotorKw,
    motorLoadingPercentage,
    calculatedReceiverLiters,
    receiverTankVolumeLiters,
    receiverDesignPressureBar,
    loadCyclesPerHourZ,
    recommendedMainPipeDiaMm: selectedPipe.dn,
    recommendedMainPipeLabel: selectedPipe.inchesLabelDe,
    pipeFlowVelocityMs,
    annualElectricityConsumptionKwh,
    annualElectricityCostEur,
    heatRecoveryPotentialKw,
    pressureVolumeProductBarLiters,
    betrSichvCategory,
    betrSichvInspectionClass,
    iso1217StandardReference: 'ISO 1217:2009 Anhang C / DIN EN 286-1 / AD 2000',
  };
}
