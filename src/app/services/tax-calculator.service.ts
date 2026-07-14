import { Injectable } from '@angular/core';
import { IncomeDetails, TaxResult } from '../models/tax-data.model';

@Injectable({
  providedIn: 'root'
})
export class TaxCalculatorService {

  calculateTax(income: IncomeDetails): TaxResult {
    const grossIncome = (income.salaryIncome || 0) + (income.businessIncome || 0) + 
                        (income.rentalIncome || 0) + (income.interestIncome || 0) + 
                        (income.capitalGains || 0);

    // FY 24-25 Budget 2024 updates - New Regime Only
    const standardDeduction = (income.salaryIncome || 0) > 0 ? Math.min(income.salaryIncome || 0, 75000) : 0;
    
    let taxableIncome = Math.max(0, grossIncome - standardDeduction);
    
    // Slabs: 0-3L(0%), 3L-7L(5%), 7L-10L(10%), 10L-12L(15%), 12L-15L(20%), >15L(30%)
    let tax = 0;
    if (taxableIncome > 1500000) {
      tax += (taxableIncome - 1500000) * 0.30;
      tax += 300000 * 0.20;
      tax += 200000 * 0.15;
      tax += 300000 * 0.10;
      tax += 400000 * 0.05;
    } else if (taxableIncome > 1200000) {
      tax += (taxableIncome - 1200000) * 0.20;
      tax += 200000 * 0.15;
      tax += 300000 * 0.10;
      tax += 400000 * 0.05;
    } else if (taxableIncome > 1000000) {
      tax += (taxableIncome - 1000000) * 0.15;
      tax += 300000 * 0.10;
      tax += 400000 * 0.05;
    } else if (taxableIncome > 700000) {
      tax += (taxableIncome - 700000) * 0.10;
      tax += 400000 * 0.05;
    } else if (taxableIncome > 300000) {
      tax += (taxableIncome - 300000) * 0.05;
    }

    let rebate = 0;
    if (taxableIncome <= 700000) {
      rebate = tax; 
    } else {
      // Marginal relief on rebate
      const incomeAbove7L = taxableIncome - 700000;
      const taxAt7L = 20000; // 4L * 5% = 20k
      if (tax - taxAt7L > incomeAbove7L) {
          tax = taxAt7L + incomeAbove7L;
      }
    }
    
    // Ensure tax doesn't go below zero
    tax = Math.max(0, tax - rebate);

    const surcharge = this.calculateSurcharge(taxableIncome, tax);
    tax += surcharge;

    const cess = tax * 0.04;
    const totalTax = tax + cess;

    return {
      grossIncome,
      standardDeduction,
      taxableIncome,
      taxOnIncome: tax - surcharge + rebate,
      rebate87A: rebate,
      surcharge,
      cess,
      totalTaxLiability: totalTax,
      monthlyTaxLiability: totalTax / 12,
      effectiveTaxRate: grossIncome > 0 ? (totalTax / grossIncome) * 100 : 0
    };
  }

  private calculateSurcharge(income: number, tax: number): number {
    let rate = 0;
    // New regime caps surcharge at 25% for > 2Cr
    if (income > 20000000) { // > 2Cr
      rate = 0.25;
    } else if (income > 10000000) { // > 1Cr
      rate = 0.15;
    } else if (income > 5000000) { // > 50L
      rate = 0.10;
    }
    return tax * rate;
  }
}
