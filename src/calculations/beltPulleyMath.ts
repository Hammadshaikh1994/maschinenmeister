// MaschinenMeister - Belt Pulley Ratio & V-Belt Sizing Engine
// Conforms to DIN 7753 Part 1 (Narrow V-Belts SPZ, SPA, SPB, SPC), DIN 2215 (Classical), DIN 2211 (Sheaves) & ISO 4184

export type BeltSectionType = 'SPZ' | 'SPA' | 'SPB' | 'SPC' | 'A' | 'B' | 'C' | 'D';

export interface BeltSectionData {
  section: BeltSectionType;
  normRef: string;
  topWidthMm: number;
  heightMm: number;
  minPulleyDiameterMm: number;
  nominalPowerPerBeltKw: number; // typical rated capacity @ 15–20 m/s
  descriptionDe: string;
  descriptionEn: string;
}

export const BELT_SECTIONS: Record<BeltSectionType, BeltSectionData> = {
  SPZ: {
    section: 'SPZ',
    normRef: 'DIN 7753',
    topWidthMm: 9.7,
    heightMm: 8,
    minPulleyDiameterMm: 63,
    nominalPowerPerBeltKw: 3.5,
    descriptionDe: 'Schmalkeilriemen SPZ nach DIN 7753 (Lüfter, kleinere Pumpen)',
    descriptionEn: 'Narrow V-Belt SPZ per DIN 7753 (Blowers, Light Pumps)',
  },
  SPA: {
    section: 'SPA',
    normRef: 'DIN 7753',
    topWidthMm: 12.7,
    heightMm: 10,
    minPulleyDiameterMm: 90,
    nominalPowerPerBeltKw: 6.8,
    descriptionDe: 'Schmalkeilriemen SPA nach DIN 7753 (Industriepumpen, Werkzeugmaschinen)',
    descriptionEn: 'Narrow V-Belt SPA per DIN 7753 (Industrial Pumps, Machine Tools)',
  },
  SPB: {
    section: 'SPB',
    normRef: 'DIN 7753',
    topWidthMm: 16.3,
    heightMm: 13,
    minPulleyDiameterMm: 140,
    nominalPowerPerBeltKw: 14.5,
    descriptionDe: 'Schmalkeilriemen SPB nach DIN 7753 (Hochlast-Lüfter, Kompressoren, Pumpen)',
    descriptionEn: 'Narrow V-Belt SPB per DIN 7753 (Heavy Blowers, Compressors, Pumps)',
  },
  SPC: {
    section: 'SPC',
    normRef: 'DIN 7753',
    topWidthMm: 22,
    heightMm: 18,
    minPulleyDiameterMm: 224,
    nominalPowerPerBeltKw: 28.0,
    descriptionDe: 'Schmalkeilriemen SPC nach DIN 7753 (Steinbrecher, Mühlen, Schwerantriebe)',
    descriptionEn: 'Narrow V-Belt SPC per DIN 7753 (Crushers, Mills, Heavy Quarry Drives)',
  },
  A: {
    section: 'A',
    normRef: 'DIN 2215',
    topWidthMm: 13,
    heightMm: 8,
    minPulleyDiameterMm: 71,
    nominalPowerPerBeltKw: 2.8,
    descriptionDe: 'Klassischer Keilriemen A / 13 nach DIN 2215 (Bestandsanlagen)',
    descriptionEn: 'Classical V-Belt A / 13 per DIN 2215 (General Machinery)',
  },
  B: {
    section: 'B',
    normRef: 'DIN 2215',
    topWidthMm: 17,
    heightMm: 11,
    minPulleyDiameterMm: 112,
    nominalPowerPerBeltKw: 6.0,
    descriptionDe: 'Klassischer Keilriemen B / 17 nach DIN 2215 (Kompressoren, Pumpen)',
    descriptionEn: 'Classical V-Belt B / 17 per DIN 2215 (Compressors, Pumps)',
  },
  C: {
    section: 'C',
    normRef: 'DIN 2215',
    topWidthMm: 22,
    heightMm: 14,
    minPulleyDiameterMm: 200,
    nominalPowerPerBeltKw: 15.0,
    descriptionDe: 'Klassischer Keilriemen C / 22 nach DIN 2215 (Schwere Industrieantriebe)',
    descriptionEn: 'Classical V-Belt C / 22 per DIN 2215 (Heavy Industrial Drives)',
  },
  D: {
    section: 'D',
    normRef: 'DIN 2215',
    topWidthMm: 32,
    heightMm: 19,
    minPulleyDiameterMm: 355,
    nominalPowerPerBeltKw: 35.0,
    descriptionDe: 'Klassischer Keilriemen D / 32 nach DIN 2215 (Schwere Stoßlasten)',
    descriptionEn: 'Classical V-Belt D / 32 per DIN 2215 (Severe Shock Loads)',
  },
};

// Standard datum/pitch lengths Ld (Lw) in mm per DIN 7753 / DIN 2215 / ISO 4184 (R40 series)
export const STANDARD_PITCH_LENGTHS_MM = [
  800, 850, 900, 950, 1000, 1060, 1120, 1180, 1250, 1320, 1400, 1500, 1600, 1700,
  1800, 1900, 2000, 2120, 2240, 2360, 2500, 2650, 2800, 3000, 3150, 3350, 3550,
  3750, 4000, 4250, 4500, 4750, 5000, 5300, 5600, 6000, 6300,
];

/**
 * Estimates standard DIN 2211 Taper-Lock bushing designation by belt profile and pitch diameter
 */
export function getTaperBushingForPulley(
  section: BeltSectionType,
  pitchDiameterMm: number
): string {
  if (section === 'SPZ' || section === 'A') {
    if (pitchDiameterMm <= 100) return 'TB 1108';
    if (pitchDiameterMm <= 140) return 'TB 1610';
    if (pitchDiameterMm <= 250) return 'TB 2012';
    return 'TB 2517';
  }
  if (section === 'SPA') {
    if (pitchDiameterMm <= 118) return 'TB 1610';
    if (pitchDiameterMm <= 180) return 'TB 2012';
    if (pitchDiameterMm <= 315) return 'TB 2517';
    return 'TB 3020';
  }
  if (section === 'SPB' || section === 'B') {
    if (pitchDiameterMm <= 140) return 'TB 2012';
    if (pitchDiameterMm <= 236) return 'TB 2517';
    if (pitchDiameterMm <= 400) return 'TB 3020';
    return 'TB 3535';
  }
  // SPC / C / D heavy sections
  if (pitchDiameterMm <= 250) return 'TB 3020';
  if (pitchDiameterMm <= 450) return 'TB 3535';
  return 'TB 4040';
}

export interface BeltPulleyInputs {
  driverDiameterMm: number;   // dw1 (motor sheave pitch diameter, mm)
  driverRpm: number;          // n1 (motor speed, min^-1)
  drivenDiameterMm: number;   // dw2 (driven machine sheave pitch diameter, mm)
  centerDistanceMm: number;   // a (nominal shaft center distance, mm)
  motorPowerKw: number;       // P (motor rated power, kW)
  beltSection: BeltSectionType;
  serviceFactor: number;      // c2 (application operating factor, 1.1 to 1.8)
}

export interface BeltPulleyOutputs {
  drivenRpm: number;
  speedRatio: number;
  theoreticalPitchLengthMm: number;
  closestStandardLengthMm: number;
  closestStandardBeltCode: string;
  adjustedCenterDistanceMm: number;
  beltSpeedMps: number;
  wrapAngleDeg: number;
  arcCorrectionFactor: number;
  designPowerKw: number;
  recommendedBeltCount: number;
  minCenterDistanceMm: number;
  maxCenterDistanceMm: number;
  driverTaperBushing: string;
  drivenTaperBushing: string;
  isSmallPulleyWarning: boolean;
  isVelocityWarning: boolean;
  isWrapAngleWarning: boolean;
  warnings: string[];
}

export function calculateBeltPulley(
  inputs: BeltPulleyInputs,
  lang: 'de' | 'en' = 'de'
): BeltPulleyOutputs {
  const isDe = lang === 'de';
  const {
    driverDiameterMm = 160,
    driverRpm = 1450,
    drivenDiameterMm = 315,
    centerDistanceMm = 750,
    motorPowerKw = 22,
    beltSection = 'SPB',
    serviceFactor = 1.3,
  } = inputs;

  const D1 = Math.max(20, driverDiameterMm);
  const D2 = Math.max(20, drivenDiameterMm);
  const N1 = Math.max(1, driverRpm);
  const aNom = Math.max(10, centerDistanceMm);
  const sectionData = BELT_SECTIONS[beltSection] || BELT_SECTIONS.SPB;

  // 1. Speed ratio i = dw2 / dw1 and driven RPM n2 = n1 * (dw1 / dw2)
  const exactRatio = D2 / D1;
  const speedRatio = Number(exactRatio.toFixed(2));
  const drivenRpm = Number(((N1 * D1) / D2).toFixed(1));

  // 2. Pitch line belt velocity v = (pi * dw1 * n1) / 60.000 (m/s)
  const beltSpeedMps = Number(((Math.PI * D1 * N1) / 60000).toFixed(2));

  // 3. Theoretical datum/pitch length Ld per DIN 7753 / DIN 2215
  // Ld = 2 * a + (pi / 2) * (dw1 + dw2) + (dw2 - dw1)^2 / (4 * a)
  const theoreticalPitchLengthMm = Number(
    (2 * aNom + (Math.PI / 2) * (D1 + D2) + Math.pow(D2 - D1, 2) / (4 * aNom)).toFixed(1)
  );

  // 4. Closest standard ISO 4184 R40 pitch length
  let closestLength = STANDARD_PITCH_LENGTHS_MM[0];
  let minDiff = Number.POSITIVE_INFINITY;
  for (const stdLen of STANDARD_PITCH_LENGTHS_MM) {
    const diff = Math.abs(stdLen - theoreticalPitchLengthMm);
    if (diff < minDiff) {
      minDiff = diff;
      closestLength = stdLen;
    }
  }

  // Exact corrected center distance a_korr for chosen standard length Ld per DIN 7753:
  // p = 0.25 * Ld - (pi / 8) * (dw1 + dw2); a_korr = p + sqrt(p^2 - (dw2 - dw1)^2 / 8)
  const pVal = 0.25 * closestLength - (Math.PI / 8) * (D1 + D2);
  const discriminant = Math.max(0, pVal * pVal - Math.pow(D2 - D1, 2) / 8);
  const adjustedCenterDistanceExact = Math.max(
    Math.abs(D2 - D1) / 2 + 5,
    pVal + Math.sqrt(discriminant)
  );
  const adjustedCenterDistanceMm = Number(adjustedCenterDistanceExact.toFixed(1));

  // 5. Exact wrap angle alpha_1 on smaller pulley (at corrected center distance a_korr)
  // alpha_1 = 2 * arccos(|dw2 - dw1| / (2 * a_korr))
  const cosHalfDiff = Math.min(
    0.999,
    Math.abs(D2 - D1) / (2 * adjustedCenterDistanceExact)
  );
  const wrapAngleDeg = Number(
    Math.max(60, ((2 * Math.acos(cosHalfDiff)) * 180) / Math.PI).toFixed(1)
  );

  // Arc correction factor c1 (~1.0 at 180 deg, ~0.96 at 168 deg, ~0.82 at 120 deg)
  const arcCorrectionFactor = Number(
    Math.max(0.6, Math.min(1.0, 1.0 - (180 - wrapAngleDeg) * 0.003)).toFixed(2)
  );

  // 6. Design power PB = P * c2 & required belt count z
  const designPowerKw = Number((motorPowerKw * serviceFactor).toFixed(1));
  const velocityFactor = Math.min(1.2, Math.max(0.6, beltSpeedMps / 18));
  const effectiveBeltCapacityKw = Math.max(
    0.5,
    sectionData.nominalPowerPerBeltKw * velocityFactor * arcCorrectionFactor
  );
  const recommendedBeltCount = Math.max(1, Math.ceil(designPowerKw / effectiveBeltCapacityKw));

  // 7. Recommended center distance boundaries per DIN 7753
  const minCenterDistanceMm = Number((0.55 * (D1 + D2) + sectionData.heightMm).toFixed(0));
  const maxCenterDistanceMm = Number((2 * (D1 + D2)).toFixed(0));

  // 8. DIN 2211 Taper-Lock bushings
  const driverTaperBushing = getTaperBushingForPulley(beltSection, D1);
  const drivenTaperBushing = getTaperBushingForPulley(beltSection, D2);

  // 9. Engineering warnings
  const warnings: string[] = [];
  const minSheave = Math.min(D1, D2);
  const isSmallPulleyWarning = minSheave < sectionData.minPulleyDiameterMm;
  if (isSmallPulleyWarning) {
    warnings.push(
      isDe
        ? `SCHEIBENDURCHMESSER ZU KLEIN: Der Wirkdurchmesser (${minSheave} mm) unterschreitet das Mindestmaß (${sectionData.minPulleyDiameterMm} mm) für Profil ${beltSection} nach ${sectionData.normRef}. Übermäßige Biegewalkarbeit zerstört den Riemen.`
        : `SMALL SHEAVE WARNING: Pitch diameter (${minSheave} mm) is below DIN minimum (${sectionData.minPulleyDiameterMm} mm) for ${beltSection} section.`
    );
  }

  const isVelocityWarning = beltSpeedMps > 35 || beltSpeedMps < 5;
  if (beltSpeedMps > 35) {
    warnings.push(
      isDe
        ? `KRITISCHE GESCHWINDIGKEIT (> 35 m/s): Riemengeschwindigkeit beträgt ${beltSpeedMps.toFixed(2).replace('.', ',')} m/s. Grenzwert für Graugussscheiben (EN-GJL-200) überschritten – Sphäroguss (EN-GJS) oder Stahlscheiben mit Wuchtgüte G 2,5 nach DIN ISO 21940-11 erforderlich.`
        : `HIGH VELOCITY WARNING (> 35 m/s): Belt speed ${beltSpeedMps} m/s exceeds EN-GJL-200 cast-iron limit. Use ductile iron or steel sheaves balanced to G 2.5.`
    );
  } else if (beltSpeedMps > 30) {
    warnings.push(
      isDe
        ? `HOHE RIEMENGESCHWINDIGKEIT (> 30 m/s): Dynamisches Auswuchten in zwei Ebenen nach DIN ISO 21940-11 Gütestufe G 2,5 vorsehen (Grauguss-Grenzwert EN-GJL-200: 35 m/s).`
        : `ELEVATED SPEED (> 30 m/s): Dynamic two-plane balancing per DIN ISO 21940-11 Grade G 2.5 recommended (EN-GJL-200 limit: 35 m/s).`
    );
  } else if (beltSpeedMps < 5) {
    warnings.push(
      isDe
        ? `GERINGE RIEMENGESCHWINDIGKEIT (< 5 m/s): Trumkräfte steigen stark an – hohe statische Vorspannung prüfen oder größere Scheiben-Wirkdurchmesser wählen.`
        : `LOW VELOCITY CAUTION (< 5 m/s): Belt tensile load increases sharply; verify static tension or step up pitch diameters.`
    );
  }

  const isWrapAngleWarning = wrapAngleDeg < 120;
  if (isWrapAngleWarning) {
    warnings.push(
      isDe
        ? `UMSCHLINGUNGSWINKEL UNTER 120° (${wrapAngleDeg.toFixed(1).replace('.', ',')}°): Rutschgefahr an der kleineren Scheibe. Achsabstand vergrößern oder zusätzliche Riemen vorsehen.`
        : `WRAP ANGLE BELOW 120° (${wrapAngleDeg}°): Risk of belt slip on smaller pulley. Increase center distance.`
    );
  }

  if (aNom < minCenterDistanceMm) {
    warnings.push(
      isDe
        ? `ACHSABSTAND UNTER EMPFEHLUNG: ${aNom} mm liegt unter a_min = ${minCenterDistanceMm} mm. Montage- und Nachspannweg an der Motorspannschiene (x ≥ 25 mm, y ≥ 40 mm) prüfen.`
        : `CENTER DISTANCE BELOW MINIMUM: ${aNom} mm is below a_min = ${minCenterDistanceMm} mm.`
    );
  }

  const closestStandardBeltCode = `${beltSection} ${closestLength}`;

  return {
    drivenRpm,
    speedRatio,
    theoreticalPitchLengthMm,
    closestStandardLengthMm: closestLength,
    closestStandardBeltCode,
    adjustedCenterDistanceMm,
    beltSpeedMps,
    wrapAngleDeg,
    arcCorrectionFactor,
    designPowerKw,
    recommendedBeltCount,
    minCenterDistanceMm,
    maxCenterDistanceMm,
    driverTaperBushing,
    drivenTaperBushing,
    isSmallPulleyWarning,
    isVelocityWarning,
    isWrapAngleWarning,
    warnings,
  };
}
