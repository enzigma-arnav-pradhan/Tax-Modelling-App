import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CurrencyFormatService {

  formatINR(value: number): string {
    if (value === undefined || value === null || isNaN(value)) {
      return '₹0';
    }
    // Round to nearest integer to avoid floating point errors
    const roundedValue = Math.round(value);
    
    // Check if the value is negative
    const isNegative = roundedValue < 0;
    const absValue = Math.abs(roundedValue);

    return (isNegative ? '-' : '') + '₹' + absValue.toLocaleString('en-IN');
  }
}
