// MaschinenMeister - DIN EN 60317 Metric Enameled Copper Wire & Stator Winding Math

export interface MetricWireEntry {
  diameterMm: number; // Nenn-Durchmesser d in mm nach DIN EN 60317 (Reihe R20/R40)
  areaMm2: number; // Kupfer-Querschnittsfläche A = (pi / 4) * d^2
  grade2OuterDiameterMm: number; // Außendurchmesser mit Lackisolation Grad 2
  resistanceOhmPerKm: number; // Spezifischer Widerstand bei 20 °C (rho = 0.017241 Ohm*mm^2/m)
  typicalAmps5A: number; // Strombelastbarkeit bei 5 A/mm^2 (Dauerbetrieb IE3/IE4)
  typicalAmps6A: number; // Strombelastbarkeit bei 6 A/mm^2 (Fremd-/Oberflächengekühlt)
}

// Standard metric enameled copper round wire diameters per DIN EN 60317-0-1 / DIN EN 60317-13 (R20/R40)
export const DIN_EN_60317_METRIC_WIRES: MetricWireEntry[] = [
  0.25, 0.28, 0.315, 0.355, 0.375, 0.40, 0.425, 0.45, 0.475, 0.50, 0.53, 0.56, 0.60, 0.63, 0.67,
  0.71, 0.75, 0.80, 0.85, 0.90, 0.95, 1.00, 1.06, 1.12, 1.18, 1.25, 1.32, 1.40, 1.50, 1.60, 1.70,
  1.80, 1.90, 2.00, 2.12, 2.24, 2.36, 2.50,
].map((d) => {
  const area = (Math.PI / 4) * Math.pow(d, 2);
  const resistance = (0.017241 / area) * 1000;
  // Grade 2 enamel insulation adds ~0.045–0.09 mm to outer diameter
  const grade2Outer = d + 0.045 + 0.015 * d;
  return {
    diameterMm: d,
    areaMm2: Number(area.toFixed(4)),
    grade2OuterDiameterMm: Number(grade2Outer.toFixed(3)),
    resistanceOhmPerKm: Number(resistance.toFixed(2)),
    typicalAmps5A: Number((area * 5).toFixed(2)),
    typicalAmps6A: Number((area * 6).toFixed(2)),
  };
});

export interface MotorRewindInputs {
  originalVoltage: number; // z. B. 380 V oder 400 V
  newVoltage: number; // z. B. 400 V (DACH-Netz), 690 V (Y-Δ) oder 500 V
  originalFrequency: number; // z. B. 50 Hz
  newFrequency: number; // z. B. 50 Hz oder 60 Hz
  originalTurnsPerCoil: number; // z. B. 48 Windungen / Spule
  originalDiameterMm: number; // Metrischer Nenn-Ø nach DIN EN 60317, z. B. 0.90 mm
  originalWiresInHand: number; // z. B. 1 Einzeldraht oder 2 Paralleldrähte
  targetParallelWires: number; // Gewünschte Anzahl paralleler Drähte
  statorSlotAreaMm2?: number; // Optionale Nutquerschnittsfläche für Nutfüllfaktor k_Cu (mm²)
}

export interface ParallelWireOption {
  wireCount: number;
  diameterMm: number;
  singleAreaMm2: number;
  totalAreaMm2: number;
  differencePct: number;
  grade2OuterDiameterMm: number;
}

export interface MotorRewindOutputs {
  newTurnsPerCoil: number;
  turnsRatio: number;
  originalTotalAreaMm2: number;
  requiredTotalAreaMm2: number;
  theoreticalSingleDiameterMm: number;
  recommendedSingleDiameterMm: number;
  recommendedSingleAreaMm2: number;
  recommendedSingleDiffPct: number;
  recommendedParallelOptions: ParallelWireOption[];
  copperWeightAdjustmentPct: number;
  wiresInHandCount: number;
  wiresInHandDiameterMm: number;
  wiresInHandTotalAreaMm2: number;
  wiresInHandSummary: string;
  requiresParallelWires: boolean;
  rigidityWarning: string | null;
  slotFillFactorPct?: number;
  slotFillWarning?: string | null;
}

const LEGACY_SWG_TO_METRIC_MM: Record<number, number> = {
  14: 2.0,
  15: 1.8,
  16: 1.6,
  17: 1.4,
  18: 1.25,
  19: 1.0,
  20: 0.9,
  21: 0.8,
  22: 0.71,
  23: 0.6,
  24: 0.56,
  25: 0.5,
  26: 0.45,
  27: 0.425,
  28: 0.375,
  29: 0.355,
  30: 0.315,
};

/**
 * Maps a legacy SWG index or arbitrary diameter input to the nearest metric DIN EN 60317 diameter.
 */
export function resolveMetricWireDiameter(diaOrLegacySwg: number, isLegacySwg = false): number {
  if (isLegacySwg && LEGACY_SWG_TO_METRIC_MM[diaOrLegacySwg]) {
    return LEGACY_SWG_TO_METRIC_MM[diaOrLegacySwg];
  }
  let closest = 0.9;
  let minDiff = Infinity;
  for (const entry of DIN_EN_60317_METRIC_WIRES) {
    const diff = Math.abs(entry.diameterMm - diaOrLegacySwg);
    if (diff < minDiff) {
      minDiff = diff;
      closest = entry.diameterMm;
    }
  }
  return closest;
}

function findClosestMetricWireByArea(targetAreaMm2: number): MetricWireEntry {
  let closest = DIN_EN_60317_METRIC_WIRES[19]; // 0.90 mm
  let minDiff = Infinity;
  for (const entry of DIN_EN_60317_METRIC_WIRES) {
    const diff = Math.abs(entry.areaMm2 - targetAreaMm2);
    if (diff < minDiff) {
      minDiff = diff;
      closest = entry;
    }
  }
  return closest;
}

export function calculateMotorRewind(
  inputs: MotorRewindInputs,
  lang: 'de' | 'en' = 'de'
): MotorRewindOutputs {
  const isDe = lang === 'de';
  const {
    originalVoltage,
    newVoltage,
    originalFrequency,
    newFrequency,
    originalTurnsPerCoil,
    originalDiameterMm,
    originalWiresInHand = 1,
    statorSlotAreaMm2,
  } = inputs;

  const matchedOriginal =
    DIN_EN_60317_METRIC_WIRES.find((e) => Math.abs(e.diameterMm - originalDiameterMm) < 0.002) ||
    DIN_EN_60317_METRIC_WIRES.find((e) => e.diameterMm === 0.9) ||
    DIN_EN_60317_METRIC_WIRES[19];

  const originalSingleArea = (Math.PI / 4) * Math.pow(matchedOriginal.diameterMm, 2);
  const originalTotalAreaMm2 = Number((originalSingleArea * originalWiresInHand).toFixed(4));

  // 1. Windungszahl-Korrektur bei konstanter Luftspalt-Flussdichte (N2 = N1 * (U2 / U1) * (f1 / f2))
  const vRatio = newVoltage / Math.max(1, originalVoltage);
  const fRatio = originalFrequency / Math.max(1, newFrequency);
  const turnsRatio = Number((vRatio * fRatio).toFixed(4));
  const newTurnsPerCoil = Math.max(1, Math.round(originalTurnsPerCoil * turnsRatio));

  // 2. Gesetz konstanten Gesamtkupferquerschnitts (A_Cu2 = A_Cu1 * (U1 / U2) * (f2 / f1))
  const areaRatio = (1 / vRatio) * (1 / fRatio);
  const requiredTotalAreaMm2 = Number((originalTotalAreaMm2 * areaRatio).toFixed(4));
  const theoreticalSingleDiameterMm = Number(
    (2 * Math.sqrt(requiredTotalAreaMm2 / Math.PI)).toFixed(2)
  );

  // 3. Nächster genormter DIN EN 60317 Einzeldraht
  const bestSingle = findClosestMetricWireByArea(requiredTotalAreaMm2);
  const recommendedSingleDiffPct = Number(
    (((bestSingle.areaMm2 - requiredTotalAreaMm2) / requiredTotalAreaMm2) * 100).toFixed(2)
  );

  // 4. Biegesteifigkeits-Prüfung & Paralleldraht-Aufteilung (DIN EN 60317)
  // Einzeldrähte > Ø 1,18 mm (Fläche > 1,09 mm²) oder > Ø 1,25 mm sind beim manuellen Einziehen steif
  const rigidityLimitArea = 1.09; // entspricht ca. Ø 1,18 mm Einzeldraht
  const requiresParallelWires = requiredTotalAreaMm2 > rigidityLimitArea;
  const maxHandStrandArea =
    DIN_EN_60317_METRIC_WIRES.find((e) => e.diameterMm === 1.12)?.areaMm2 || 0.9852;

  const wiresInHandCount = requiresParallelWires
    ? Math.max(2, Math.ceil(requiredTotalAreaMm2 / maxHandStrandArea))
    : 1;
  const handWireEntry = requiresParallelWires
    ? findClosestMetricWireByArea(requiredTotalAreaMm2 / wiresInHandCount)
    : bestSingle;

  const wiresInHandDiameterMm = handWireEntry.diameterMm;
  const wiresInHandTotalAreaMm2 = Number((wiresInHandCount * handWireEntry.areaMm2).toFixed(4));

  const fmtDe = (val: number, dec: number) =>
    isDe ? val.toFixed(dec).replace('.', ',') : val.toFixed(dec);

  const wiresInHandSummary = requiresParallelWires
    ? isDe
      ? `${wiresInHandCount} × Ø ${fmtDe(wiresInHandDiameterMm, 2)} mm (DIN EN 60317 Paralleldrähte) | Gesamtfläche: ${fmtDe(wiresInHandTotalAreaMm2, 4)} mm²`
      : `${wiresInHandCount} × Ø ${wiresInHandDiameterMm.toFixed(2)} mm (DIN EN 60317 Parallel Strands) | Total Area: ${wiresInHandTotalAreaMm2.toFixed(4)} mm²`
    : isDe
      ? `1 × Ø ${fmtDe(bestSingle.diameterMm, 2)} mm (DIN EN 60317 Einzeldraht · ${fmtDe(bestSingle.areaMm2, 4)} mm²)`
      : `1 × Ø ${bestSingle.diameterMm.toFixed(2)} mm (DIN EN 60317 Single Wire · ${bestSingle.areaMm2.toFixed(4)} mm²)`;

  const rigidityWarning = requiresParallelWires
    ? isDe
      ? `BIEGESTEIFIGKEITS-GRENZE (DIN EN 60317): Der benötigte Kupferquerschnitt (${fmtDe(
          requiredTotalAreaMm2,
          2
        )} mm²) überschreitet die handwerkliche Einzugsgrenze von Ø 1,18 mm. Teilen Sie die Spule auf ${wiresInHandCount} parallele Drähte (à Ø ${fmtDe(
          wiresInHandDiameterMm,
          2
        )} mm) auf, um Beschädigungen der Nomex-/Mylar-Nutisolation zu vermeiden.`
      : `RIGIDITY LIMIT WARNING (DIN EN 60317): Calculated copper area (${requiredTotalAreaMm2.toFixed(
          2
        )} mm²) exceeds the Ø 1.18 mm manual slot insertion limit. Split into ${wiresInHandCount} parallel strands (Ø ${wiresInHandDiameterMm.toFixed(
          2
        )} mm) to protect slot liner insulation.`
    : null;

  // 5. Flexible Paralleldraht-Alternativen nach DIN EN 60317 (2×, 3×, 4×, 6×)
  const recommendedParallelOptions: ParallelWireOption[] = [2, 3, 4, 6].map((count) => {
    const targetSingleArea = requiredTotalAreaMm2 / count;
    const matched = findClosestMetricWireByArea(targetSingleArea);
    const totalArea = matched.areaMm2 * count;
    const diffPct = Number((((totalArea - requiredTotalAreaMm2) / requiredTotalAreaMm2) * 100).toFixed(2));

    return {
      wireCount: count,
      diameterMm: matched.diameterMm,
      singleAreaMm2: matched.areaMm2,
      totalAreaMm2: Number(totalArea.toFixed(4)),
      differencePct: diffPct,
      grade2OuterDiameterMm: matched.grade2OuterDiameterMm,
    };
  });

  // 6. Optionaler Nutfüllfaktor k_Cu (Anteil des Blankkupfers bzw. isolierten Drahtpakets in der Nut)
  let slotFillFactorPct: number | undefined;
  let slotFillWarning: string | null = null;
  if (statorSlotAreaMm2 && statorSlotAreaMm2 > 0) {
    const totalConductorsInSlot = newTurnsPerCoil * 2 * wiresInHandCount;
    const estInsulatedAreaPerWire = (Math.PI / 4) * Math.pow(handWireEntry.grade2OuterDiameterMm, 2);
    const totalCopperInsulatedArea = totalConductorsInSlot * estInsulatedAreaPerWire;
    slotFillFactorPct = Number(((totalCopperInsulatedArea / statorSlotAreaMm2) * 100).toFixed(1));

    if (slotFillFactorPct > 80) {
      slotFillWarning = `KRITISCHER NUTFÜLLFAKTOR (${fmtDe(slotFillFactorPct, 1)} %): Übersteigt die Einzugsgrenze von 80 %. Nutverschlusskeile lassen sich nicht eintreiben — Drahtdurchmesser oder Windungszahl prüfen!`;
    } else if (slotFillFactorPct < 60) {
      slotFillWarning = `NIEDRIGER NUTFÜLLFAKTOR (${fmtDe(slotFillFactorPct, 1)} %): Nutquerschnitt bietet noch Reserve für stärkeren Kupferlackdraht.`;
    }
  }

  const copperWeightAdjustmentPct = Number(
    (((newTurnsPerCoil * requiredTotalAreaMm2) / (originalTurnsPerCoil * originalTotalAreaMm2) - 1) * 100).toFixed(1)
  );

  return {
    newTurnsPerCoil,
    turnsRatio,
    originalTotalAreaMm2,
    requiredTotalAreaMm2,
    theoreticalSingleDiameterMm,
    recommendedSingleDiameterMm: bestSingle.diameterMm,
    recommendedSingleAreaMm2: bestSingle.areaMm2,
    recommendedSingleDiffPct,
    recommendedParallelOptions,
    copperWeightAdjustmentPct,
    wiresInHandCount,
    wiresInHandDiameterMm,
    wiresInHandTotalAreaMm2,
    wiresInHandSummary,
    requiresParallelWires,
    rigidityWarning,
    slotFillFactorPct,
    slotFillWarning,
  };
}
