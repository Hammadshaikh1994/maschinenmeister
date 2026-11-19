// MaschinenMeister - DIN ISO 8528 / DIN 6280 / BBK KRITIS Generator Sizing Engine
import { GeneratorCalculationInputs, GeneratorCalculationOutputs } from '../types';

export const MOTOR_START_MULTIPLIERS: Record<
  GeneratorCalculationInputs['startMethod'],
  { name: string; nameEn: string; inrushRatio: number; description: string; descriptionEn: string }
> = {
  dol: {
    name: 'Direktanlauf (DOL)',
    nameEn: 'Direct-On-Line (DOL)',
    inrushRatio: 6.0,
    description: 'Höchster Einschaltstrom (6,0–7,0× Nennstrom gem. DIN EN 60034)',
    descriptionEn: 'Highest locked-rotor surge (6.0–7.0× rated current per IEC 60034)',
  },
  star_delta: {
    name: 'Stern-Dreieck-Anlauf (Y-Δ)',
    nameEn: 'Star-Delta (Y-Δ)',
    inrushRatio: 3.0,
    description: 'Klassischer Industrie-Anlauf mit 1/3 Anlaufmoment (3,0× Nennstrom IA/IN)',
    descriptionEn: 'Classic industrial reduced-voltage start (3.0× rated current IA/IN)',
  },
  soft_starter: {
    name: 'Sanftanlasser (Softstarter)',
    nameEn: 'Electronic Soft Starter',
    inrushRatio: 2.2,
    description: 'Rampengesteuerter Einschaltstrom (2,0–2,5× Nennstrom IA/IN)',
    descriptionEn: 'Phase-angle ramped starting current (2.0–2.5× rated current)',
  },
  vfd: {
    name: 'Frequenzumrichter (FU)',
    nameEn: 'Variable Frequency Drive (VFD)',
    inrushRatio: 1.2,
    description: 'Kontrollierte Beschleunigung ohne Netzstromspitzen (1,2–1,5× Nennstrom)',
    descriptionEn: 'Controlled frequency ramp with minimal inrush surge (1.2–1.5×)',
  },
};

const AWSV_TANK_STEPS = [
  500, 1000, 1500, 2000, 3000, 4000, 5000, 6000, 8000, 10000, 12000, 15000, 20000, 25000, 30000,
];

/**
 * Selects the next standard double-walled AwSV diesel storage tank capacity in liters.
 */
export function getRecommendedAwsvTankLiters(requiredLiters: number): number {
  const safeVolume = Math.max(0, requiredLiters);
  return AWSV_TANK_STEPS.find((cap) => cap >= safeVolume) || Math.ceil(safeVolume / 5000) * 5000;
}

export function calculateGeneratorDutyPoint(
  inputs: GeneratorCalculationInputs,
  lang: 'de' | 'en' = 'de'
): GeneratorCalculationOutputs {
  const isDe = lang === 'de';
  const {
    runningKw,
    powerFactor = 0.8,
    largestMotorKw,
    startMethod,
    ambientTempC,
    altitudeMeters,
    loadProfile,
  } = inputs;

  // 1. Running kVA (Wirkleistung zu Scheinleistung nach DIN 40110)
  const pf = Math.max(0.6, Math.min(1.0, powerFactor));
  const runningKva = runningKw / pf;

  // 2. Largest IEC Motor Inrush Surge (Anlaufspitze größter Elektromotor in kW)
  // Typical 4-pole IE3 induction motor: eta ≈ 0.94, cos phi ≈ 0.84 -> S_motor = P_mech / (0.94 * 0.84)
  const motorRatedKva = Math.max(0, largestMotorKw) / (0.94 * 0.84);
  const inrushMultiplier = MOTOR_START_MULTIPLIERS[startMethod]?.inrushRatio || 3.0;
  const startingKvaInrush = motorRatedKva * inrushMultiplier;

  // DIN ISO 8528-5 Ausführungsklasse G2 (Standard Industrie):
  // Zulässiger dynamischer Spannungseinbruch <= 15-20%
  const startingSizingKva = startingKvaInrush / 1.85;

  // 3. Environmental De-Rating per DIN ISO 8528-1 / DIN ISO 3046-1
  // Formel: S_netto = S_PRP * [1 - 0,03 * ((T - 40)/5) - 0,035 * ((H - 1000)/500)]
  let tempDeratePct = 0;
  if (ambientTempC > 40) {
    tempDeratePct = ((ambientTempC - 40) / 5) * 3.0;
  }
  const temperatureDerateFactor = Math.max(0.7, 1 - tempDeratePct / 100);

  let altDeratePct = 0;
  if (altitudeMeters > 1000) {
    altDeratePct = ((altitudeMeters - 1000) / 500) * 3.5;
  }
  const altitudeDerateFactor = Math.max(0.7, 1 - altDeratePct / 100);

  const totalDerateFactor = temperatureDerateFactor * altitudeDerateFactor;

  // 4. Required Base Capacity
  // Auslegung deckt Dauerlast (inkl. +20% Reserve nach DIN ISO 8528 PRP) sowie Motoranlaufspitze
  const baseRunningTarget = (runningKva * 1.2) / totalDerateFactor;
  const baseStartingTarget = (runningKva + startingSizingKva) / totalDerateFactor;
  const rawPrimeKva = Math.max(baseRunningTarget, baseStartingTarget);

  // Standard Commercial Generator kVA Ratings in DACH (MTU, Deutz, MAN, Scania, Perkins)
  const standardKvaRatings = [
    15, 20, 30, 45, 60, 80, 100, 125, 150, 175, 200, 250, 300, 350, 400, 500, 600, 750, 800, 1000,
    1250, 1500, 2000, 2500, 3000,
  ];

  let recommendedPrimeKva =
    standardKvaRatings.find((r) => r >= rawPrimeKva) || Math.ceil(rawPrimeKva / 50) * 50;

  if (loadProfile === 'standby_emergency') {
    recommendedPrimeKva = Math.round(recommendedPrimeKva * 0.9);
  }

  const recommendedStandbyKva = Math.round(recommendedPrimeKva * 1.1);
  const recommendedKw = Math.round(recommendedPrimeKva * pf);

  // 5. Diesel Fuel Consumption (l/h) — specific consumption ~205-215 g/kWh @ rho = 0.84 kg/L
  const ratedEngineKw = recommendedPrimeKva * pf;
  const fuelConsumption100Pct = Number((ratedEngineKw * 0.245).toFixed(1));
  const fuelConsumption75Pct = Number((ratedEngineKw * 0.75 * 0.255).toFixed(1));
  const fuelConsumption50Pct = Number((ratedEngineKw * 0.5 * 0.27).toFixed(1));

  // 6. BBK & BSI KRITIS 72-Hour Autonomy Fuel Storage (75% rated load)
  const kritis72hFuelStorageLiters = Math.round(72 * fuelConsumption75Pct);
  const recommendedAwsvTankLiters = getRecommendedAwsvTankLiters(kritis72hFuelStorageLiters);

  let suggestedEngineSize = isDe
    ? '4-Zylinder Reihendiesel Saugmotor / Turbo (z. B. Deutz D2.9 / Hatz)'
    : '4-Cylinder Inline Naturally Aspirated / Turbo Diesel (e.g. Deutz D2.9 / Hatz)';
  if (recommendedPrimeKva >= 80 && recommendedPrimeKva < 250) {
    suggestedEngineSize = isDe
      ? '6-Zylinder Reihendiesel Common-Rail (z. B. Deutz TCD 6.1 / MAN D0836 / Cummins B6.7)'
      : '6-Cylinder Inline Common-Rail Diesel (e.g. Deutz TCD 6.1 / MAN D0836 / Cummins B6.7)';
  } else if (recommendedPrimeKva >= 250 && recommendedPrimeKva < 700) {
    suggestedEngineSize = isDe
      ? 'Schwerlast 6-Zylinder oder V8 Industrie-Diesel (z. B. MAN D2676 / MTU 6R1600 / SCANIA DC09)'
      : 'Heavy-Duty 6-Cylinder or V8 Industrial Diesel (e.g. MAN D2676 / MTU 6R1600 / SCANIA DC09)';
  } else if (recommendedPrimeKva >= 700) {
    suggestedEngineSize = isDe
      ? 'V12 / V16 Großdiesel-Aggregat (z. B. MTU 12V2000 / 16V4000 / Caterpillar 3516)'
      : 'V12 / V16 Heavy Industrial Genset (e.g. MTU 12V2000 / 16V4000 / Caterpillar 3516)';
  }

  return {
    runningKva: Number(runningKva.toFixed(1)),
    startingKvaInrush: Number(startingKvaInrush.toFixed(1)),
    temperatureDerateFactor: Number(temperatureDerateFactor.toFixed(2)),
    altitudeDerateFactor: Number(altitudeDerateFactor.toFixed(2)),
    totalDerateFactor: Number(totalDerateFactor.toFixed(2)),
    recommendedPrimeKva,
    recommendedStandbyKva,
    recommendedKw,
    fuelConsumption50Pct,
    fuelConsumption75Pct,
    fuelConsumption100Pct,
    suggestedEngineSize,
    kritis72hFuelStorageLiters,
    recommendedAwsvTankLiters,
    iso8528ExecutionClass: isDe
      ? 'DIN ISO 8528-5 Ausführungsklasse G2 (Standard) / G3 (KRITIS RZ)'
      : 'DIN ISO 8528-5 Performance Class G2 (Standard) / G3 (KRITIS Data Centers)',
    bsiKritisComplianceNote: isDe
      ? `BBK / BSI KRITIS 72h konform: ${kritis72hFuelStorageLiters.toLocaleString('de-DE')} Liter Mindest-Tankvolumen (${recommendedAwsvTankLiters.toLocaleString('de-DE')} L AwSV-Tank doppelwandig).`
      : `BBK / BSI KRITIS 72h Compliant: ${kritis72hFuelStorageLiters.toLocaleString('en-US')} Liters minimum storage (${recommendedAwsvTankLiters.toLocaleString('en-US')} L double-walled tank).`,
  };
}
