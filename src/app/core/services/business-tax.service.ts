import { Injectable } from '@angular/core';
import { BusinessTaxInput, BusinessTaxResult, SurchargeResult, IndividualTaxInput } from '../models/tax.models';
import { TAX_RULES_AY_2026_27 } from '../constants/tax-rules-ay-2026-27';
import { IndividualTaxService } from './individual-tax.service';

@Injectable({
  providedIn: 'root'
})
export class BusinessTaxService {

  constructor(private individualTaxService: IndividualTaxService) {}

  calculateBusinessTax(input: BusinessTaxInput): BusinessTaxResult {
    const rules = TAX_RULES_AY_2026_27.company;
    const partRules = TAX_RULES_AY_2026_27.partnership;

    const revenue = input.revenue || 0;
    const otherIncome = input.otherIncome || 0;
    
    // Total Expenses
    const operatingExpenses = input.operatingExpenses || 0;
    const employeeExpenses = input.employeeExpenses || 0;
    const rent = input.rent || 0;
    const interestExpense = input.interestExpense || 0;
    const depreciation = input.depreciation || 0;
    const otherExpenses = input.otherExpenses || 0;

    const totalExpenses = operatingExpenses + employeeExpenses + rent + interestExpense + depreciation + otherExpenses;
    const accountingProfit = (revenue + otherIncome) - totalExpenses;

    // Taxable Profit Adjustments
    const disallowableExpenses = input.disallowableExpenses || 0;
    const eligibleDeductions = input.eligibleDeductions || 0;

    // Unadjusted taxable profit
    let tempProfit = accountingProfit + disallowableExpenses - eligibleDeductions;

    // Apply loss offsets
    let lossesOffset = 0;
    const broughtForwardLoss = input.broughtForwardLoss || 0;
    if (tempProfit > 0 && broughtForwardLoss > 0) {
      lossesOffset = Math.min(tempProfit, broughtForwardLoss);
      tempProfit -= lossesOffset;
    }

    // Apply unabsorbed depreciation offset
    let depreciationOffset = 0;
    const unabsorbedDepreciation = input.unabsorbedDepreciation || 0;
    if (tempProfit > 0 && unabsorbedDepreciation > 0) {
      depreciationOffset = Math.min(tempProfit, unabsorbedDepreciation);
      tempProfit -= depreciationOffset;
    }

    const taxableProfit = Math.max(0, tempProfit);

    let baseTax = 0;
    let surchargeRate = 0;
    let surchargeAmount = 0;
    let surchargeMarginalRelief = 0;
    let cess = 0;
    let normalTaxLiability = 0;
    let matOrAmtLiability = 0;
    let matOrAmtApplied = false;
    let finalEstimatedTaxLiability = 0;

    const explanation: string[] = [];
    explanation.push(`Revenue: ₹${revenue.toLocaleString('en-IN')}`);
    explanation.push(`Other Income: ₹${otherIncome.toLocaleString('en-IN')}`);
    explanation.push(`Total Operating/Financial Expenses: -₹${totalExpenses.toLocaleString('en-IN')}`);
    explanation.push(`Accounting Profit (computed): ₹${accountingProfit.toLocaleString('en-IN')}`);
    if (disallowableExpenses > 0) {
      explanation.push(`Disallowable Expenses added back: +₹${disallowableExpenses.toLocaleString('en-IN')}`);
    }
    if (eligibleDeductions > 0) {
      explanation.push(`Eligible Deductions subtracted: -₹${eligibleDeductions.toLocaleString('en-IN')}`);
    }
    if (lossesOffset > 0) {
      explanation.push(`Brought Forward Losses offset: -₹${lossesOffset.toLocaleString('en-IN')}`);
    }
    if (depreciationOffset > 0) {
      explanation.push(`Unabsorbed Depreciation offset: -₹${depreciationOffset.toLocaleString('en-IN')}`);
    }
    explanation.push(`Taxable Profit: ₹${taxableProfit.toLocaleString('en-IN')}`);

    if (input.entityType === 'partnership_firm' || input.entityType === 'llp') {
      // Base Tax = 30% of taxable profit
      baseTax = Math.round(taxableProfit * partRules.baseTaxRate);
      explanation.push(`Partnership / LLP Base Tax (30% of Taxable Profit): ₹${baseTax.toLocaleString('en-IN')}`);

      // Surcharge = 12% if income > 1Cr
      if (taxableProfit > partRules.surchargeThreshold) {
        surchargeRate = partRules.surchargeRate;
        surchargeAmount = Math.round(baseTax * surchargeRate);

        // Marginal Relief at 1Cr
        const taxAtThreshold = Math.round(partRules.surchargeThreshold * partRules.baseTaxRate);
        const excessIncome = taxableProfit - partRules.surchargeThreshold;
        const cappedTotal = taxAtThreshold + excessIncome; // Surcharge at threshold is 0
        const actualTotal = baseTax + surchargeAmount;

        if (actualTotal > cappedTotal) {
          surchargeMarginalRelief = actualTotal - cappedTotal;
          surchargeAmount = Math.max(0, surchargeAmount - surchargeMarginalRelief);
          explanation.push(`Surcharge (12%): ₹${(baseTax * surchargeRate).toLocaleString('en-IN')} reduced by Marginal Relief of ₹${surchargeMarginalRelief.toLocaleString('en-IN')} (Net Surcharge: ₹${surchargeAmount.toLocaleString('en-IN')})`);
        } else {
          explanation.push(`Surcharge (12%): ₹${surchargeAmount.toLocaleString('en-IN')}`);
        }
      }

      // Cess (4%)
      cess = Math.round((baseTax + surchargeAmount) * partRules.cessRate);
      normalTaxLiability = baseTax + surchargeAmount + cess;
      explanation.push(`Health & Education Cess (4%): ₹${cess.toLocaleString('en-IN')}`);
      explanation.push(`Total Normal Tax: ₹${normalTaxLiability.toLocaleString('en-IN')}`);

      // Alternative Minimum Tax (AMT) = 18.5% of adjusted book profit
      const bookProfit = input.bookProfit || taxableProfit; // Default to taxableProfit if not entered
      let baseAmt = Math.round(bookProfit * partRules.amtRate);
      let amtSurcharge = 0;
      if (bookProfit > partRules.surchargeThreshold) {
        amtSurcharge = Math.round(baseAmt * partRules.surchargeRate);
        
        // Marginal relief for AMT Surcharge
        const amtAtThreshold = Math.round(partRules.surchargeThreshold * partRules.amtRate);
        const excess = bookProfit - partRules.surchargeThreshold;
        const cappedAmt = amtAtThreshold + excess;
        const actualAmt = baseAmt + amtSurcharge;
        if (actualAmt > cappedAmt) {
          const relief = actualAmt - cappedAmt;
          amtSurcharge = Math.max(0, amtSurcharge - relief);
        }
      }
      const amtCess = Math.round((baseAmt + amtSurcharge) * partRules.cessRate);
      matOrAmtLiability = baseAmt + amtSurcharge + amtCess;
      explanation.push(`Alternative Minimum Tax (AMT) (18.5% of Adjusted Book Profit ₹${bookProfit.toLocaleString('en-IN')}): ₹${matOrAmtLiability.toLocaleString('en-IN')}`);

      // Select higher of Normal Tax and AMT
      if (matOrAmtLiability > normalTaxLiability) {
        finalEstimatedTaxLiability = matOrAmtLiability;
        matOrAmtApplied = true;
        explanation.push(`Final Tax Liability is set to AMT of ₹${finalEstimatedTaxLiability.toLocaleString('en-IN')} since it is higher than the Normal Tax of ₹${normalTaxLiability.toLocaleString('en-IN')}.`);
      } else {
        finalEstimatedTaxLiability = normalTaxLiability;
        matOrAmtApplied = false;
        explanation.push(`Final Tax Liability is set to Normal Tax of ₹${finalEstimatedTaxLiability.toLocaleString('en-IN')} since it is higher than the AMT of ₹${matOrAmtLiability.toLocaleString('en-IN')}.`);
      }

    } else if (input.entityType === 'domestic_company') {
      // Determine Company Tax Rate
      let companyRate = rules.standardRate;
      let isConcessional = false;

      if (input.companyRegime === 'sec_115bab') {
        companyRate = rules.sec115BABRate; // 15%
        isConcessional = true;
      } else if (input.companyRegime === 'sec_115baa') {
        companyRate = rules.sec115BAARate; // 22%
        isConcessional = true;
      } else if (input.companyRegime === 'sec_115ba') {
        companyRate = rules.sec115BARate; // 25%
      } else if (input.companyRegime === 'turnover_25') {
        companyRate = rules.turnoverBasedRate; // 25%
      } else {
        companyRate = rules.standardRate; // 30%
      }

      baseTax = Math.round(taxableProfit * companyRate);
      explanation.push(`Company Base Tax (${(companyRate * 100).toFixed(0)}% based on select regime '${input.companyRegime}'): ₹${baseTax.toLocaleString('en-IN')}`);

      // Surcharge Calculation
      if (isConcessional) {
        // Concessional sections have flat 10% surcharge
        surchargeRate = rules.sec115BAASurchargeRate; // 10%
        surchargeAmount = Math.round(baseTax * surchargeRate);
        explanation.push(`Surcharge (10% flat under concessional Sec 115BAA/BAB): ₹${surchargeAmount.toLocaleString('en-IN')}`);
      } else {
        // Regular Company Surcharge thresholds (1Cr and 10Cr)
        if (taxableProfit > 100000000) { // > 10Cr
          surchargeRate = 0.12;
          surchargeAmount = Math.round(baseTax * surchargeRate);

          // Marginal Relief at 10Cr
          // Surcharge is 7% at 10Cr
          const taxAt10Cr = Math.round(100000000 * companyRate);
          const surchargeAt10Cr = Math.round(taxAt10Cr * 0.07);
          const totalAt10Cr = taxAt10Cr + surchargeAt10Cr;
          const excessIncome = taxableProfit - 100000000;
          const cappedTotal = totalAt10Cr + excessIncome;
          const actualTotal = baseTax + surchargeAmount;

          if (actualTotal > cappedTotal) {
            surchargeMarginalRelief = actualTotal - cappedTotal;
            surchargeAmount = Math.max(0, surchargeAmount - surchargeMarginalRelief);
            explanation.push(`Surcharge (12%): ₹${(baseTax * surchargeRate).toLocaleString('en-IN')} reduced by Marginal Relief of ₹${surchargeMarginalRelief.toLocaleString('en-IN')} (Net Surcharge: ₹${surchargeAmount.toLocaleString('en-IN')})`);
          } else {
            explanation.push(`Surcharge (12%): ₹${surchargeAmount.toLocaleString('en-IN')}`);
          }

        } else if (taxableProfit > 10000000) { // > 1Cr and <= 10Cr
          surchargeRate = 0.07;
          surchargeAmount = Math.round(baseTax * surchargeRate);

          // Marginal Relief at 1Cr
          // Surcharge is 0% at 1Cr
          const taxAt1Cr = Math.round(10000000 * companyRate);
          const totalAt1Cr = taxAt1Cr; // Surcharge at 1Cr is 0
          const excessIncome = taxableProfit - 10000000;
          const cappedTotal = totalAt1Cr + excessIncome;
          const actualTotal = baseTax + surchargeAmount;

          if (actualTotal > cappedTotal) {
            surchargeMarginalRelief = actualTotal - cappedTotal;
            surchargeAmount = Math.max(0, surchargeAmount - surchargeMarginalRelief);
            explanation.push(`Surcharge (7%): ₹${(baseTax * surchargeRate).toLocaleString('en-IN')} reduced by Marginal Relief of ₹${surchargeMarginalRelief.toLocaleString('en-IN')} (Net Surcharge: ₹${surchargeAmount.toLocaleString('en-IN')})`);
          } else {
            explanation.push(`Surcharge (7%): ₹${surchargeAmount.toLocaleString('en-IN')}`);
          }
        }
      }

      // Cess (4%)
      cess = Math.round((baseTax + surchargeAmount) * rules.cessRate);
      normalTaxLiability = baseTax + surchargeAmount + cess;
      explanation.push(`Health & Education Cess (4%): ₹${cess.toLocaleString('en-IN')}`);
      explanation.push(`Total Normal corporate tax liability: ₹${normalTaxLiability.toLocaleString('en-IN')}`);

      // MAT computation
      if (isConcessional) {
        matOrAmtLiability = 0;
        matOrAmtApplied = false;
        finalEstimatedTaxLiability = normalTaxLiability;
        explanation.push(`Concessional corporate tax regimes (Sections 115BAA & 115BAB) are exempt from Minimum Alternate Tax (MAT).`);
        explanation.push(`Final Tax Liability is set to Normal Tax: ₹${finalEstimatedTaxLiability.toLocaleString('en-IN')}.`);
      } else {
        const bookProfit = input.bookProfit || taxableProfit;
        const baseMat = Math.round(bookProfit * rules.matRate); // 15%
        let matSurchargeRate = 0;
        let matSurcharge = 0;

        if (bookProfit > 100000000) { // > 10Cr
          matSurchargeRate = 0.12;
        } else if (bookProfit > 10000000) { // > 1Cr
          matSurchargeRate = 0.07;
        }

        if (matSurchargeRate > 0) {
          matSurcharge = Math.round(baseMat * matSurchargeRate);
          
          // Marginal relief for MAT surcharge
          const activeThresh = bookProfit > 100000000 ? 100000000 : 10000000;
          const lowerRate = activeThresh === 100000000 ? 0.07 : 0.00;
          const matAtThreshold = Math.round(activeThresh * rules.matRate);
          const surchargeAtThreshold = Math.round(matAtThreshold * lowerRate);
          const totalAtThresh = matAtThreshold + surchargeAtThreshold;
          const excess = bookProfit - activeThresh;
          const cappedTotal = totalAtThresh + excess;
          const actualTotal = baseMat + matSurcharge;

          if (actualTotal > cappedTotal) {
            const relief = actualTotal - cappedTotal;
            matSurcharge = Math.max(0, matSurcharge - relief);
          }
        }

        const matCess = Math.round((baseMat + matSurcharge) * rules.cessRate);
        matOrAmtLiability = baseMat + matSurcharge + matCess;
        explanation.push(`Minimum Alternate Tax (MAT) (15% of Book Profit ₹${bookProfit.toLocaleString('en-IN')}): ₹${matOrAmtLiability.toLocaleString('en-IN')}`);

        // Higher of corporate tax and MAT
        if (matOrAmtLiability > normalTaxLiability) {
          finalEstimatedTaxLiability = matOrAmtLiability;
          matOrAmtApplied = true;
          explanation.push(`Final Tax Liability is set to MAT of ₹${finalEstimatedTaxLiability.toLocaleString('en-IN')} since it is higher than the Normal Corporate Tax of ₹${normalTaxLiability.toLocaleString('en-IN')}.`);
        } else {
          finalEstimatedTaxLiability = normalTaxLiability;
          matOrAmtApplied = false;
          explanation.push(`Final Tax Liability is set to Normal Corporate Tax of ₹${finalEstimatedTaxLiability.toLocaleString('en-IN')} since it is higher than the MAT of ₹${matOrAmtLiability.toLocaleString('en-IN')}.`);
        }
      }
    }

    const netTaxPayable = finalEstimatedTaxLiability - (input.taxPaid || 0);
    const effectiveTaxRateOnTaxable = taxableProfit > 0 ? (finalEstimatedTaxLiability / taxableProfit) * 100 : 0;
    const effectiveTaxRateOnAccounting = accountingProfit > 0 ? (finalEstimatedTaxLiability / accountingProfit) * 100 : 0;
    const estimatedPostTaxProfit = accountingProfit - finalEstimatedTaxLiability;

    return {
      entityType: input.entityType,
      revenue,
      otherIncome,
      totalExpenses,
      accountingProfit,
      disallowableExpenses,
      eligibleDeductions,
      lossesOffset,
      depreciationOffset,
      taxableProfit,
      baseTax,
      surcharge: {
        rate: surchargeRate,
        amount: surchargeAmount,
        marginalRelief: surchargeMarginalRelief
      },
      cess,
      normalTaxLiability,
      matOrAmtLiability,
      matOrAmtApplied,
      finalEstimatedTaxLiability,
      taxPaid: input.taxPaid || 0,
      netTaxPayable,
      effectiveTaxRateOnTaxable,
      effectiveTaxRateOnAccounting,
      estimatedPostTaxProfit,
      explanation
    };
  }
}
