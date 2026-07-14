import { Injectable } from '@angular/core';
import { IncomeDetails, SlabBreakdown, TaxResult } from '../models/tax-data.model';

@Injectable({
  providedIn: 'root'
})
export class TaxCalculatorService {

  calculateTax(income: IncomeDetails): TaxResult {
    const grossIncome = (income.salaryIncome || 0) + (income.businessIncome || 0) + 
                        (income.rentalIncome || 0) + (income.interestIncome || 0) + 
                        (income.capitalGains || 0);

    const standardDeduction = (income.salaryIncome || 0) > 0 ? Math.min(income.salaryIncome || 0, 75000) : 0;
    let taxableIncome = Math.max(0, grossIncome - standardDeduction);
    
    let tax = 0;
    const slabBreakdown: SlabBreakdown[] = [];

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

    let rebate = 0;
    if (taxableIncome <= 700000) {
      rebate = tax; 
    } else {
      const incomeAbove7L = taxableIncome - 700000;
      const taxAt7L = 20000; // 4L * 5% = 20k
      if (tax - taxAt7L > incomeAbove7L) {
          tax = taxAt7L + incomeAbove7L;
      }
    }
    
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
      effectiveTaxRate: grossIncome > 0 ? (totalTax / grossIncome) * 100 : 0,
      slabBreakdown
    };
  }

  private calculateSurcharge(income: number, tax: number): number {
    let rate = 0;
    if (income > 20000000) { rate = 0.25; } 
    else if (income > 10000000) { rate = 0.15; } 
    else if (income > 5000000) { rate = 0.10; }
    return tax * rate;
  }
}
