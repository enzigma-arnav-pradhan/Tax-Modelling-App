import { Injectable } from '@angular/core';
import { TaxpayerType, TaxSlab, SlabTaxResult, SurchargeResult, RebateResult, IndividualTaxInput, IndividualTaxResult } from '../models/tax.models';
import { TAX_RULES_AY_2026_27 } from '../constants/tax-rules-ay-2026-27';

@Injectable({
  providedIn: 'root'
})
export class IndividualTaxService {

  calculateProgressiveTax(taxableIncome: number, slabs: TaxSlab[]): SlabTaxResult {
    let totalTax = 0;
    const breakdown: SlabTaxResult['breakdown'] = [];

    for (let i = 0; i < slabs.length; i++) {
      const slab = slabs[i];
      const min = slab.min;
      const max = slab.max;
      const rate = slab.rate;

      let taxableAmountInSlab = 0;
      if (taxableIncome > min) {
        if (max === null) {
          taxableAmountInSlab = taxableIncome - min;
        } else {
          taxableAmountInSlab = Math.min(taxableIncome, max) - min;
        }
      }

      const taxAmount = taxableAmountInSlab * rate;
      totalTax += taxAmount;

      const label = max === null 
        ? `Above ₹${(min / 100000).toFixed(1).replace('.0', '')}L` 
        : `₹${(min / 100000).toFixed(1).replace('.0', '')}L to ₹${(max / 100000).toFixed(1).replace('.0', '')}L`;

      breakdown.push({
        label,
        taxableAmountInSlab,
        rate,
        taxAmount
      });
    }

    return {
      totalTax: Math.round(totalTax),
      breakdown
    };
  }

  calculateTax(input: IndividualTaxInput): IndividualTaxResult {
    const rules = TAX_RULES_AY_2026_27.individual;
    
    // Determine standard deduction limit based on regime
    // New regime: ₹75,000. Old regime: ₹50,000.
    const isNewRegime = input.taxRegime === 'new';
    const stdDeductionLimit = isNewRegime ? rules.standardDeduction : 50000;

    // Standard deduction is applicable to Salary or Pension income
    const salaryOrPension = (input.grossSalary || 0) + (input.pensionIncome || 0);
    const standardDeduction = salaryOrPension > 0 ? Math.min(salaryOrPension, stdDeductionLimit) : 0;

    // Business profit does NOT receive standard deduction
    const businessIncome = input.businessIncome || 0;
    const rentalIncome = input.rentalIncome || 0;
    const interestIncome = input.interestIncome || 0;
    const dividendIncome = input.dividendIncome || 0;
    const otherIncome = input.otherIncome || 0;

    // Gross Total Income (excluding special-rate income)
    const grossTotalIncome = salaryOrPension + businessIncome + rentalIncome + interestIncome + dividendIncome + otherIncome;

    // Deductions: Old regime (80C, 80D, 24b, etc.) or New regime deductions (80CCD2, etc.)
    let otherDeductions = 0;
    if (isNewRegime) {
      otherDeductions = (input.deductionsNewRegime?.section80CCD2 || 0) + (input.deductionsNewRegime?.otherDeductions || 0);
    } else {
      otherDeductions = (input.deductionsOldRegime?.section80C || 0) + 
                        (input.deductionsOldRegime?.section80D || 0) + 
                        (input.deductionsOldRegime?.section24b || 0) + 
                        (input.deductionsOldRegime?.other80Deductions || 0);
    }

    // Deductions cannot reduce normal taxable income below zero
    const maxDeductions = Math.max(0, grossTotalIncome - standardDeduction);
    otherDeductions = Math.min(otherDeductions, maxDeductions);

    const taxableNormalIncome = Math.max(0, grossTotalIncome - standardDeduction - otherDeductions);

    // Special-rate income (LTCG, STCG, etc.)
    const ltcg = input.specialRateIncome?.longTermCapitalGains || 0;
    const stcg = input.specialRateIncome?.shortTermCapitalGains || 0;
    const otherSpecial = input.specialRateIncome?.otherSpecialIncome || 0;
    const specialRateIncome = ltcg + stcg + otherSpecial;

    // Base Tax on normal income (progressive slabs)
    let slabs: TaxSlab[];
    if (isNewRegime) {
      slabs = rules.newRegimeSlabs;
    } else {
      if (input.residentialStatus === 'non_resident') {
        slabs = rules.oldRegimeSlabsBelow60; // non-residents do not get senior citizen benefits
      } else {
        if (input.ageCategory === 'senior') {
          slabs = rules.oldRegimeSlabsSenior;
        } else if (input.ageCategory === 'super_senior') {
          slabs = rules.oldRegimeSlabsSuperSenior;
        } else {
          slabs = rules.oldRegimeSlabsBelow60;
        }
      }
    }

    const slabResult = this.calculateProgressiveTax(taxableNormalIncome, slabs);
    const baseTaxOnNormalIncome = slabResult.totalTax;

    // Base Tax on special income: LTCG @ 12.5%, STCG @ 20%, other special @ 30%
    const ltcgTax = Math.round(ltcg * 0.125);
    const stcgTax = Math.round(stcg * 0.20);
    const otherSpecialTax = Math.round(otherSpecial * 0.30);
    const baseTaxOnSpecialIncome = ltcgTax + stcgTax + otherSpecialTax;

    const taxBeforeRebate = baseTaxOnNormalIncome + baseTaxOnSpecialIncome;

    // Rebate 87A calculation
    let rebateAmount = 0;
    let rebateMarginalRelief = 0;
    const isResident = input.residentialStatus === 'resident';

    if (isNewRegime) {
      // New Regime: limit is ₹12L
      if (isResident) {
        if (taxableNormalIncome <= rules.newRegimeRebate.incomeLimit) {
          // Rebate is lower of base tax on normal income or ₹60,000
          rebateAmount = Math.min(baseTaxOnNormalIncome, rules.newRegimeRebate.maxRebate);
        } else {
          // Marginal relief near ₹12,00,000 limit
          // If taxable normal income slightly exceeds 12L (e.g. 12.05L)
          // Tax on 12L is 60,000. Rebate is 60,000. Net tax is 0.
          // Tax on 12.05L is 60,000 + 15% of 5,000 = 60,750.
          // Excess income above 12L is 5,000.
          // Tax payable shouldn't exceed excess income.
          // So capped tax = 5,000. Relief = 60,750 - 5,000 = 55,750.
          const excessIncome = taxableNormalIncome - rules.newRegimeRebate.incomeLimit;
          if (baseTaxOnNormalIncome > excessIncome) {
            rebateMarginalRelief = baseTaxOnNormalIncome - excessIncome;
            rebateAmount = rebateMarginalRelief;
          }
        }
      }
    } else {
      // Old Regime: limit is ₹5L
      if (isResident && taxableNormalIncome <= rules.oldRegimeRebate.incomeLimit) {
        rebateAmount = Math.min(baseTaxOnNormalIncome, rules.oldRegimeRebate.maxRebate);
      }
    }

    const taxAfterRebate = Math.max(0, taxBeforeRebate - rebateAmount);

    // Surcharge and Surcharge Marginal Relief
    let totalTaxableIncome = taxableNormalIncome + specialRateIncome;
    let surchargeRate = 0;
    let surchargeAmount = 0;
    let surchargeMarginalRelief = 0;

    const surchargeRules = isNewRegime ? rules.newRegimeSurcharge : rules.oldRegimeSurcharge;
    
    // Find matching surcharge rate
    for (let i = surchargeRules.length - 1; i >= 0; i--) {
      if (totalTaxableIncome > surchargeRules[i].threshold) {
        surchargeRate = surchargeRules[i].rate;
        break;
      }
    }

    if (surchargeRate > 0) {
      surchargeAmount = Math.round(taxAfterRebate * surchargeRate);

      // Marginal Relief at surcharge thresholds (₹50L, ₹1Cr, ₹2Cr, ₹5Cr)
      // Find the highest threshold exceeded
      let activeThreshold = 0;
      for (const rule of surchargeRules) {
        if (totalTaxableIncome > rule.threshold) {
          activeThreshold = rule.threshold;
        }
      }

      if (activeThreshold > 0) {
        // Calculate tax + surcharge at the threshold
        const taxAtThreshold = this.calculateTaxAtIncome(activeThreshold, input);
        const lowerSurchargeRate = this.getSurchargeRateForIncome(activeThreshold, surchargeRules);
        const surchargeAtThreshold = Math.round(taxAtThreshold * lowerSurchargeRate);
        const totalAtThreshold = taxAtThreshold + surchargeAtThreshold;

        // Capped total liability = total liability at threshold + excess income
        const excessIncome = totalTaxableIncome - activeThreshold;
        const cappedTotal = totalAtThreshold + excessIncome;
        const actualTotal = taxAfterRebate + surchargeAmount;

        if (actualTotal > cappedTotal) {
          surchargeMarginalRelief = actualTotal - cappedTotal;
          surchargeAmount = Math.max(0, surchargeAmount - surchargeMarginalRelief);
        }
      }
    }

    // Health and Education Cess (4%)
    const cess = Math.round((taxAfterRebate + surchargeAmount) * rules.cessRate);
    const grossTaxLiability = taxAfterRebate + surchargeAmount + cess;

    const netTaxPayable = grossTaxLiability - (input.taxPaid || 0);

    const explanation: string[] = [];
    explanation.push(`Gross Total Income: ₹${grossTotalIncome.toLocaleString('en-IN')}`);
    if (standardDeduction > 0) {
      explanation.push(`Standard Deduction: -₹${standardDeduction.toLocaleString('en-IN')} (applied to Salary/Pension)`);
    }
    if (otherDeductions > 0) {
      explanation.push(`Other Deductions: -₹${otherDeductions.toLocaleString('en-IN')}`);
    }
    explanation.push(`Taxable Normal Income: ₹${taxableNormalIncome.toLocaleString('en-IN')}`);
    
    if (specialRateIncome > 0) {
      explanation.push(`Special-Rate Income: ₹${specialRateIncome.toLocaleString('en-IN')}`);
      explanation.push(`Tax on Special-Rate Income: ₹${baseTaxOnSpecialIncome.toLocaleString('en-IN')} (calculated separately)`);
    }

    explanation.push(`Base Tax on Normal Income (slab-by-slab): ₹${baseTaxOnNormalIncome.toLocaleString('en-IN')}`);
    
    if (rebateAmount > 0) {
      if (rebateMarginalRelief > 0) {
        explanation.push(`Section 87A Rebate (with Marginal Relief): -₹${rebateAmount.toLocaleString('en-IN')}`);
      } else {
        explanation.push(`Section 87A Rebate: -₹${rebateAmount.toLocaleString('en-IN')}`);
      }
    }
    if (surchargeAmount > 0) {
      explanation.push(`Surcharge (${(surchargeRate * 100).toFixed(0)}%): ₹${surchargeAmount.toLocaleString('en-IN')}`);
      if (surchargeMarginalRelief > 0) {
        explanation.push(`Surcharge Marginal Relief granted: -₹${surchargeMarginalRelief.toLocaleString('en-IN')}`);
      }
    }
    explanation.push(`Health and Education Cess (4%): ₹${cess.toLocaleString('en-IN')}`);
    explanation.push(`Gross Tax Liability: ₹${grossTaxLiability.toLocaleString('en-IN')}`);
    if (input.taxPaid > 0) {
      explanation.push(`Tax Already Deducted/Paid (TDS/Advance Tax): -₹${input.taxPaid.toLocaleString('en-IN')}`);
    }
    explanation.push(netTaxPayable >= 0 
      ? `Net Tax Payable: ₹${netTaxPayable.toLocaleString('en-IN')}` 
      : `Estimated Refund: ₹${Math.abs(netTaxPayable).toLocaleString('en-IN')}`);

    const effectiveTaxRate = grossTotalIncome > 0 ? (grossTaxLiability / (grossTotalIncome + specialRateIncome)) * 100 : 0;
    const averageMonthlyTax = Math.round(grossTaxLiability / 12);
    const annualPostTaxIncome = (grossTotalIncome + specialRateIncome) - grossTaxLiability;
    const monthlyPostTaxIncome = Math.round(annualPostTaxIncome / 12);

    return {
      regime: isNewRegime ? 'new' : 'old',
      grossTotalIncome,
      standardDeduction,
      otherDeductions,
      taxableNormalIncome,
      specialRateIncome,
      baseTaxOnNormalIncome,
      baseTaxOnSpecialIncome,
      taxBeforeRebate,
      rebate87A: {
        rate: isNewRegime ? 1.00 : 1.00,
        amount: rebateAmount,
        marginalRelief: rebateMarginalRelief
      },
      taxAfterRebate,
      surcharge: {
        rate: surchargeRate,
        amount: surchargeAmount,
        marginalRelief: surchargeMarginalRelief
      },
      cess,
      grossTaxLiability,
      taxPaid: input.taxPaid || 0,
      netTaxPayable,
      effectiveTaxRate,
      averageMonthlyTax,
      annualPostTaxIncome,
      monthlyPostTaxIncome,
      slabBreakdown: slabResult,
      explanation
    };
  }

  // Helper function to calculate tax at a specific income level (for Surcharge Marginal Relief)
  private calculateTaxAtIncome(incomeLevel: number, input: IndividualTaxInput): number {
    const rules = TAX_RULES_AY_2026_27.individual;
    const isNewRegime = input.taxRegime === 'new';
    
    // Apportion normal and special rates proportionally
    const totalIncome = (input.grossSalary || 0) + (input.pensionIncome || 0) + (input.businessIncome || 0) + 
                        (input.rentalIncome || 0) + (input.interestIncome || 0) + (input.dividendIncome || 0) + 
                        (input.otherIncome || 0) + (input.specialRateIncome?.longTermCapitalGains || 0) + 
                        (input.specialRateIncome?.shortTermCapitalGains || 0) + (input.specialRateIncome?.otherSpecialIncome || 0);

    if (totalIncome === 0) return 0;
    
    const normalRatio = ((input.grossSalary || 0) + (input.pensionIncome || 0) + (input.businessIncome || 0) + 
                         (input.rentalIncome || 0) + (input.interestIncome || 0) + (input.dividendIncome || 0) + 
                         (input.otherIncome || 0)) / totalIncome;
    const specialRatio = 1 - normalRatio;

    const normalIncomeAtLevel = incomeLevel * normalRatio;
    const specialIncomeAtLevel = incomeLevel * specialRatio;

    // Apply standard deduction
    const stdDeductionLimit = isNewRegime ? rules.standardDeduction : 50000;
    const salaryOrPension = ((input.grossSalary || 0) + (input.pensionIncome || 0)) * (normalIncomeAtLevel / Math.max(1, totalIncome * normalRatio));
    const standardDeduction = salaryOrPension > 0 ? Math.min(salaryOrPension, stdDeductionLimit) : 0;
    
    const taxableNormalAtLevel = Math.max(0, normalIncomeAtLevel - standardDeduction);

    let slabs: TaxSlab[];
    if (isNewRegime) {
      slabs = rules.newRegimeSlabs;
    } else {
      if (input.residentialStatus === 'non_resident') {
        slabs = rules.oldRegimeSlabsBelow60;
      } else {
        if (input.ageCategory === 'senior') {
          slabs = rules.oldRegimeSlabsSenior;
        } else if (input.ageCategory === 'super_senior') {
          slabs = rules.oldRegimeSlabsSuperSenior;
        } else {
          slabs = rules.oldRegimeSlabsBelow60;
        }
      }
    }

    const normalTax = this.calculateProgressiveTax(taxableNormalAtLevel, slabs).totalTax;

    // Special rate tax proportion
    const ltcgRatio = specialIncomeAtLevel * (input.specialRateIncome?.longTermCapitalGains || 0) / Math.max(1, input.specialRateIncome?.longTermCapitalGains || 0 + input.specialRateIncome?.shortTermCapitalGains || 0 + input.specialRateIncome?.otherSpecialIncome || 0);
    const stcgRatio = specialIncomeAtLevel * (input.specialRateIncome?.shortTermCapitalGains || 0) / Math.max(1, input.specialRateIncome?.longTermCapitalGains || 0 + input.specialRateIncome?.shortTermCapitalGains || 0 + input.specialRateIncome?.otherSpecialIncome || 0);
    const otherRatio = specialIncomeAtLevel * (input.specialRateIncome?.otherSpecialIncome || 0) / Math.max(1, input.specialRateIncome?.longTermCapitalGains || 0 + input.specialRateIncome?.shortTermCapitalGains || 0 + input.specialRateIncome?.otherSpecialIncome || 0);

    const specialTax = Math.round(ltcgRatio * 0.125 + stcgRatio * 0.20 + otherRatio * 0.30);

    const taxBeforeRebate = normalTax + specialTax;

    // Apply rebate
    let rebateAmount = 0;
    if (isNewRegime) {
      if (input.residentialStatus === 'resident' && taxableNormalAtLevel <= rules.newRegimeRebate.incomeLimit) {
        rebateAmount = Math.min(normalTax, rules.newRegimeRebate.maxRebate);
      }
    } else {
      if (input.residentialStatus === 'resident' && taxableNormalAtLevel <= rules.oldRegimeRebate.incomeLimit) {
        rebateAmount = Math.min(normalTax, rules.oldRegimeRebate.maxRebate);
      }
    }

    return Math.max(0, taxBeforeRebate - rebateAmount);
  }

  private getSurchargeRateForIncome(income: number, surchargeRules: { threshold: number; rate: number }[]): number {
    let rate = 0;
    for (let i = surchargeRules.length - 1; i >= 0; i--) {
      if (income > surchargeRules[i].threshold) {
        rate = surchargeRules[i].rate;
        break;
      }
    }
    return rate;
  }
}
