// MaschinenMeister - DIN EN 12620 / DIN EN 13242 Crusher Throughput, Bond Power & Wear Math

export type CrusherType = 'jaw' | 'cone' | 'impact_hsi';

export interface RockMaterialProfile {
  name: string;
  hardness: 'Soft' | 'Medium' | 'Hard' | 'Very Hard / Abrasive';
  bulkDensity: number; // t/m³ (loose / Schüttdichte ρ_b)
  solidDensity: number; // t/m³ (Festdichte)
  workIndexKwhPerTon: number; // Bond Work Index (W_i) in kWh/t
  abrasivenessIndex: number; // Abrasivitäts-Index A_i (g/t nach NF P18-579)
  estimatedManganeseLinerHours: number; // Standzeit Brechbacken / Schlagleisten (h)
  dinNorm?: string;
}

export const ROCK_MATERIALS: Record<string, RockMaterialProfile> = {
  bauschutt_beton: {
    name: 'Bauschutt RC-Beton (DIN EN 12620 Betonzuschlag)',
    hardness: 'Medium',
    bulkDensity: 1.45,
    solidDensity: 2.40,
    workIndexKwhPerTon: 9.8,
    abrasivenessIndex: 0.12,
    estimatedManganeseLinerHours: 850,
    dinNorm: 'DIN EN 12620 / DIN 4226-100',
  },
  asphalt_recycling: {
    name: 'Asphaltgranulat / Straßenaufbruch (DIN EN 13242)',
    hardness: 'Soft',
    bulkDensity: 1.40,
    solidDensity: 2.35,
    workIndexKwhPerTon: 8.5,
    abrasivenessIndex: 0.08,
    estimatedManganeseLinerHours: 1100,
    dinNorm: 'DIN EN 13242',
  },
  limestone: {
    name: 'Kalkstein / Jura-Kalk (Mitteldeutschland / Schwäbische Alb)',
    hardness: 'Medium',
    bulkDensity: 1.55,
    solidDensity: 2.65,
    workIndexKwhPerTon: 11.5,
    abrasivenessIndex: 0.03,
    estimatedManganeseLinerHours: 1200,
    dinNorm: 'DIN EN 12620',
  },
  granite: {
    name: 'Granit (Bayerischer Wald / Fichtelgebirge)',
    hardness: 'Hard',
    bulkDensity: 1.65,
    solidDensity: 2.75,
    workIndexKwhPerTon: 14.8,
    abrasivenessIndex: 0.35,
    estimatedManganeseLinerHours: 450,
    dinNorm: 'DIN EN 12620',
  },
  basalt_gabbro: {
    name: 'Basalt / Diabas (Eifel / Westerwald & Gabbro)',
    hardness: 'Very Hard / Abrasive',
    bulkDensity: 1.75,
    solidDensity: 2.95,
    workIndexKwhPerTon: 18.2,
    abrasivenessIndex: 0.45,
    estimatedManganeseLinerHours: 320,
    dinNorm: 'DIN EN 13043',
  },
  river_gravel: {
    name: 'Flusskies / Rundkorn Quarz (Oberrhein / Donau)',
    hardness: 'Very Hard / Abrasive',
    bulkDensity: 1.65,
    solidDensity: 2.70,
    workIndexKwhPerTon: 16.0,
    abrasivenessIndex: 0.40,
    estimatedManganeseLinerHours: 350,
    dinNorm: 'DIN EN 12620',
  },
  dolomite: {
    name: 'Dolomitstein (Frankenalb / Harz)',
    hardness: 'Medium',
    bulkDensity: 1.58,
    solidDensity: 2.70,
    workIndexKwhPerTon: 12.2,
    abrasivenessIndex: 0.05,
    estimatedManganeseLinerHours: 950,
    dinNorm: 'DIN EN 12620',
  },
};

export interface EuropeanOemPreset {
  id: string;
  manufacturer: string;
  model: string;
  type: CrusherType;
  inletWidthMm: number;
  inletLengthMm: number;
  typicalCssMm: number;
  enginePowerKw: number;
  application: string;
}

export const EUROPEAN_OEM_PRESETS: EuropeanOemPreset[] = [
  {
    id: 'kleemann_mc110r',
    manufacturer: 'Kleemann (Wirtgen Group)',
    model: 'MOBICAT MC 110(i) R EVO2',
    type: 'jaw',
    inletWidthMm: 1100,
    inletLengthMm: 700,
    typicalCssMm: 70,
    enginePowerKw: 240,
    application: 'Primär-Backenbrecher für Naturstein & Bauschutt-Recycling',
  },
  {
    id: 'kleemann_mr130i',
    manufacturer: 'Kleemann (Wirtgen Group)',
    model: 'MOBIREX MR 130(i) EVO2',
    type: 'impact_hsi',
    inletWidthMm: 1300,
    inletLengthMm: 900,
    typicalCssMm: 45,
    enginePowerKw: 370,
    application: 'Hochleistungs-Prallbrecher für RC-Beton, Asphalt & Kalkstein',
  },
  {
    id: 'hazemag_hpi',
    manufacturer: 'HAZEMAG',
    model: 'HPI Primär-Prallbrecher',
    type: 'impact_hsi',
    inletWidthMm: 1400,
    inletLengthMm: 1000,
    typicalCssMm: 50,
    enginePowerKw: 400,
    application: 'Stationäre Zement- & Großrecycling-Aufbereitung',
  },
  {
    id: 'metso_c106',
    manufacturer: 'Metso Outotec',
    model: 'Nordberg C106 Backenbrecher',
    type: 'jaw',
    inletWidthMm: 1060,
    inletLengthMm: 700,
    typicalCssMm: 65,
    enginePowerKw: 110,
    application: 'Schwerer Hartgesteinsabbau (Granit, Basalt)',
  },
  {
    id: 'keestrack_b4',
    manufacturer: 'Keestrack',
    model: 'B4 Backenbrecher (ehem. Apollo)',
    type: 'jaw',
    inletWidthMm: 1100,
    inletLengthMm: 730,
    typicalCssMm: 60,
    enginePowerKw: 210,
    application: 'Kompakte mobile Bauschutt- & Steinbruch-Aufbereitung',
  },
];

export interface CrusherCalculationInputs {
  crusherType: CrusherType;
  feedOpeningWidthMm: number; // e.g. 1000 mm (Brechmaulbreite B)
  feedOpeningLengthMm: number; // e.g. 800 mm (Einlaufweite / Brechmaulweite)
  closedSideSettingMm: number; // CSS in mm (Engste Brechspaltweite, z. B. 35 mm)
  rockMaterial: string;
  moistureContentPct: number; // Materialfeuchte (z. B. 2 %)
  operatingHoursPerDay: number; // Betriebsstunden pro Tag
}

export interface CrusherCalculationOutputs {
  capacityTph: number; // Durchsatz in Tonnen pro Stunde (t/h)
  dailyOutputTons: number; // Tagesleistung (t/Tag)
  bondNetPowerKw: number; // Reine Bond-Brechleistung P_netto (kW)
  motorPowerKw: number; // Empfohlener IEC-Normmotor inkl. +19 % Reserve (kW)
  topProductSizeMm: number; // 80-%-Durchgangskorn P_80 (mm)
  feedSizeMaxMm: number; // Maximales Aufgabegut-Kantenmaß F_max (mm)
  feed80SizeMm: number; // 80-%-Aufgabekorn F_80 (mm)
  estimatedLinerLifeHours: number; // Standzeit Brechbacken / Schlagleisten (h)
  linerReplacementIntervalDays: number; // Standzeit in Betriebstagen
  specificEnergyKwhPerTon: number; // Spezifischer Energiebedarf W nach Bond (kWh/t)
  dinClassification?: string;
}

const IEC_STANDARD_MOTOR_STEPS_KW = [
  15, 18.5, 22, 30, 37, 45, 55, 75, 90, 110, 132, 160, 200, 250, 315, 355, 400, 500, 630,
];

/**
 * Calculates throughput (t/h), 80% passing product size (P_80), specific Bond comminution
 * work (kWh/t), net Bond shaft power (kW), IEC IE3/IE4 motor rating (+19% surge reserve),
 * and GX120MnCr18-2 wear liner life.
 */
export function calculateCrusherCapacity(
  inputs: CrusherCalculationInputs
): CrusherCalculationOutputs {
  const {
    crusherType,
    feedOpeningWidthMm = 1000,
    feedOpeningLengthMm = 800,
    closedSideSettingMm = 35,
    rockMaterial = 'basalt_gabbro',
    moistureContentPct = 2,
    operatingHoursPerDay = 10,
  } = inputs;

  const safeWidthMm = Math.max(200, Number.isFinite(feedOpeningWidthMm) ? feedOpeningWidthMm : 1000);
  const safeLengthMm = Math.max(150, Number.isFinite(feedOpeningLengthMm) ? feedOpeningLengthMm : 800);
  const safeCssMm = Math.max(5, Number.isFinite(closedSideSettingMm) ? closedSideSettingMm : 35);
  const safeMoisturePct = Math.max(0, Number.isFinite(moistureContentPct) ? moistureContentPct : 0);
  const safeHours = Math.max(1, Number.isFinite(operatingHoursPerDay) ? operatingHoursPerDay : 10);

  const rock =
    ROCK_MATERIALS[rockMaterial] || ROCK_MATERIALS.basalt_gabbro || ROCK_MATERIALS.bauschutt_beton;

  // Max allowable feed lump size F_max is 82% of inlet length (Brechmaulweite)
  const feedSizeMaxMm = Math.round(safeLengthMm * 0.82);
  // Characteristic 80% feed lump size F_80 ≈ 0.80 × F_max
  const feed80SizeMm = Math.round(feedSizeMaxMm * 0.8);

  // 1. Capacity Factor based on Crusher Architecture
  let kType = 0.0078;
  let topSizeRatio = 1.5; // P_80 / CSS ratio (~53 mm at 35 mm CSS for jaw crushers)

  if (crusherType === 'jaw') {
    kType = 0.0078;
    topSizeRatio = 1.5;
  } else if (crusherType === 'cone') {
    kType = 0.0095;
    topSizeRatio = 1.15;
  } else if (crusherType === 'impact_hsi') {
    kType = 0.0110;
    topSizeRatio = 1.25;
  }

  // Moisture derating: above 3% moisture causes packing and bridging in the crushing chamber
  let moistureFactor = 1.0;
  if (safeMoisturePct > 3) {
    moistureFactor = Math.max(0.65, 1 - (safeMoisturePct - 3) * 0.07);
  }

  // Material hardness & density corrections relative to limestone baseline (W_i = 11.5 kWh/t, rho = 1.6 t/m³)
  const hardnessFactor = Math.max(0.65, Math.pow(11.5 / rock.workIndexKwhPerTon, 0.4));
  const densityRatio = rock.bulkDensity / 1.6;

  // Volumetric Throughput Q (t/h)
  const rawTph =
    kType *
    safeCssMm *
    safeWidthMm *
    densityRatio *
    hardnessFactor *
    moistureFactor;

  const capacityTph = Math.max(10, Math.round(rawTph));
  const dailyOutputTons = Math.round(capacityTph * safeHours);

  // 80% Passing Product Size (P_80 in mm)
  const topProductSizeMm = Math.max(5, Math.round(safeCssMm * topSizeRatio));

  // Bond's Third Theory of Comminution: W = 10 * W_i * (1 / sqrt(P80_um) - 1 / sqrt(F80_um))
  const p80Um = Math.max(1000, topProductSizeMm * 1000);
  const f80Um = Math.max(2000, feedSizeMaxMm * 0.8 * 1000);
  const invSqrtDiff = Math.max(0.0004, 1 / Math.sqrt(p80Um) - 1 / Math.sqrt(f80Um));
  const rawSpecificEnergyKwhPerTon = 10 * rock.workIndexKwhPerTon * invSqrtDiff;

  const specificEnergyKwhPerTon = Number(rawSpecificEnergyKwhPerTon.toFixed(2));
  const rawBondNetPowerKw = capacityTph * rawSpecificEnergyKwhPerTon;
  const bondNetPowerKw = Number(rawBondNetPowerKw.toFixed(1));

  // IEC Standard Motor Rating with +19% mechanical / surge load reserve (e.g. 134.3 kW * 1.19 = 159.8 -> 160 kW)
  const rawMotorKw = rawBondNetPowerKw * 1.19;
  const motorPowerKw =
    IEC_STANDARD_MOTOR_STEPS_KW.find((s) => s >= rawMotorKw) || Math.ceil(rawMotorKw / 50) * 50;

  // Manganese wear liner life (GX120MnCr18-2 / Mn18Cr2 per DIN EN 10283)
  const estimatedLinerLifeHours = rock.estimatedManganeseLinerHours;
  const linerReplacementIntervalDays = Math.round(estimatedLinerLifeHours / safeHours);

  return {
    capacityTph,
    dailyOutputTons,
    bondNetPowerKw,
    motorPowerKw,
    topProductSizeMm,
    feedSizeMaxMm,
    feed80SizeMm,
    estimatedLinerLifeHours,
    linerReplacementIntervalDays,
    specificEnergyKwhPerTon,
    dinClassification: rock.dinNorm || 'DIN EN 12620 / DIN EN 13242',
  };
}
