import { Injectable } from '@angular/core';
import { IndividualTaxService } from './individual-tax.service';
import { IndividualTaxInput, IndividualTaxResult } from '../models/tax.models';

@Injectable({
  providedIn: 'root'
})
export class TaxComparisonService {

  constructor(private individualTaxService: IndividualTaxService) {}

  compareRegimes(input: IndividualTaxInput): {
    oldResult: IndividualTaxResult;
    newResult: IndividualTaxResult;
    difference: number;
    recommendedRegime: 'old' | 'new' | 'equal';
    breakEvenDeduction: number | null; // Deduction under old regime required to match new regime
  } {
    // Calculate Old Regime tax
    const oldInput = { ...input, taxRegime: 'old' as const };
    const oldResult = this.individualTaxService.calculateTax(oldInput);

    // Calculate New Regime tax
    const newInput = { ...input, taxRegime: 'new' as const };
    const newResult = this.individualTaxService.calculateTax(newInput);

    const difference = oldResult.grossTaxLiability - newResult.grossTaxLiability;
    
    let recommendedRegime: 'old' | 'new' | 'equal' = 'equal';
    if (difference > 0) {
      recommendedRegime = 'new';
    } else if (difference < 0) {
      recommendedRegime = 'old';
    }

    // Binary search to find the break-even deductions under the Old Regime
    // E.g., at what level of deductions does Old Regime Tax == New Regime Tax?
    // We adjust input.deductionsOldRegime.other80Deductions (keeping standard deduction fixed)
    let breakEvenDeduction: number | null = null;
    
    if (newResult.grossTaxLiability < oldResult.grossTaxLiability) {
      // New regime is cheaper. Find how much more deductions we need in the Old Regime to match it.
      let low = 0;
      let high = 2000000; // Search range up to 20L
      let found = false;

      // Ensure that at 'high' deductions, the old regime tax is indeed <= new regime tax
      const testInput = { ...input, taxRegime: 'old' as const };
      testInput.deductionsOldRegime = {
        section80C: 0,
        section80D: 0,
        section24b: 0,
        other80Deductions: high
      };
      const testResult = this.individualTaxService.calculateTax(testInput);
      
      if (testResult.grossTaxLiability <= newResult.grossTaxLiability) {
        // Binary search
        for (let i = 0; i < 25; i++) {
          const mid = Math.round((low + high) / 2);
          testInput.deductionsOldRegime.other80Deductions = mid;
          const res = this.individualTaxService.calculateTax(testInput);

          if (Math.abs(res.grossTaxLiability - newResult.grossTaxLiability) < 10) {
            breakEvenDeduction = mid;
            found = true;
            break;
          }

          if (res.grossTaxLiability > newResult.grossTaxLiability) {
            low = mid; // We need more deductions to lower the old regime tax
          } else {
            high = mid; // We have too many deductions
          }
        }
        if (!found) {
          breakEvenDeduction = Math.round((low + high) / 2);
        }
      }
    }

    return {
      oldResult,
      newResult,
      difference: Math.abs(difference),
      recommendedRegime,
      breakEvenDeduction
    };
  }
}
