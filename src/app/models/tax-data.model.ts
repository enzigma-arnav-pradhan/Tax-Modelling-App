export type TaxpayerType = 'individual' | 'llp_partnership' | 'company_115baa' | 'company_standard';

export interface IncomeDetails {
  taxpayerType: TaxpayerType;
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
  taxpayerType: TaxpayerType;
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
  explanation: string[];
}
