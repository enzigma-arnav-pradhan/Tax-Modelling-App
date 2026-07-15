import { TestBed } from '@angular/core/testing';
import { IndividualTaxService } from './individual-tax.service';
import { BusinessTaxService } from './business-tax.service';
import { IndividualTaxInput, BusinessTaxInput } from '../models/tax.models';

describe('Tax Modelling App - Core Services Tests', () => {
  let individualService: IndividualTaxService;
  let businessService: BusinessTaxService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [IndividualTaxService, BusinessTaxService]
    });
    individualService = TestBed.inject(IndividualTaxService);
    businessService = TestBed.inject(BusinessTaxService);
  });

  // 1. ₹12 lakh gross salary under the new regime with ₹75,000 standard deduction results in ₹0 final tax for an eligible resident individual.
  it('should calculate ₹0 tax for ₹12L salary under new regime (Resident)', () => {
    const input: IndividualTaxInput = {
      financialYear: '2025-26',
      residentialStatus: 'resident',
      ageCategory: 'below_60',
      taxRegime: 'new',
      employmentType: 'salaried',
      grossSalary: 1200000,
      pensionIncome: 0,
      businessIncome: 0,
      rentalIncome: 0,
      interestIncome: 0,
      dividendIncome: 0,
      otherIncome: 0,
      deductionsOldRegime: { section80C: 0, section80D: 0, section24b: 0, other80Deductions: 0 },
      deductionsNewRegime: { section80CCD2: 0, otherDeductions: 0 },
      specialRateIncome: { longTermCapitalGains: 0, shortTermCapitalGains: 0, otherSpecialIncome: 0 },
      taxPaid: 0
    };
    const result = individualService.calculateTax(input);
    expect(result.standardDeduction).toBe(75000);
    expect(result.taxableNormalIncome).toBe(1125000);
    expect(result.grossTaxLiability).toBe(0);
  });

  // 2. ₹12.75 lakh salary with ₹75,000 standard deduction results in ₹12 lakh taxable normal income and ₹0 final tax for an eligible resident individual.
  it('should calculate ₹0 tax for ₹12.75L salary under new regime (Resident)', () => {
    const input: IndividualTaxInput = {
      financialYear: '2025-26',
      residentialStatus: 'resident',
      ageCategory: 'below_60',
      taxRegime: 'new',
      employmentType: 'salaried',
      grossSalary: 1275000,
      pensionIncome: 0,
      businessIncome: 0,
      rentalIncome: 0,
      interestIncome: 0,
      dividendIncome: 0,
      otherIncome: 0,
      deductionsOldRegime: { section80C: 0, section80D: 0, section24b: 0, other80Deductions: 0 },
      deductionsNewRegime: { section80CCD2: 0, otherDeductions: 0 },
      specialRateIncome: { longTermCapitalGains: 0, shortTermCapitalGains: 0, otherSpecialIncome: 0 },
      taxPaid: 0
    };
    const result = individualService.calculateTax(input);
    expect(result.standardDeduction).toBe(75000);
    expect(result.taxableNormalIncome).toBe(1200000);
    expect(result.grossTaxLiability).toBe(0);
  });

  // 3. A non-resident does not receive Section 87A rebate.
  it('should not award Sec 87A rebate to a non-resident', () => {
    const input: IndividualTaxInput = {
      financialYear: '2025-26',
      residentialStatus: 'non_resident',
      ageCategory: 'below_60',
      taxRegime: 'new',
      employmentType: 'salaried',
      grossSalary: 1200000,
      pensionIncome: 0,
      businessIncome: 0,
      rentalIncome: 0,
      interestIncome: 0,
      dividendIncome: 0,
      otherIncome: 0,
      deductionsOldRegime: { section80C: 0, section80D: 0, section24b: 0, other80Deductions: 0 },
      deductionsNewRegime: { section80CCD2: 0, otherDeductions: 0 },
      specialRateIncome: { longTermCapitalGains: 0, shortTermCapitalGains: 0, otherSpecialIncome: 0 },
      taxPaid: 0
    };
    const result = individualService.calculateTax(input);
    expect(result.rebate87A.amount).toBe(0);
    expect(result.grossTaxLiability).toBeGreaterThan(0);
  });

  // 4. Standard deduction cannot exceed salary or eligible pension income.
  it('should limit standard deduction to salary or pension amount', () => {
    const input: IndividualTaxInput = {
      financialYear: '2025-26',
      residentialStatus: 'resident',
      ageCategory: 'below_60',
      taxRegime: 'new',
      employmentType: 'salaried',
      grossSalary: 30000, // less than 75k limit
      pensionIncome: 0,
      businessIncome: 0,
      rentalIncome: 0,
      interestIncome: 0,
      dividendIncome: 0,
      otherIncome: 0,
      deductionsOldRegime: { section80C: 0, section80D: 0, section24b: 0, other80Deductions: 0 },
      deductionsNewRegime: { section80CCD2: 0, otherDeductions: 0 },
      specialRateIncome: { longTermCapitalGains: 0, shortTermCapitalGains: 0, otherSpecialIncome: 0 },
      taxPaid: 0
    };
    const result = individualService.calculateTax(input);
    expect(result.standardDeduction).toBe(30000);
    expect(result.taxableNormalIncome).toBe(0);
  });

  // 5. Business profit does not receive salary standard deduction.
  it('should not apply salary standard deduction to business profits', () => {
    const input: IndividualTaxInput = {
      financialYear: '2025-26',
      residentialStatus: 'resident',
      ageCategory: 'below_60',
      taxRegime: 'new',
      employmentType: 'self_employed',
      grossSalary: 0,
      pensionIncome: 0,
      businessIncome: 500000,
      rentalIncome: 0,
      interestIncome: 0,
      dividendIncome: 0,
      otherIncome: 0,
      deductionsOldRegime: { section80C: 0, section80D: 0, section24b: 0, other80Deductions: 0 },
      deductionsNewRegime: { section80CCD2: 0, otherDeductions: 0 },
      specialRateIncome: { longTermCapitalGains: 0, shortTermCapitalGains: 0, otherSpecialIncome: 0 },
      taxPaid: 0
    };
    const result = individualService.calculateTax(input);
    expect(result.standardDeduction).toBe(0);
    expect(result.taxableNormalIncome).toBe(500000);
  });

  // 6. Progressive slab tax is calculated correctly.
  it('should calculate progressive slab tax accurately', () => {
    // Income = 16,00,000 (New Regime):
    // 0 - 4L: 0% = 0
    // 4L - 8L: 5% of 4L = 20,000
    // 8L - 12L: 10% of 4L = 40,000
    // 12L - 16L: 15% of 4L = 60,000
    // Total = 1,20,000
    const input: IndividualTaxInput = {
      financialYear: '2025-26',
      residentialStatus: 'resident',
      ageCategory: 'below_60',
      taxRegime: 'new',
      employmentType: 'self_employed',
      grossSalary: 0,
      pensionIncome: 0,
      businessIncome: 1600000,
      rentalIncome: 0,
      interestIncome: 0,
      dividendIncome: 0,
      otherIncome: 0,
      deductionsOldRegime: { section80C: 0, section80D: 0, section24b: 0, other80Deductions: 0 },
      deductionsNewRegime: { section80CCD2: 0, otherDeductions: 0 },
      specialRateIncome: { longTermCapitalGains: 0, shortTermCapitalGains: 0, otherSpecialIncome: 0 },
      taxPaid: 0
    };
    const result = individualService.calculateTax(input);
    expect(result.taxBeforeRebate).toBe(120000);
  });

  // 7. Old and new regimes produce independently calculated results.
  it('should compute old and new regime tax independently', () => {
    const inputOld: IndividualTaxInput = {
      financialYear: '2025-26',
      residentialStatus: 'resident',
      ageCategory: 'below_60',
      taxRegime: 'old',
      employmentType: 'self_employed',
      grossSalary: 0,
      pensionIncome: 0,
      businessIncome: 1000000,
      rentalIncome: 0,
      interestIncome: 0,
      dividendIncome: 0,
      otherIncome: 0,
      deductionsOldRegime: { section80C: 150000, section80D: 25000, section24b: 0, other80Deductions: 0 },
      deductionsNewRegime: { section80CCD2: 0, otherDeductions: 0 },
      specialRateIncome: { longTermCapitalGains: 0, shortTermCapitalGains: 0, otherSpecialIncome: 0 },
      taxPaid: 0
    };
    const oldRes = individualService.calculateTax(inputOld);
    
    const inputNew: IndividualTaxInput = { ...inputOld, taxRegime: 'new' };
    const newRes = individualService.calculateTax(inputNew);

    expect(oldRes.regime).toBe('old');
    expect(newRes.regime).toBe('new');
    expect(oldRes.grossTaxLiability).not.toEqual(newRes.grossTaxLiability);
  });

  // 8. Partnership or LLP base tax is 30%.
  it('should calculate partnership base tax at flat 30%', () => {
    const input: BusinessTaxInput = {
      entityType: 'partnership_firm',
      financialYear: '2025-26',
      revenue: 500000,
      otherIncome: 0,
      operatingExpenses: 0,
      employeeExpenses: 0,
      rent: 0,
      interestExpense: 0,
      depreciation: 0,
      otherExpenses: 0,
      disallowableExpenses: 0,
      eligibleDeductions: 0,
      broughtForwardLoss: 0,
      unabsorbedDepreciation: 0,
      bookProfit: 500000,
      companyRegime: 'standard_30',
      taxPaid: 0
    };
    const result = businessService.calculateBusinessTax(input);
    expect(result.baseTax).toBe(150000); // 30% of 500k
  });

  // 9. Partnership or LLP surcharge is triggered above ₹1 crore.
  it('should apply 12% surcharge to Partnership above 1Cr', () => {
    const input: BusinessTaxInput = {
      entityType: 'partnership_firm',
      financialYear: '2025-26',
      revenue: 12000000, // 1.2Cr
      otherIncome: 0,
      operatingExpenses: 0,
      employeeExpenses: 0,
      rent: 0,
      interestExpense: 0,
      depreciation: 0,
      otherExpenses: 0,
      disallowableExpenses: 0,
      eligibleDeductions: 0,
      broughtForwardLoss: 0,
      unabsorbedDepreciation: 0,
      bookProfit: 12000000,
      companyRegime: 'standard_30',
      taxPaid: 0
    };
    const result = businessService.calculateBusinessTax(input);
    expect(result.surcharge.rate).toBe(0.12);
    expect(result.surcharge.amount).toBeGreaterThan(0);
  });

  // 10. Domestic company Section 115BAA uses the 22% base rate and 10% surcharge.
  it('should calculate 115BAA company tax at 22% rate and flat 10% surcharge', () => {
    const input: BusinessTaxInput = {
      entityType: 'domestic_company',
      financialYear: '2025-26',
      revenue: 1000000, // 10L
      otherIncome: 0,
      operatingExpenses: 0,
      employeeExpenses: 0,
      rent: 0,
      interestExpense: 0,
      depreciation: 0,
      otherExpenses: 0,
      disallowableExpenses: 0,
      eligibleDeductions: 0,
      broughtForwardLoss: 0,
      unabsorbedDepreciation: 0,
      bookProfit: 1000000,
      companyRegime: 'sec_115baa',
      taxPaid: 0
    };
    const result = businessService.calculateBusinessTax(input);
    expect(result.baseTax).toBe(220000); // 22% of 10L
    expect(result.surcharge.rate).toBe(0.10); // flat 10%
    expect(result.surcharge.amount).toBe(22000);
  });

  // 11. A sole proprietor uses individual slab rates, not corporate rates.
  it('should tax sole proprietor at individual slab rates', () => {
    // Checked via component workflow integration, but we can verify here that Individual Slabs are indeed progressive
    const input: IndividualTaxInput = {
      financialYear: '2025-26',
      residentialStatus: 'resident',
      ageCategory: 'below_60',
      taxRegime: 'new',
      employmentType: 'self_employed',
      grossSalary: 0,
      pensionIncome: 0,
      businessIncome: 1000000,
      rentalIncome: 0,
      interestIncome: 0,
      dividendIncome: 0,
      otherIncome: 0,
      deductionsOldRegime: { section80C: 0, section80D: 0, section24b: 0, other80Deductions: 0 },
      deductionsNewRegime: { section80CCD2: 0, otherDeductions: 0 },
      specialRateIncome: { longTermCapitalGains: 0, shortTermCapitalGains: 0, otherSpecialIncome: 0 },
      taxPaid: 0
    };
    const result = individualService.calculateTax(input);
    expect(result.baseTaxOnNormalIncome).toBe(40000); // 4L at 0%, 4L at 5% = 20k, 2L at 10% = 20k, total 40k.
  });

  // 12. Cess is 4% of tax plus surcharge after rebate.
  it('should calculate Cess at 4% of (tax + surcharge) after rebate', () => {
    const input: IndividualTaxInput = {
      financialYear: '2025-26',
      residentialStatus: 'resident',
      ageCategory: 'below_60',
      taxRegime: 'new',
      employmentType: 'self_employed',
      grossSalary: 0,
      pensionIncome: 0,
      businessIncome: 1500000, // 40k (to 12L) + 3L at 15% (12-15L) = 45k, total 105k base tax. No rebate because > 12L.
      rentalIncome: 0,
      interestIncome: 0,
      dividendIncome: 0,
      otherIncome: 0,
      deductionsOldRegime: { section80C: 0, section80D: 0, section24b: 0, other80Deductions: 0 },
      deductionsNewRegime: { section80CCD2: 0, otherDeductions: 0 },
      specialRateIncome: { longTermCapitalGains: 0, shortTermCapitalGains: 0, otherSpecialIncome: 0 },
      taxPaid: 0
    };
    const result = individualService.calculateTax(input);
    expect(result.taxAfterRebate).toBe(105000);
    expect(result.cess).toBe(4200); // 4% of 105,000
  });

  // 13. Tax liability never becomes negative.
  it('should prevent tax liability from becoming negative', () => {
    const input: IndividualTaxInput = {
      financialYear: '2025-26',
      residentialStatus: 'resident',
      ageCategory: 'below_60',
      taxRegime: 'new',
      employmentType: 'self_employed',
      grossSalary: 0,
      pensionIncome: 0,
      businessIncome: 0,
      rentalIncome: 0,
      interestIncome: 0,
      dividendIncome: 0,
      otherIncome: 0,
      deductionsOldRegime: { section80C: 10000, section80D: 0, section24b: 0, other80Deductions: 0 },
      deductionsNewRegime: { section80CCD2: 0, otherDeductions: 0 },
      specialRateIncome: { longTermCapitalGains: 0, shortTermCapitalGains: 0, otherSpecialIncome: 0 },
      taxPaid: 0
    };
    const result = individualService.calculateTax(input);
    expect(result.grossTaxLiability).toBe(0);
  });

  // 14. TDS greater than final liability produces an estimated refund.
  it('should produce estimated refund when TDS/advance tax paid exceeds liability', () => {
    const input: IndividualTaxInput = {
      financialYear: '2025-26',
      residentialStatus: 'resident',
      ageCategory: 'below_60',
      taxRegime: 'new',
      employmentType: 'self_employed',
      grossSalary: 0,
      pensionIncome: 0,
      businessIncome: 1500000, // tax is 1,05,000 + 4,200 cess = 1,09,200
      rentalIncome: 0,
      interestIncome: 0,
      dividendIncome: 0,
      otherIncome: 0,
      deductionsOldRegime: { section80C: 0, section80D: 0, section24b: 0, other80Deductions: 0 },
      deductionsNewRegime: { section80CCD2: 0, otherDeductions: 0 },
      specialRateIncome: { longTermCapitalGains: 0, shortTermCapitalGains: 0, otherSpecialIncome: 0 },
      taxPaid: 120000 // excess prepaid
    };
    const result = individualService.calculateTax(input);
    expect(result.grossTaxLiability).toBe(109200);
    expect(result.netTaxPayable).toBe(-10800); // 109200 - 120000 = -10800 (refund)
  });

  // 15. MAT or AMT comparison selects the correct higher liability when applicable.
  it('should choose corporate MAT when MAT is higher than normal company tax', () => {
    const input: BusinessTaxInput = {
      entityType: 'domestic_company',
      financialYear: '2025-26',
      revenue: 1000000, // Taxable profit is low
      otherIncome: 0,
      operatingExpenses: 900000, // normal tax base is 100,000 (tax is ~26,000)
      employeeExpenses: 0,
      rent: 0,
      interestExpense: 0,
      depreciation: 0,
      otherExpenses: 0,
      disallowableExpenses: 0,
      eligibleDeductions: 0,
      broughtForwardLoss: 0,
      unabsorbedDepreciation: 0,
      bookProfit: 500000, // book profit is high (MAT base is 500,000)
      companyRegime: 'turnover_25', // 25% base rate
      taxPaid: 0
    };
    const result = businessService.calculateBusinessTax(input);
    expect(result.normalTaxLiability).toBe(26000); // (25k + 1k cess)
    expect(result.matOrAmtLiability).toBe(78000); // 15% of 500k = 75k + 3k cess = 78k
    expect(result.finalEstimatedTaxLiability).toBe(78000); // MAT applied
    expect(result.matOrAmtApplied).toBe(true);
  });

  // 16. Marginal relief prevents tax plus surcharge from increasing by more than the income above threshold.
  it('should apply individual surcharge marginal relief at ₹50L threshold', () => {
    // Surcharge limit is 50L. Let's test income slightly above 50L: e.g. 50,01,000.
    // Under New Regime:
    // Tax on 50,00,000:
    // 0-4L: 0
    // 4L-8L: 20k
    // 8L-12L: 40k
    // 12L-16L: 60k
    // 16L-20L: 80k
    // 20L-24L: 100k
    // 24L-50L: 26L * 30% = 7,80,000
    // Base Tax at 50L = 10,80,000. Surcharge = 0. Total = 10,80,000.
    // At 50,01,000:
    // Base Tax = 10,80,000 + 300 = 10,80,300.
    // Surcharge (10%) = 1,08,030.
    // Total before relief = 11,88,330.
    // Excess income is 1,000.
    // Capped total = Total at 50L + Excess = 10,80,000 + 1,000 = 10,81,000.
    // Surcharge should be adjusted so total matches 10,81,000.
    // Adjusted Surcharge = Capped Total - Base Tax = 10,81,000 - 10,80,300 = 700.
    // Surcharge marginal relief = 1,08,030 - 700 = 1,07,330.
    const input: IndividualTaxInput = {
      financialYear: '2025-26',
      residentialStatus: 'resident',
      ageCategory: 'below_60',
      taxRegime: 'new',
      employmentType: 'self_employed',
      grossSalary: 0,
      pensionIncome: 0,
      businessIncome: 5001000,
      rentalIncome: 0,
      interestIncome: 0,
      dividendIncome: 0,
      otherIncome: 0,
      deductionsOldRegime: { section80C: 0, section80D: 0, section24b: 0, other80Deductions: 0 },
      deductionsNewRegime: { section80CCD2: 0, otherDeductions: 0 },
      specialRateIncome: { longTermCapitalGains: 0, shortTermCapitalGains: 0, otherSpecialIncome: 0 },
      taxPaid: 0
    };
    const result = individualService.calculateTax(input);
    expect(result.surcharge.marginalRelief).toBeGreaterThan(0);
    expect(result.taxAfterRebate + result.surcharge.amount).toBe(1081000);
  });
});
