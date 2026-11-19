export interface WorkshopProfile {
  name: string;
  phone: string;
  email: string;
  address: string;
  trnOrCrNumber: string; // Tax/Commercial Registration #
  currency: string;
  terms: string;
  logoUrl?: string;
  defaultVatRate?: number; // e.g. 5%
  laborHourlyRate?: number; // e.g. 125 EUR/hr
  warrantyPolicy?: string;
  countryCode?: string;
  demoDataCleared?: boolean;
}

export interface QuoteLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface QuoteData {
  quoteNumber: string;
  date: string;
  validUntil: string;
  workshop: WorkshopProfile;
  client: {
    name: string;
    company: string;
    phone: string;
    location: string;
  };
  equipment: {
    category: 'Pump' | 'Generator' | 'Motor' | 'Compressor' | 'Crusher';
    brandModel: string;
    dutySummary: string;
    specs: { label: string; value: string }[];
  };
  lineItems: QuoteLineItem[];
  subtotal: number;
  vatRate: number; // e.g. 19% in DE, 20% in AT, 8.1% in CH, 0% if reverse charge
  vatAmount: number;
  grandTotal: number;
  notes: string;
}

export interface PumpCalculationInputs {
  flowRate: number; // m3/h
  staticSuctionHead: number; // meters (negative if lift, positive if flooded)
  staticDischargeElevation: number; // meters
  pipeLength: number; // meters
  pipeInternalDiameter: number; // mm
  pipeMaterial: 'carbon_steel' | 'pvc_hdpe' | 'ductile_iron' | 'stainless_steel' | 'cast_iron_old';
  elbows90Count: number;
  gateValvesCount: number;
  checkValvesCount: number;
  strainerFootValveCount: number;
  pumpEfficiency: number; // percentage, default 70%
  motorEfficiency: number; // percentage, default 90%
}

export interface PumpCalculationOutputs {
  staticHead: number; // meters
  velocity: number; // m/s
  velocityWarning: boolean;
  frictionHeadLoss: number; // meters
  fittingsHeadLoss: number; // meters
  totalDynamicHeadMeters: number; // meters
  totalDynamicHeadFeet: number; // feet
  pressureBar: number; // bar
  hydraulicPowerKw: number; // kW
  shaftBhpKw: number; // kW
  recommendedMotorKw: number; // kW with 15% safety margin
  recommendedMotorHp: number; // HP
  iecMotorKw: number; // next IEC 60034 standard frame kW
  flowGpm: number; // GPM
  flowLitersPerSec: number; // l/s
  flowLitersPerMin: number; // l/min
  reynoldsNumber?: number;
  darcyFrictionFactor?: number;
  iso9906ToleranceGrade?: string;
}

export interface GeneratorCalculationInputs {
  runningKw: number;
  powerFactor: number; // standard 0.8
  largestMotorKw: number; // IEC motor rated mechanical output in kW
  startMethod: 'dol' | 'star_delta' | 'soft_starter' | 'vfd';
  ambientTempC: number; // ambient temperature
  altitudeMeters: number; // altitude in m NHN
  fuelType: 'diesel';
  loadProfile: 'continuous_prime' | 'standby_emergency';
}

export interface GeneratorCalculationOutputs {
  runningKva: number;
  startingKvaInrush: number;
  temperatureDerateFactor: number;
  altitudeDerateFactor: number;
  totalDerateFactor: number;
  recommendedPrimeKva: number;
  recommendedStandbyKva: number;
  recommendedKw: number;
  fuelConsumption50Pct: number; // l/h
  fuelConsumption75Pct: number; // l/h
  fuelConsumption100Pct: number; // l/h
  suggestedEngineSize: string;
  kritis72hFuelStorageLiters: number;
  recommendedAwsvTankLiters: number;
  iso8528ExecutionClass?: string;
  bsiKritisComplianceNote?: string;
}
