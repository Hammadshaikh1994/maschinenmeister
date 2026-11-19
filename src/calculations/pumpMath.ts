// MaschinenMeister - DIN EN ISO 9906 / Darcy-Weisbach & Colebrook-White Pump Math
import { PumpCalculationInputs, PumpCalculationOutputs } from '../types';

export const PIPE_ROUGHNESS_DIN: Record<
  PumpCalculationInputs['pipeMaterial'],
  { name: string; kMm: number; dinNorm: string; cFactor: number }
> = {
  carbon_steel: {
    name: 'DIN EN 10220 Stahlrohr nahtlos (k = 0,045 mm)',
    kMm: 0.045,
    dinNorm: 'DIN EN 10220 / 10255',
    cFactor: 120,
  },
  stainless_steel: {
    name: 'DIN EN 10217-7 Edelstahl 1.4301 / 1.4404 (k = 0,015 mm)',
    kMm: 0.015,
    dinNorm: 'DIN EN 10217-7',
    cFactor: 140,
  },
  pvc_hdpe: {
    name: 'DIN 8062 PE-HD / PVC-U Kunststoffrohr (k = 0,007 mm)',
    kMm: 0.007,
    dinNorm: 'DIN 8062 / DIN EN 12201',
    cFactor: 150,
  },
  ductile_iron: {
    name: 'DIN EN 545 Duktiles Gussrohr m. Zementmörtel (k = 0,03 mm)',
    kMm: 0.03,
    dinNorm: 'DIN EN 545',
    cFactor: 130,
  },
  cast_iron_old: {
    name: 'Grauguss alt / verkrustete Bestandsleitung (k = 1,0 mm)',
    kMm: 1.0,
    dinNorm: 'DIN EN 10220 Bestand',
    cFactor: 100,
  },
};

// Backward compatibility export
export const PIPE_ROUGHNESS_C: Record<
  PumpCalculationInputs['pipeMaterial'],
  { name: string; cFactor: number; epsilonMm: number }
> = {
  pvc_hdpe: { name: 'DIN 8062 PE-HD / PVC-U (k = 0,007 mm)', cFactor: 150, epsilonMm: 0.007 },
  carbon_steel: { name: 'DIN EN 10220 Stahlrohr (k = 0,045 mm)', cFactor: 120, epsilonMm: 0.045 },
  ductile_iron: { name: 'DIN EN 545 Gussrohr (k = 0,03 mm)', cFactor: 130, epsilonMm: 0.03 },
  stainless_steel: { name: 'DIN EN 10217-7 Edelstahl (k = 0,015 mm)', cFactor: 140, epsilonMm: 0.015 },
  cast_iron_old: { name: 'Grauguss alt (k = 1,0 mm)', cFactor: 100, epsilonMm: 1.0 },
};

// Zeta (ζ) minor loss coefficients per VDI-Wärmeatlas / DIN standards
export const FITTING_K_FACTORS = {
  elbow90: 0.3,
  gateValve: 0.2,
  checkValve: 2.0,
  footValveStrainer: 3.5,
};

const IEC_STANDARD_MOTOR_KW = [
  0.37, 0.55, 0.75, 1.1, 1.5, 2.2, 3.0, 4.0, 5.5, 7.5, 11, 15, 18.5, 22, 30, 37,
  45, 55, 75, 90, 110, 132, 160, 200, 250, 315, 355, 400,
];

/** Returns the next IEC 60034 standard three-phase motor frame power >= requiredKw. */
export function getNextIecStandardMotorKw(requiredKw: number): number {
  const match = IEC_STANDARD_MOTOR_KW.find((kw) => kw >= requiredKw);
  return match ?? Math.ceil(requiredKw / 50) * 50;
}

/** Maps internal pipe diameter (mm) to the closest DIN EN ISO 6708 nominal size (DN). */
export function getDinNominalPipeLabel(diameterMm: number, isDe: boolean): string {
  const dnTable: Array<{ maxDia: number; dn: string; inchDe: string; inchEn: string }> = [
    { maxDia: 18, dn: 'DN 15', inchDe: '½ Zoll', inchEn: '1/2"' },
    { maxDia: 24, dn: 'DN 20', inchDe: '¾ Zoll', inchEn: '3/4"' },
    { maxDia: 31, dn: 'DN 25', inchDe: '1 Zoll', inchEn: '1"' },
    { maxDia: 39, dn: 'DN 32', inchDe: '1¼ Zoll', inchEn: '1-1/4"' },
    { maxDia: 46, dn: 'DN 40', inchDe: '1½ Zoll', inchEn: '1-1/2"' },
    { maxDia: 60, dn: 'DN 50', inchDe: '2 Zoll', inchEn: '2"' },
    { maxDia: 72, dn: 'DN 65', inchDe: '2½ Zoll', inchEn: '2-1/2"' },
    { maxDia: 88, dn: 'DN 80', inchDe: '3 Zoll', inchEn: '3"' },
    { maxDia: 114, dn: 'DN 100', inchDe: '4 Zoll', inchEn: '4"' },
    { maxDia: 139, dn: 'DN 125', inchDe: '5 Zoll', inchEn: '5"' },
    { maxDia: 168, dn: 'DN 150', inchDe: '6 Zoll', inchEn: '6"' },
    { maxDia: 219, dn: 'DN 200', inchDe: '8 Zoll', inchEn: '8"' },
    { maxDia: 273, dn: 'DN 250', inchDe: '10 Zoll', inchEn: '10"' },
  ];
  const entry = dnTable.find((row) => diameterMm <= row.maxDia) ?? {
    dn: 'DN 300+',
    inchDe: '12 Zoll+',
    inchEn: '12"+',
  };
  return isDe
    ? `Nennweite: ${entry.dn} (${entry.inchDe}) · DIN EN ISO 6708`
    : `Nominal Size: ${entry.dn} (${entry.inchEn}) · DIN EN ISO 6708`;
}

/**
 * Solves the Colebrook-White equation iteratively for the Darcy-Weisbach friction factor f:
 * 1 / sqrt(f) = -2 * log10( (k / (3.7 * D)) + (2.51 / (Re * sqrt(f))) )
 * Kinematic viscosity of water at 20°C: nu = 1.004 x 10^-6 m^2/s
 */
export function solveColebrookWhite(kMm: number, dMm: number, reynolds: number): number {
  if (reynolds < 2300) {
    // Laminar regime: Hagen-Poiseuille formula
    return Math.max(0.008, 64 / Math.max(1, reynolds));
  }

  const k_over_d = kMm / dMm;
  // Haaland equation provides a high-precision initial seed
  const haaland = -1.8 * Math.log10(Math.pow(k_over_d / 3.7, 1.11) + 6.9 / reynolds);
  let f = Math.pow(1 / haaland, 2);

  // 5 iterations of Colebrook-White fixed-point solver
  for (let i = 0; i < 5; i++) {
    const sqrtF = Math.sqrt(f);
    const arg = k_over_d / 3.7 + 2.51 / (reynolds * sqrtF);
    if (arg <= 0) break;
    const invSqrt = -2 * Math.log10(arg);
    f = Math.pow(1 / invSqrt, 2);
  }

  return Math.min(0.09, Math.max(0.008, f));
}

export function calculatePumpDutyPoint(inputs: PumpCalculationInputs): PumpCalculationOutputs {
  const {
    flowRate, // m3/h
    staticSuctionHead, // m
    staticDischargeElevation, // m
    pipeLength, // m
    pipeInternalDiameter, // mm
    pipeMaterial,
    elbows90Count,
    gateValvesCount,
    checkValvesCount,
    strainerFootValveCount,
    pumpEfficiency = 70,
  } = inputs;

  const g = 9.80665; // m/s^2 (Standard gravitational acceleration DIN 1305)
  const rho = 998.2; // kg/m^3 (Water density at 20°C per DIN 1306)
  const nu = 1.004e-6; // m^2/s (Kinematic viscosity of water at 20°C)

  // 1. Convert Units
  const Q_m3_s = Math.max(0.0001, flowRate / 3600); // m^3/s
  const D_m = Math.max(0.01, pipeInternalDiameter / 1000); // meters
  const D_mm = Math.max(10, pipeInternalDiameter); // millimeters
  const A_m2 = (Math.PI * Math.pow(D_m, 2)) / 4; // Area in m^2

  // 2. Velocity
  const velocity = Q_m3_s / A_m2; // m/s
  // VDI 2056 / DIN 1988 guidelines: 0.6 m/s - 2.5 m/s
  const velocityWarning = velocity > 2.5 || velocity < 0.6;

  // 3. Static Head (Discharge - Suction)
  const staticHead = staticDischargeElevation - staticSuctionHead;

  // 4. Darcy-Weisbach & Colebrook-White Pipe Friction Head Loss
  const reynoldsNumber = (velocity * D_m) / nu;
  const kRoughnessMm = PIPE_ROUGHNESS_DIN[pipeMaterial]?.kMm || 0.05;
  const darcyFrictionFactor = solveColebrookWhite(kRoughnessMm, D_mm, reynoldsNumber);

  // h_f = f * (L / D) * (v^2 / (2 * g))
  const frictionHeadLoss =
    darcyFrictionFactor * (pipeLength / D_m) * (Math.pow(velocity, 2) / (2 * g));

  // 5. Minor Loss in Fittings: h_m = sum(K) * (v^2 / (2 * g))
  const totalK =
    elbows90Count * FITTING_K_FACTORS.elbow90 +
    gateValvesCount * FITTING_K_FACTORS.gateValve +
    checkValvesCount * FITTING_K_FACTORS.checkValve +
    strainerFootValveCount * FITTING_K_FACTORS.footValveStrainer;

  const velocityHead = Math.pow(velocity, 2) / (2 * g);
  const fittingsHeadLoss = totalK * velocityHead;

  // 6. Total Dynamic Head (TDH / Gesamtförderhöhe H)
  const totalDynamicHeadMeters = Math.max(0.1, staticHead + frictionHeadLoss + fittingsHeadLoss);
  const totalDynamicHeadFeet = totalDynamicHeadMeters * 3.28084;
  // Discharge differential pressure Δp [bar] = (ρ * g * H) / 100,000
  const pressureBar = (rho * g * totalDynamicHeadMeters) / 100000;

  // 7. Power Calculations & DIN EN ISO 9906:2012 Acceptance Grade 2B
  // Hydraulic Power (kW) = (rho * g * Q_m3_s * H_m) / 1000
  const hydraulicPowerKw = (rho * g * Q_m3_s * totalDynamicHeadMeters) / 1000;

  // Shaft Brake Power (kW) = P_hyd / eta_pump
  const pumpEffDecimal = Math.max(0.2, pumpEfficiency / 100);
  const shaftBhpKw = hydraulicPowerKw / pumpEffDecimal;

  // DIN EN ISO 9906:2012 Grade 2B allows +8% power tolerance.
  // Standard German workshop practice applies 15% safety reserve to cover motor heating and grid fluctuations.
  const recommendedMotorKw = shaftBhpKw * 1.15;
  const recommendedMotorHp = recommendedMotorKw * 1.34102; // kW to HP
  const iecMotorKw = getNextIecStandardMotorKw(recommendedMotorKw);

  // Flow rate unit conversions
  const flowGpm = flowRate * 4.40287;
  const flowLitersPerSec = flowRate / 3.6;
  const flowLitersPerMin = (flowRate * 1000) / 60;

  return {
    staticHead: Number(staticHead.toFixed(2)),
    velocity: Number(velocity.toFixed(2)),
    velocityWarning,
    frictionHeadLoss: Number(frictionHeadLoss.toFixed(2)),
    fittingsHeadLoss: Number(fittingsHeadLoss.toFixed(2)),
    totalDynamicHeadMeters: Number(totalDynamicHeadMeters.toFixed(2)),
    totalDynamicHeadFeet: Number(totalDynamicHeadFeet.toFixed(2)),
    pressureBar: Number(pressureBar.toFixed(2)),
    hydraulicPowerKw: Number(hydraulicPowerKw.toFixed(2)),
    shaftBhpKw: Number(shaftBhpKw.toFixed(2)),
    recommendedMotorKw: Number(recommendedMotorKw.toFixed(2)),
    recommendedMotorHp: Number(recommendedMotorHp.toFixed(2)),
    iecMotorKw,
    flowGpm: Number(flowGpm.toFixed(1)),
    flowLitersPerSec: Number(flowLitersPerSec.toFixed(2)),
    flowLitersPerMin: Math.round(flowLitersPerMin),
    reynoldsNumber: Math.round(reynoldsNumber),
    darcyFrictionFactor: Number(darcyFrictionFactor.toFixed(4)),
    iso9906ToleranceGrade: 'DIN EN ISO 9906:2012 Klasse 2B (±5% Q, ±3% H, +8% P)',
  };
}
