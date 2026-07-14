import { Injectable } from '@angular/core';
import { IncomeDetails, SlabBreakdown, TaxResult, TaxpayerType } from '../models/tax-data.model';

@Injectable({
  providedIn: 'root'
})
export class TaxCalculatorService {

  calculateTax(income: IncomeDetails): TaxResult {
    const taxpayerType = income.taxpayerType || 'individual';
    
    // Non-individual entities cannot earn salary income in the model
    const salary = taxpayerType === 'individual' ? (income.salaryIncome || 0) : 0;
    const business = income.businessIncome || 0;
    const rental = income.rentalIncome || 0;
    const interest = income.interestIncome || 0;
    const capitalGains = income.capitalGains || 0;

    const grossIncome = salary + business + rental + interest + capitalGains;
    
    // Standard deduction only applies to Salary under Individual
    const standardDeduction = salary > 0 ? Math.min(salary, 75000) : 0;
    const taxableIncome = Math.max(0, grossIncome - standardDeduction);

    let tax = 0;
    const slabBreakdown: SlabBreakdown[] = [];
    const explanation: string[] = [];

    explanation.push(`Gross Income calculated as: Salary (₹${salary.toLocaleString('en-IN')}) + Business (₹${business.toLocaleString('en-IN')}) + Rental (₹${rental.toLocaleString('en-IN')}) + Interest (₹${interest.toLocaleString('en-IN')}) + Capital Gains (₹${capitalGains.toLocaleString('en-IN')}) = ₹${grossIncome.toLocaleString('en-IN')}.`);

    if (standardDeduction > 0) {
      explanation.push(`Standard Deduction of ₹75,000 applied on Salary Income. Net Taxable Income = ₹${taxableIncome.toLocaleString('en-IN')}.`);
    } else {
      explanation.push(`Net Taxable Income is ₹${taxableIncome.toLocaleString('en-IN')} (no standard deduction applied).`);
    }

    let rebate = 0;
    let surchargeRate = 0;

    if (taxpayerType === 'individual') {
      // Slabs: 0-3L(0%), 3L-7L(5%), 7L-10L(10%), 10L-12L(15%), 12L-15L(20%), >15L(30%)
      const calculateSlab = (label: string, rateStr: string, limitMin: number, limitMax: number, rate: number) => {
        if (taxableIncome > limitMin) {
          const amountInSlab = Math.min(taxableIncome, limitMax) - limitMin;
          const taxInSlab = amountInSlab * rate;
          tax += taxInSlab;
          slabBreakdown.push({ label, amount: taxInSlab, rate: rateStr });
        } else {
          slabBreakdown.push({ label, amount: 0, rate: rateStr });
        }
      };

      calculateSlab('Up to ₹3L', '0%', 0, 300000, 0);
      calculateSlab('₹3L - ₹7L', '5%', 300000, 700000, 0.05);
      calculateSlab('₹7L - ₹10L', '10%', 700000, 1000000, 0.10);
      calculateSlab('₹10L - ₹12L', '15%', 1000000, 1200000, 0.15);
      calculateSlab('₹12L - ₹15L', '20%', 1200000, 1500000, 0.20);
      
      if (taxableIncome > 1500000) {
        const amountAbove15L = taxableIncome - 1500000;
        const taxAbove15L = amountAbove15L * 0.30;
        tax += taxAbove15L;
        slabBreakdown.push({ label: 'Above ₹15L', amount: taxAbove15L, rate: '30%' });
      } else {
        slabBreakdown.push({ label: 'Above ₹15L', amount: 0, rate: '30%' });
      }

      explanation.push(`Individual tax calculated progressively using FY 2024-25 slabs. Base Tax: ₹${tax.toLocaleString('en-IN')}.`);

      // 87A rebate and marginal relief
      if (taxableIncome <= 700000) {
        rebate = tax; 
        explanation.push(`Rebate under Section 87A applied because Taxable Income is ≤ ₹7,00,000. Full tax rebate of ₹${rebate.toLocaleString('en-IN')} granted.`);
      } else {
        const incomeAbove7L = taxableIncome - 700000;
        const taxAt7L = 20000;
        if (tax - taxAt7L > incomeAbove7L) {
          const originalTax = tax;
          tax = taxAt7L + incomeAbove7L;
          rebate = originalTax - tax;
          explanation.push(`Marginal relief rebate of ₹${rebate.toLocaleString('en-IN')} applied under Section 87A to prevent tax increase exceeding the income over ₹7,00,000.`);
        } else {
          explanation.push(`No Section 87A rebate is available because Taxable Income exceeds ₹7,00,000.`);
        }
      }
      
      tax = Math.max(0, tax - rebate);

      // Surcharge for individuals
      if (taxableIncome > 20000000) { surchargeRate = 0.25; } 
      else if (taxableIncome > 10000000) { surchargeRate = 0.15; } 
      else if (taxableIncome > 5000000) { surchargeRate = 0.10; }

    } else if (taxpayerType === 'llp_partnership') {
      // LLP / Partnership: 30% flat tax
      tax = taxableIncome * 0.30;
      explanation.push(`LLP / Partnership Tax: Charged at a flat rate of 30% on taxable income. Base Tax = ₹${tax.toLocaleString('en-IN')}.`);
      
      if (taxableIncome > 10000000) {
        surchargeRate = 0.12;
      }
    } else if (taxpayerType === 'company_115baa') {
      // Section 115BAA: 22% flat tax
      tax = taxableIncome * 0.22;
      explanation.push(`Domestic Company (Sec 115BAA) Tax: Charged at a concessionary flat rate of 22% on taxable income. Base Tax = ₹${tax.toLocaleString('en-IN')}.`);
      
      // Flat 10% surcharge under Sec 115BAA
      surchargeRate = 0.10;
    } else if (taxpayerType === 'company_standard') {
      // Standard Company: 25% flat tax
      tax = taxableIncome * 0.25;
      explanation.push(`Domestic Company (Standard) Tax: Charged at standard flat rate of 25% on taxable income (assuming turnover ≤ ₹400 Cr). Base Tax = ₹${tax.toLocaleString('en-IN')}.`);
      
      if (taxableIncome > 100000000) { // > 10Cr
        surchargeRate = 0.12;
      } else if (taxableIncome > 10000000) { // > 1Cr
        surchargeRate = 0.07;
      }
    }

    // Apply Surcharge
    const surcharge = tax * surchargeRate;
    if (surcharge > 0) {
      explanation.push(`Surcharge of ${(surchargeRate * 100)}% applied = ₹${surcharge.toLocaleString('en-IN')} (based on entity type and income threshold).`);
    } else if (taxpayerType === 'company_115baa') {
      explanation.push(`Surcharge of 10% applied under Sec 115BAA = ₹${surcharge.toLocaleString('en-IN')}.`);
    }

    // Cess (4%)
    const taxWithSurcharge = tax + surcharge;
    const cess = taxWithSurcharge * 0.04;
    const totalTax = taxWithSurcharge + cess;
    explanation.push(`Health & Education Cess of 4% applied on (Tax + Surcharge) = ₹${cess.toLocaleString('en-IN')}.`);
    explanation.push(`Total Tax Liability = Base Tax (₹${(tax - surcharge).toLocaleString('en-IN')}) + Surcharge (₹${surcharge.toLocaleString('en-IN')}) + Cess (₹${cess.toLocaleString('en-IN')}) = ₹${totalTax.toLocaleString('en-IN')}.`);

    return {
      taxpayerType,
      grossIncome,
      standardDeduction,
      taxableIncome,
      taxOnIncome: tax - surcharge + rebate,
      rebate87A: rebate,
      surcharge,
      cess,
      totalTaxLiability: totalTax,
      monthlyTaxLiability: totalTax / 12,
      effectiveTaxRate: grossIncome > 0 ? (totalTax / grossIncome) * 100 : 0,
      slabBreakdown,
      explanation
    };
  }
}
