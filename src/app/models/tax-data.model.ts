export interface IncomeDetails {
  financialYear: string;
  salaryIncome: number;
  businessIncome: number;
  rentalIncome: number;
  interestIncome: number;
  capitalGains: number;
}

export interface SlabBreakdown {
  label: string;
  amount: number;
  rate: string;
}

export interface TaxResult {
  grossIncome: number;
  standardDeduction: number;
  taxableIncome: number;
  taxOnIncome: number;
  rebate87A: number;
  surcharge: number;
  cess: number;
  totalTaxLiability: number;
  monthlyTaxLiability: number;
  effectiveTaxRate: number;
  slabBreakdown: SlabBreakdown[];
}
