import { TaxYearRules } from '../models/tax.models';

export const TAX_RULES_AY_2026_27: TaxYearRules = {
  financialYear: '2025-26',
  assessmentYear: '2026-27',
  individual: {
    standardDeduction: 75000, // New Regime (Old is 50,000)
    newRegimeSlabs: [
      { min: 0, max: 400000, rate: 0.00 },
      { min: 400000, max: 800000, rate: 0.05 },
      { min: 800000, max: 1200000, rate: 0.10 },
      { min: 1200000, max: 1600000, rate: 0.15 },
      { min: 1600000, max: 2000000, rate: 0.20 },
      { min: 2000000, max: 2400000, rate: 0.25 },
      { min: 2400000, max: null, rate: 0.30 }
    ],
    oldRegimeSlabsBelow60: [
      { min: 0, max: 250000, rate: 0.00 },
      { min: 250000, max: 500000, rate: 0.05 },
      { min: 500000, max: 1000000, rate: 0.20 },
      { min: 1000000, max: null, rate: 0.30 }
    ],
    oldRegimeSlabsSenior: [
      { min: 0, max: 300000, rate: 0.00 },
      { min: 300000, max: 500000, rate: 0.05 },
      { min: 500000, max: 1000000, rate: 0.20 },
      { min: 1000000, max: null, rate: 0.30 }
    ],
    oldRegimeSlabsSuperSenior: [
      { min: 0, max: 500000, rate: 0.00 },
      { min: 500000, max: 1000000, rate: 0.20 },
      { min: 1000000, max: null, rate: 0.30 }
    ],
    newRegimeRebate: {
      incomeLimit: 1200000,
      maxRebate: 60000 // Lower of base tax or 60,000
    },
    oldRegimeRebate: {
      incomeLimit: 500000,
      maxRebate: 12500 // Lower of base tax or 12,500
    },
    newRegimeSurcharge: [
      { threshold: 5000000, rate: 0.10 },   // > 50L up to 1Cr: 10%
      { threshold: 10000000, rate: 0.15 },  // > 1Cr up to 2Cr: 15%
      { threshold: 20000000, rate: 0.25 }   // > 2Cr: 25% (Note: capped at 25% under New Regime)
    ],
    oldRegimeSurcharge: [
      { threshold: 5000000, rate: 0.10 },   // > 50L up to 1Cr: 10%
      { threshold: 10000000, rate: 0.15 },  // > 1Cr up to 2Cr: 15%
      { threshold: 20000000, rate: 0.25 },  // > 2Cr up to 5Cr: 25%
      { threshold: 50000000, rate: 0.37 }   // > 5Cr: 37%
    ],
    cessRate: 0.04
  },
  partnership: {
    baseTaxRate: 0.30,
    surchargeThreshold: 10000000, // 1Cr
    surchargeRate: 0.12,
    amtRate: 0.185,
    cessRate: 0.04
  },
  company: {
    standardRate: 0.30,
    turnoverBasedRate: 0.25,
    sec115BARate: 0.25,
    sec115BAARate: 0.22,
    sec115BABRate: 0.15,
    standardSurcharge: [
      { threshold: 10000000, rate: 0.07 },   // > 1Cr and <= 10Cr: 7%
      { threshold: 100000000, rate: 0.12 }   // > 10Cr: 12%
    ],
    sec115BAASurchargeRate: 0.10, // Flat 10%
    sec115BABSurchargeRate: 0.10, // Flat 10%
    matRate: 0.15,
    cessRate: 0.04
  }
};
