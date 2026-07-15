import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SlabTaxResult } from '../../../core/models/tax.models';

@Component({
  selector: 'app-slab-breakdown',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="slab-breakdown-card slds-box slds-theme_default slds-m-top_medium" *ngIf="slabResult">
      <div class="slds-text-heading_small slds-m-bottom_small title-slab">Progressive Tax Slab Breakdown</div>
      <table class="slds-table slds-table_bordered slds-table_col-bordered slds-no-row-hover">
        <thead>
          <tr class="slds-line-height_reset">
            <th scope="col"><div class="slds-truncate font-header">Slab Range</div></th>
            <th scope="col"><div class="slds-truncate font-header">Applicable Rate</div></th>
            <th scope="col"><div class="slds-truncate font-header">Taxable Amount in Slab</div></th>
            <th scope="col"><div class="slds-truncate font-header text-right">Tax Amount</div></th>
          </tr>
        </thead>
        <tbody>
          <tr class="slds-hint-parent" *ngFor="let item of slabResult.breakdown">
            <td><div class="slds-truncate font-value">{{ item.label }}</div></td>
            <td><div class="slds-truncate font-value">{{ (item.rate * 100).toFixed(0) }}%</div></td>
            <td><div class="slds-truncate font-value">{{ item.taxableAmountInSlab | currency:'INR':'symbol':'1.0-0' }}</div></td>
            <td class="text-right"><div class="slds-truncate font-value-bold">{{ item.taxAmount | currency:'INR':'symbol':'1.0-0' }}</div></td>
          </tr>
          <tr class="total-row">
            <td colspan="3"><div class="slds-truncate font-total-label">Total Progressive Base Tax</div></td>
            <td class="text-right"><div class="slds-truncate font-total-val">{{ slabResult.totalTax | currency:'INR':'symbol':'1.0-0' }}</div></td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .slab-breakdown-card {
      border-radius: 12px;
      border: 1px solid #e2e8f0;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.02);
      background: white;
    }
    .title-slab {
      font-weight: 700;
      color: #2d3748;
    }
    .font-header {
      font-weight: 600;
      color: #4a5568;
      font-size: 0.85rem;
    }
    .font-value {
      color: #4a5568;
      font-size: 0.9rem;
    }
    .font-value-bold {
      font-weight: 600;
      color: #2d3748;
      font-size: 0.9rem;
    }
    .text-right {
      text-align: right;
    }
    .total-row {
      background-color: #f7fafc;
      border-top: 2px solid #cbd5e0;
    }
    .font-total-label {
      font-weight: 700;
      color: #2d3748;
      font-size: 0.95rem;
    }
    .font-total-val {
      font-weight: 800;
      color: #667eea;
      font-size: 1rem;
    }
  `]
})
export class SlabBreakdownComponent {
  @Input() slabResult: SlabTaxResult | null = null;
}
