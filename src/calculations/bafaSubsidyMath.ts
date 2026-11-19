// MaschinenMeister - BAFA EEW Modul 1: Energie- und Ressourceneffizienz in der Wirtschaft
// Berechnungsmodell für Querschnittstechnologien (IE4/IE5-Antriebe), CO2-Minderung & Amortisation

export type BafaCompanySize = 'small_kmu' | 'medium_kmu' | 'kmu' | 'large';

export interface BafaSubsidyInputs {
  equipmentType: 'electric_motor' | 'centrifugal_pump' | 'air_compressor';
  equipmentDescription?: string;
  ratedPowerKw: number; // Nennleistung P_Nenn in kW
  annualOperatingHours: number; // Jährliche Betriebsstunden t_Betrieb (h/a)
  oldEfficiencyPct: number; // Wirkungsgrad Altanlage eta_alt (%)
  newEfficiencyPct: number; // Wirkungsgrad Neuanlage eta_neu (%)
  electricityPriceEurPerKwh?: number; // Strombezugspreis (Standard: 0,22 EUR/kWh)
  capexInvestmentEur: number; // Gesamtinvestitionskosten inkl. Montage (EUR netto)
  companySize: BafaCompanySize; // Kleine KMU: 25%, Mittlere KMU: 20%, Großunternehmen: 0% (EEW Modul 1)
}

export interface BafaSubsidyOutputs {
  annualEnergySavingsKwh: number; // Delta E in kWh/Jahr
  annualCostSavingsEur: number; // Delta Stromkosten in EUR/Jahr
  annualCo2SavingsKg: number; // Delta CO2 in kg/Jahr (Faktor: 0,380 kg CO2/kWh dt. Strommix)
  annualCo2SavingsTons: number; // Delta CO2 in t/Jahr
  tenYearCo2AbatementTons: number; // 10-Jahres CO2-Einsparung
  bafaSubsidyRatePct: number; // 25% (Klein-KMU), 20% (Mittl. KMU) oder 0% (Großunternehmen)
  bafaSubsidyAmountEur: number; // Nicht rückzahlbarer Barzuschuss (EUR)
  netInvestmentCostEur: number; // Netto-Eigenanteil nach BAFA-Abzug (EUR)
  amortizationYearsWithBafa: number; // Amortisationszeit mit Förderung (Jahre)
  amortizationYearsWithoutBafa: number; // Amortisationszeit ohne Förderung (Jahre)
  tenYearNetSavingsEur: number; // 10-Jahres Netto-Liquiditätsvorteil nach Amortisation
  bafaProgramModule: string;
  kfwEligibilityNote: string;
}

// Typische Richtwerte nach IEC 60034-30-1 / EU-Ökodesign-Verordnung 2019/1781
export const IE_CLASS_BENCHMARKS = {
  IE1_Standard: { name: 'IE1 (Standard Efficiency - Altanlage)', typical30KwEff: 89.2 },
  IE2_High: { name: 'IE2 (High Efficiency)', typical30KwEff: 91.8 },
  IE3_Premium: { name: 'IE3 (Premium Efficiency - EU-Mindeststandard)', typical30KwEff: 93.6 },
  IE4_SuperPremium: { name: 'IE4 (Super Premium Efficiency - BAFA Best Practice)', typical30KwEff: 95.6 },
};

/**
 * Calculates energy savings, current BAFA EEW Modul 1 grant (25% / 20% KMU), CO2 abatement, and payback.
 */
export function calculateBafaSubsidy(inputs: BafaSubsidyInputs): BafaSubsidyOutputs {
  const {
    ratedPowerKw = 30,
    annualOperatingHours = 4000,
    oldEfficiencyPct = 89.2,
    newEfficiencyPct = 95.6,
    electricityPriceEurPerKwh = 0.22,
    capexInvestmentEur = 7125,
    companySize = 'small_kmu',
  } = inputs;

  const etaOld = Math.max(0.5, Math.min(0.99, oldEfficiencyPct / 100));
  const etaNew = Math.max(0.5, Math.min(0.99, newEfficiencyPct / 100));

  // 1. Jährliche Stromersparnis (Delta E = P_Nenn * t_Betrieb * (1/eta_alt - 1/eta_neu))
  const specificDiff = 1 / etaOld - 1 / etaNew;
  const annualEnergySavingsKwh = Math.max(
    0,
    Math.round(ratedPowerKw * annualOperatingHours * specificDiff)
  );

  // 2. Jährliche Energiekostenersparnis
  const annualCostSavingsEur = Math.round(annualEnergySavingsKwh * electricityPriceEurPerKwh);

  // 3. CO2-Einsparung (UBA deutscher Strommix: 0,380 kg CO2/kWh)
  const annualCo2SavingsKg = Math.round(annualEnergySavingsKwh * 0.38);
  const annualCo2SavingsTons = Number((annualCo2SavingsKg / 1000).toFixed(2));
  const tenYearCo2AbatementTons = Number((annualCo2SavingsTons * 10).toFixed(1));

  // 4. Aktuelle BAFA EEW Modul 1 Fördersätze (Querschnittstechnologien):
  // Kleine Unternehmen: bis zu 25 %, Mittlere Unternehmen: bis zu 20 %, Großunternehmen: 0 % (nicht antragsberechtigt)
  let bafaSubsidyRatePct = 0;
  if (companySize === 'small_kmu' || companySize === 'kmu') {
    bafaSubsidyRatePct = 25;
  } else if (companySize === 'medium_kmu') {
    bafaSubsidyRatePct = 20;
  }

  const bafaSubsidyAmountEur = Math.round(capexInvestmentEur * (bafaSubsidyRatePct / 100));
  const netInvestmentCostEur = Math.max(0, capexInvestmentEur - bafaSubsidyAmountEur);

  // 5. Amortisationszeiten
  const safeCostSavings = Math.max(1, annualCostSavingsEur);
  const amortizationYearsWithBafa = Number((netInvestmentCostEur / safeCostSavings).toFixed(2));
  const amortizationYearsWithoutBafa = Number((capexInvestmentEur / safeCostSavings).toFixed(2));

  // 6. 10-Jahres-Nettovorteil
  const tenYearGrossSavings = annualCostSavingsEur * 10;
  const tenYearNetSavingsEur = Math.max(0, tenYearGrossSavings - netInvestmentCostEur);

  return {
    annualEnergySavingsKwh,
    annualCostSavingsEur,
    annualCo2SavingsKg,
    annualCo2SavingsTons,
    tenYearCo2AbatementTons,
    bafaSubsidyRatePct,
    bafaSubsidyAmountEur,
    netInvestmentCostEur,
    amortizationYearsWithBafa,
    amortizationYearsWithoutBafa,
    tenYearNetSavingsEur,
    bafaProgramModule:
      'BAFA EEW Modul 1: Querschnittstechnologien (IE4/IE5-Elektromotoren, Pumpen, Druckluft)',
    kfwEligibilityNote:
      'Förderfähig gem. BAFA EEW Modul 1 (25 % Klein-KMU / 20 % mittl. KMU) & KfW-Kredit 295 (reine Reparaturen ausgeschlossen).',
  };
}
