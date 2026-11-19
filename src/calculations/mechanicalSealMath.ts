// MaschinenMeister - Mechanical Seal & O-Ring Sizing Engine
// Conforms to DIN EN 12756 (formerly DIN 24960, Form KU / Form NU) and DIN ISO 3601 / DIN 3771

export interface DinEn12756Dimension {
  d1: number;       // Shaft diameter (mm, tolerance h6)
  d3Max: number;    // Rotating head max outer diameter (mm)
  d6: number;       // Stationary seat casing clearance bore (mm)
  d7H8: number;     // Stationary seat outer / housing bore diameter (mm, tolerance H8)
  l1k: number;      // Total working installation length Form KU short incl. seat (mm)
  l1n: number;      // Total working installation length Form NU long incl. seat (mm)
  l3: number;       // Rotating unit working length without seat (mm)
  l4: number;       // Stationary seat thickness l2 / l4 (mm)
}

export type SealMediaType =
  | 'clean_water'
  | 'hot_water'
  | 'oil_fuel'
  | 'corrosive_chemical'
  | 'slurry_abrasive';

// Calibrated DIN EN 12756 (DIN 24960) Unbalanced Dimensions Matrix (Form KU / NU incl. G60 seat)
export const DIN_EN_12756_SEALS: Record<number, DinEn12756Dimension> = {
  10:  { d1: 10,  d3Max: 20,  d6: 17,  d7H8: 21,  l1k: 32.5, l1n: 36.0, l3: 24.5, l4: 8.0 },
  12:  { d1: 12,  d3Max: 22,  d6: 19,  d7H8: 23,  l1k: 32.5, l1n: 36.0, l3: 25.5, l4: 7.0 },
  14:  { d1: 14,  d3Max: 24,  d6: 21,  d7H8: 25,  l1k: 35.0, l1n: 36.0, l3: 28.0, l4: 7.0 },
  16:  { d1: 16,  d3Max: 26,  d6: 23,  d7H8: 27,  l1k: 35.0, l1n: 36.0, l3: 28.0, l4: 7.0 },
  18:  { d1: 18,  d3Max: 30,  d6: 27,  d7H8: 33,  l1k: 37.5, l1n: 40.0, l3: 27.5, l4: 10.0 },
  20:  { d1: 20,  d3Max: 32,  d6: 29,  d7H8: 35,  l1k: 37.5, l1n: 40.0, l3: 27.5, l4: 10.0 },
  22:  { d1: 22,  d3Max: 35,  d6: 31,  d7H8: 37,  l1k: 37.5, l1n: 40.0, l3: 27.5, l4: 10.0 },
  24:  { d1: 24,  d3Max: 38,  d6: 33,  d7H8: 39,  l1k: 40.0, l1n: 42.5, l3: 30.0, l4: 10.0 },
  25:  { d1: 25,  d3Max: 39,  d6: 34,  d7H8: 40,  l1k: 40.0, l1n: 42.5, l3: 30.0, l4: 10.0 },
  28:  { d1: 28,  d3Max: 42,  d6: 37,  d7H8: 43,  l1k: 42.5, l1n: 45.0, l3: 32.5, l4: 10.0 },
  30:  { d1: 30,  d3Max: 45,  d6: 39,  d7H8: 45,  l1k: 42.5, l1n: 45.0, l3: 32.5, l4: 10.0 },
  32:  { d1: 32,  d3Max: 48,  d6: 42,  d7H8: 48,  l1k: 42.5, l1n: 45.0, l3: 32.5, l4: 10.0 },
  33:  { d1: 33,  d3Max: 48,  d6: 42,  d7H8: 48,  l1k: 42.5, l1n: 45.0, l3: 32.5, l4: 10.0 },
  35:  { d1: 35,  d3Max: 52,  d6: 44,  d7H8: 50,  l1k: 42.5, l1n: 45.0, l3: 32.5, l4: 10.0 },
  38:  { d1: 38,  d3Max: 55,  d6: 49,  d7H8: 56,  l1k: 45.0, l1n: 47.5, l3: 34.0, l4: 11.0 },
  40:  { d1: 40,  d3Max: 58,  d6: 51,  d7H8: 58,  l1k: 45.0, l1n: 47.5, l3: 34.0, l4: 11.0 },
  43:  { d1: 43,  d3Max: 61,  d6: 54,  d7H8: 61,  l1k: 45.0, l1n: 47.5, l3: 34.0, l4: 11.0 },
  45:  { d1: 45,  d3Max: 63,  d6: 56,  d7H8: 63,  l1k: 45.0, l1n: 50.0, l3: 34.0, l4: 11.0 },
  48:  { d1: 48,  d3Max: 66,  d6: 59,  d7H8: 66,  l1k: 45.0, l1n: 50.0, l3: 34.0, l4: 11.0 },
  50:  { d1: 50,  d3Max: 68,  d6: 62,  d7H8: 70,  l1k: 47.5, l1n: 52.5, l3: 34.5, l4: 13.0 },
  55:  { d1: 55,  d3Max: 75,  d6: 67,  d7H8: 75,  l1k: 47.5, l1n: 52.5, l3: 34.5, l4: 13.0 },
  60:  { d1: 60,  d3Max: 80,  d6: 72,  d7H8: 80,  l1k: 50.0, l1n: 57.5, l3: 37.0, l4: 13.0 },
  65:  { d1: 65,  d3Max: 85,  d6: 77,  d7H8: 85,  l1k: 52.5, l1n: 60.0, l3: 39.5, l4: 13.0 },
  70:  { d1: 70,  d3Max: 92,  d6: 83,  d7H8: 92,  l1k: 52.5, l1n: 60.0, l3: 39.5, l4: 13.0 },
  75:  { d1: 75,  d3Max: 97,  d6: 88,  d7H8: 97,  l1k: 55.0, l1n: 62.5, l3: 41.0, l4: 14.0 },
  80:  { d1: 80,  d3Max: 105, d6: 95,  d7H8: 105, l1k: 55.0, l1n: 62.5, l3: 41.0, l4: 14.0 },
  85:  { d1: 85,  d3Max: 110, d6: 100, d7H8: 110, l1k: 55.0, l1n: 65.0, l3: 41.0, l4: 14.0 },
  90:  { d1: 90,  d3Max: 115, d6: 105, d7H8: 115, l1k: 60.0, l1n: 67.5, l3: 45.0, l4: 15.0 },
  95:  { d1: 95,  d3Max: 120, d6: 110, d7H8: 120, l1k: 60.0, l1n: 67.5, l3: 45.0, l4: 15.0 },
  100: { d1: 100, d3Max: 125, d6: 115, d7H8: 125, l1k: 60.0, l1n: 67.5, l3: 45.0, l4: 15.0 },
};

export interface ElastomerCompatibility {
  code: 'FKM' | 'EPDM' | 'NBR' | 'FFKM' | 'PTFE';
  dinLetter: 'V' | 'E' | 'P' | 'K' | 'T';
  tradeName: string;
  tradeNameEn: string;
  minTempC: number;
  maxTempC: number;
  suitableMedia: string[];
  unsuitableMedia: string[];
  recommendedApplications: string;
  recommendedApplicationsEn: string;
}

export const ELASTOMER_GUIDE: Record<string, ElastomerCompatibility> = {
  FKM: {
    code: 'FKM',
    dinLetter: 'V',
    tradeName: 'Viton® / Fluorkautschuk (FKM)',
    tradeNameEn: 'Viton® / Fluoroelastomer (FKM)',
    minTempC: -20,
    maxTempC: 200,
    suitableMedia: ['Mineralöle', 'Kraftstoffe', 'Synthetische Öle', 'Kohlenwasserstoffe', 'Säuren'],
    unsuitableMedia: ['Heißwasser über 120 °C', 'Dampf', 'Bremsflüssigkeiten auf Glykolbasis', 'Amine'],
    recommendedApplications: 'Standard für Mineralöle, Schmierstoffe, Kraftstoffe und viele Chemikalien.',
    recommendedApplicationsEn: 'Standard for mineral oils, lubricants, fuels, hydrocarbons, and process acids.',
  },
  EPDM: {
    code: 'EPDM',
    dinLetter: 'E',
    tradeName: 'Ethylen-Propylen-Dien-Kautschuk (EPDM)',
    tradeNameEn: 'Ethylene Propylene Diene Monomer (EPDM)',
    minTempC: -40,
    maxTempC: 150,
    suitableMedia: ['Heißwasser', 'Heizungsdampf bis 150 °C', 'Laugen', 'Glykol-Gemische', 'Trinkwasser'],
    unsuitableMedia: ['Mineralöle', 'Fette', 'Benzin', 'Kohlenwasserstoffe'],
    recommendedApplications: 'Kommunale Wasserwerke, KSB Etanorm Heißwasserpumpen, Fernwärme und Kälteanlagen.',
    recommendedApplicationsEn: 'Municipal waterworks, KSB Etanorm hot water pumps, district heating, and HVAC.',
  },
  NBR: {
    code: 'NBR',
    dinLetter: 'P',
    tradeName: 'Perbunan® / Nitrilkautschuk (NBR)',
    tradeNameEn: 'Buna-N / Nitrile Rubber (NBR)',
    minTempC: -30,
    maxTempC: 100,
    suitableMedia: ['Kaltwasser', 'Hydrauliköle', 'Schmierfette', 'Dieselöl'],
    unsuitableMedia: ['Ozon', 'Heißwasser über 80 °C', 'Starke Säuren', 'Aromaten'],
    recommendedApplications: 'Kostengünstiger Standard für Kaltwasser, Grauwasser und mineralische Hydrauliköle bis 70 °C.',
    recommendedApplicationsEn: 'Economical standard for cold water, greywater, and mineral hydraulic fluids up to 70 °C.',
  },
  FFKM: {
    code: 'FFKM',
    dinLetter: 'K',
    tradeName: 'Kalrez® / Perfluorkautschuk (FFKM)',
    tradeNameEn: 'Kalrez® / Perfluoroelastomer (FFKM)',
    minTempC: -15,
    maxTempC: 315,
    suitableMedia: ['Praktisch alle Chemikalien', 'Lösungsmittel', 'Starke Säuren & Laugen', 'Hochtemperaturdampf'],
    unsuitableMedia: ['Fluorierte Lösungsmittel (extrem selten)'],
    recommendedApplications: 'Hochkritische Chemie- und Raffineriepumpen, aggressive Prozessmedien und Lösungsmittel.',
    recommendedApplicationsEn: 'Critical chemical & refinery process pumps, aggressive solvents, and high-temp duties.',
  },
  PTFE: {
    code: 'PTFE',
    dinLetter: 'T',
    tradeName: 'Polytetrafluorethylen (PTFE)',
    tradeNameEn: 'Polytetrafluoroethylene (PTFE)',
    minTempC: -200,
    maxTempC: 260,
    suitableMedia: ['Universelle Beständigkeit gegen fast alle Säuren, Laugen und Lösungsmittel'],
    unsuitableMedia: ['Elementares Fluor', 'Geschmolzene Alkalimetalle'],
    recommendedApplications: 'Chemische Prozesspumpen, Lebensmittel- und Pharmaindustrie.',
    recommendedApplicationsEn: 'Chemical process pumps, food & beverage, and pharmaceutical systems.',
  },
};

export interface ORingGrooveCalc {
  cordDiameterD2: number;
  innerDiameterD1: number;
  grooveDepthRadialT: number;
  grooveWidthB: number;
  compressionPct: number;
  grooveFillPct: number;
  standardNorm: string;
}

/**
 * Calculates radial O-Ring groove sizing per DIN ISO 3601-2 / DIN 3771
 */
export function calculateORingGroove(shaftDiameterMm: number, cordDiameterMm: number): ORingGrooveCalc {
  const nominalCompression = cordDiameterMm <= 2.62 ? 22 : 18;
  const grooveDepth = Number((cordDiameterMm * (1 - nominalCompression / 100)).toFixed(2));
  const grooveWidth = Number((cordDiameterMm * 1.35).toFixed(2));
  const compressionPct = Number((((cordDiameterMm - grooveDepth) / cordDiameterMm) * 100).toFixed(1));

  const oringArea = Math.PI * (cordDiameterMm / 2) ** 2;
  const grooveArea = grooveDepth * grooveWidth;
  const grooveFillPct = Number(((oringArea / grooveArea) * 100).toFixed(1));

  return {
    cordDiameterD2: cordDiameterMm,
    innerDiameterD1: shaftDiameterMm,
    grooveDepthRadialT: grooveDepth,
    grooveWidthB: grooveWidth,
    compressionPct,
    grooveFillPct,
    standardNorm: 'DIN ISO 3601-2 / DIN 3771',
  };
}

export interface SealSelectionResult {
  shaftDiameterMm: number;
  dinDimensions: DinEn12756Dimension;
  form: 'Form KU (Kurz)' | 'Form NU (Lang)';
  burgmannEquivalent: string;
  johnCraneEquivalent: string;
  recommendedFacePair: string;
  recommendedFacePairEn: string;
  dinMaterialCode: string;
  dinMaterialAltNote: string;
  ksbGrundfosCode: string;
  elastomer: ElastomerCompatibility;
  oringGroove: ORingGrooveCalc;
  slidingVelocityMs2900Rpm: number;
  pvValue2900Rpm: number;
  maxPressureBar: number;
  pvLimitBarMS: number;
}

/**
 * Sizes a mechanical seal according to DIN EN 12756 (DIN 24960) and operating conditions
 */
export function selectMechanicalSeal(
  shaftDiameterMm: number,
  operatingTempC: number,
  operatingPressureBar: number,
  mediaType: SealMediaType
): SealSelectionResult {
  const standardSizes = Object.keys(DIN_EN_12756_SEALS).map(Number).sort((a, b) => a - b);
  const matchedSize = standardSizes.find((s) => s >= shaftDiameterMm) || 100;
  const din = DIN_EN_12756_SEALS[matchedSize];

  // Select elastomer based on media and temperature
  let elastomerCode: 'FKM' | 'EPDM' | 'NBR' | 'FFKM' = 'EPDM';
  if (mediaType === 'hot_water') {
    elastomerCode = 'EPDM';
  } else if (mediaType === 'oil_fuel') {
    elastomerCode = 'FKM';
  } else if (mediaType === 'corrosive_chemical') {
    elastomerCode = operatingTempC > 150 ? 'FFKM' : 'FKM';
  } else if (mediaType === 'slurry_abrasive') {
    elastomerCode = operatingTempC > 120 ? 'FKM' : 'EPDM';
  } else if (mediaType === 'clean_water') {
    elastomerCode = operatingTempC <= 70 ? 'NBR' : 'EPDM';
  }

  const elastomer = ELASTOMER_GUIDE[elastomerCode];

  // Face pairs & official DIN EN 12756 Section 5 five-character material code
  // [1. Rotating face][2. Stationary face][3. Elastomer][4. Spring][5. Metal hardware]
  let recommendedFacePair = 'SiC / SiC (Siliziumkarbid / Siliziumkarbid)';
  let recommendedFacePairEn = 'SiC / SiC (Silicon Carbide / Silicon Carbide)';
  let facePrefix = 'Q1Q1';
  let grundfosFace = 'HQQ';
  let dinMaterialAltNote = '';
  let pvLimitBarMS = 85;

  if (mediaType === 'clean_water' && operatingPressureBar <= 10) {
    recommendedFacePair = 'Kohlegraphit / SiC (Selbstschmierend, B/Q1)';
    recommendedFacePairEn = 'Carbon Graphite / SiC (Self-lubricating, B/Q1)';
    facePrefix = 'BQ1';
    grundfosFace = 'BQQ';
    pvLimitBarMS = 120;
  } else if (mediaType === 'hot_water') {
    recommendedFacePair = 'SiC / SiC (Siliziumkarbid / Siliziumkarbid)';
    recommendedFacePairEn = 'SiC / SiC (Silicon Carbide / Silicon Carbide)';
    facePrefix = 'Q1Q1';
    grundfosFace = 'HQQ';
    dinMaterialAltNote = operatingTempC > 90
      ? 'Empfehlung VDI 2035 (> 90 °C): BQ1EGG (Kohle/SiC gegen Trockenlauf)'
      : 'Heißwasser > 90 °C: BQ1EGG';
    pvLimitBarMS = operatingTempC > 90 ? 120 : 85;
  } else if (mediaType === 'slurry_abrasive') {
    recommendedFacePair = 'Wolframkarbid (TC) / Wolframkarbid (TC)';
    recommendedFacePairEn = 'Tungsten Carbide (TC) / Tungsten Carbide (TC)';
    facePrefix = 'U2U2';
    grundfosFace = 'DUU';
    pvLimitBarMS = 75;
  } else if (mediaType === 'corrosive_chemical') {
    facePrefix = 'Q1Q1';
    grundfosFace = 'HQQ';
    pvLimitBarMS = 85;
  }

  const dinMaterialCode = `${facePrefix}${elastomer.dinLetter}GG`;
  const altCodeSuffix = mediaType === 'hot_water' ? ` / BQQE-${matchedSize}` : '';
  const ksbGrundfosCode = `${dinMaterialCode} · ${grundfosFace}${elastomer.dinLetter}-${matchedSize}${altCodeSuffix}`;

  // OEM equivalents
  const burgmannEquivalent =
    matchedSize <= 45
      ? `EagleBurgmann MG1 / MG12 (${matchedSize} mm)`
      : `EagleBurgmann M7N / HJ92N (${matchedSize} mm)`;
  const johnCraneEquivalent =
    matchedSize <= 45
      ? `John Crane Typ 2100 (${matchedSize} mm)`
      : `John Crane Typ 58B (${matchedSize} mm)`;

  // O-Ring groove sizing per DIN ISO 3601
  const oringGroove = calculateORingGroove(matchedSize, matchedSize <= 25 ? 2.62 : 3.53);

  // Mean seal face velocity at standard 2-pole pump speed (2900 rpm)
  const meanDiameterMm = (din.d1 + din.d3Max) / 2;
  const slidingVelocityMs2900Rpm = Number(((Math.PI * meanDiameterMm * 2900) / 60000).toFixed(2));
  const pvValue2900Rpm = Number((operatingPressureBar * slidingVelocityMs2900Rpm).toFixed(1));

  return {
    shaftDiameterMm: matchedSize,
    dinDimensions: din,
    form: 'Form KU (Kurz)',
    burgmannEquivalent,
    johnCraneEquivalent,
    recommendedFacePair,
    recommendedFacePairEn,
    dinMaterialCode,
    dinMaterialAltNote,
    ksbGrundfosCode,
    elastomer,
    oringGroove,
    slidingVelocityMs2900Rpm,
    pvValue2900Rpm,
    maxPressureBar: 16,
    pvLimitBarMS,
  };
}
