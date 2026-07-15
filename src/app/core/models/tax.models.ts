export type TaxpayerType = 'individual' | 'sole_proprietor' | 'partnership_firm' | 'llp' | 'domestic_company';

export interface TaxSlab {
  min: number;
  max: number | null; // null for no upper bound (above X)
  rate: number; // as decimal, e.g. 0.05 for 5%
}

export interface SlabTaxResult {
  totalTax: number;
  breakdown: {
    label: string;
    taxableAmountInSlab: number;
    rate: number;
    taxAmount: number;
  }[];
}

export interface SurchargeResult {
  rate: number;
  amount: number;
  marginalRelief: number;
}

export interface RebateResult {
  rate: number;
  amount: number;
  marginalRelief: number;
}

export interface IndividualTaxRules {
  standardDeduction: number;
  newRegimeSlabs: TaxSlab[];
  oldRegimeSlabsBelow60: TaxSlab[];
  oldRegimeSlabsSenior: TaxSlab[];
  oldRegimeSlabsSuperSenior: TaxSlab[];
  newRegimeRebate: {
    incomeLimit: number;
    maxRebate: number;
  };
  oldRegimeRebate: {
    incomeLimit: number;
    maxRebate: number;
  };
  newRegimeSurcharge: {
    threshold: number;
    rate: number;
  }[];
  oldRegimeSurcharge: {
    threshold: number;
    rate: number;
  }[];
  cessRate: number; // e.g. 0.04
}

export interface PartnershipTaxRules {
  baseTaxRate: number; // e.g. 0.30
  surchargeThreshold: number; // e.g. 10000000 (1Cr)
  surchargeRate: number; // e.g. 0.12
  amtRate: number; // e.g. 0.185
  cessRate: number; // e.g. 0.04
}

export interface CompanyTaxRules {
  standardRate: number; // 0.30
  turnoverBasedRate: number; // 0.25
  sec115BARate: number; // 0.25
  sec115BAARate: number; // 0.22
  sec115BABRate: number; // 0.15 for manufacturing, 0.22 for other
  standardSurcharge: { threshold: number; rate: number }[]; // for regular companies
  sec115BAASurchargeRate: number; // 0.10 flat
  sec115BABSurchargeRate: number; // 0.10 flat
  matRate: number; // 0.15
  cessRate: number; // 0.04
}

export interface TaxYearRules {
  financialYear: string;
  assessmentYear: string;
  individual: IndividualTaxRules;
  partnership: PartnershipTaxRules;
  company: CompanyTaxRules;
}

export interface IndividualTaxInput {
  financialYear: string;
  residentialStatus: 'resident' | 'non_resident';
  ageCategory: 'below_60' | 'senior' | 'super_senior';
  taxRegime: 'new' | 'old' | 'compare';
  employmentType: 'salaried' | 'pensioner' | 'self_employed' | 'sole_proprietor' | 'other';
  grossSalary: number;
  pensionIncome: number;
  businessIncome: number;
  rentalIncome: number;
  interestIncome: number;
  dividendIncome: number;
  otherIncome: number;
  standardDeductionOverride?: number; // optional manual input
  deductionsOldRegime: {
    section80C: number;
    section80D: number;
    section24b: number; // Interest on housing loan
    other80Deductions: number;
  };
  deductionsNewRegime: {
    section80CCD2: number; // Employer's contribution to NPS
    otherDeductions: number;
  };
  specialRateIncome: {
    longTermCapitalGains: number; // 10% or 12.5% or 20%
    shortTermCapitalGains: number; // 15% or 20%
    otherSpecialIncome: number;
  };
  taxPaid: number; // TDS and advance tax
}

export interface IndividualTaxResult {
  regime: 'old' | 'new';
  grossTotalIncome: number;
  standardDeduction: number;
  otherDeductions: number;
  taxableNormalIncome: number;
  specialRateIncome: number;
  baseTaxOnNormalIncome: number;
  baseTaxOnSpecialIncome: number;
  taxBeforeRebate: number;
  rebate87A: RebateResult;
  taxAfterRebate: number;
  surcharge: SurchargeResult;
  cess: number;
  grossTaxLiability: number;
  taxPaid: number;
  netTaxPayable: number;
  effectiveTaxRate: number;
  averageMonthlyTax: number;
  annualPostTaxIncome: number;
  monthlyPostTaxIncome: number;
  slabBreakdown: SlabTaxResult;
  explanation: string[];
}

export interface BusinessTaxInput {
  entityType: 'partnership_firm' | 'llp' | 'domestic_company';
  financialYear: string;
  revenue: number;
  otherIncome: number;
  operatingExpenses: number;
  employeeExpenses: number;
  rent: number;
  interestExpense: number;
  depreciation: number;
  otherExpenses: number;
  disallowableExpenses: number;
  eligibleDeductions: number;
  broughtForwardLoss: number;
  unabsorbedDepreciation: number;
  bookProfit: number; // for MAT/AMT
  companyRegime: 'standard_30' | 'turnover_25' | 'sec_115ba' | 'sec_115baa' | 'sec_115bab';
  taxPaid: number; // TDS or advance tax
}

export interface BusinessTaxResult {
  entityType: 'partnership_firm' | 'llp' | 'domestic_company';
  revenue: number;
  otherIncome: number;
  totalExpenses: number;
  accountingProfit: number;
  disallowableExpenses: number;
  eligibleDeductions: number;
  lossesOffset: number;
  depreciationOffset: number;
  taxableProfit: number;
  baseTax: number;
  surcharge: SurchargeResult;
  cess: number;
  normalTaxLiability: number;
  matOrAmtLiability: number;
  matOrAmtApplied: boolean;
  finalEstimatedTaxLiability: number;
  taxPaid: number;
  netTaxPayable: number;
  effectiveTaxRateOnTaxable: number;
  effectiveTaxRateOnAccounting: number;
  estimatedPostTaxProfit: number;
  explanation: string[];
}
