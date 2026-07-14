import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaxResult } from '../../models/tax-data.model';

@Component({
  selector: 'app-tax-summary',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="summary-container slds-m-bottom_x-large" *ngIf="regime">
      <div class="slds-grid slds-gutters slds-wrap">
        
        <!-- Main Highlight -->
        <div class="slds-col slds-size_1-of-1 slds-medium-size_1-of-3">
          <div class="highlight-card">
            <div class="highlight-title">Total Tax Liability</div>
            <div class="highlight-value">{{ regime.totalTaxLiability | currency:'INR':'symbol':'1.0-0' }}</div>
            <div class="highlight-subtitle">
              {{ regime.monthlyTaxLiability | currency:'INR':'symbol':'1.0-0' }} / month
            </div>
            <div class="highlight-rate">
              Effective Rate: {{ regime.effectiveTaxRate | number:'1.2-2' }}%
            </div>
          </div>
        </div>

        <!-- Breakdown Details -->
        <div class="slds-col slds-size_1-of-1 slds-medium-size_2-of-3">
          <div class="breakdown-card">
            <div class="slds-text-heading_small slds-m-bottom_medium title-gradient">Tax Calculation Breakdown</div>
            
            <dl class="custom-dl">
              <div class="dl-row">
                <dt>Gross Income</dt>
                <dd>{{ regime.grossIncome | currency:'INR':'symbol':'1.0-0' }}</dd>
              </div>
              <div class="dl-row text-red">
                <dt>Standard Deduction</dt>
                <dd>- {{ regime.standardDeduction | currency:'INR':'symbol':'1.0-0' }}</dd>
              </div>
              <div class="dl-row total-row">
                <dt>Taxable Income</dt>
                <dd>{{ regime.taxableIncome | currency:'INR':'symbol':'1.0-0' }}</dd>
              </div>
              
              <div class="dl-row slds-m-top_medium">
                <dt>Tax on Income</dt>
                <dd>{{ regime.taxOnIncome | currency:'INR':'symbol':'1.0-0' }}</dd>
              </div>
              <div class="dl-row text-green">
                <dt>Rebate 87A</dt>
                <dd>- {{ regime.rebate87A | currency:'INR':'symbol':'1.0-0' }}</dd>
              </div>
              <div class="dl-row">
                <dt>Surcharge</dt>
                <dd>{{ regime.surcharge | currency:'INR':'symbol':'1.0-0' }}</dd>
              </div>
              <div class="dl-row">
                <dt>Health & Ed. Cess (4%)</dt>
                <dd>{{ regime.cess | currency:'INR':'symbol':'1.0-0' }}</dd>
              </div>
            </dl>
          </div>
        </div>

      </div>
    </div>
  `,
  styles: [`
    .summary-container {
      perspective: 1000px;
    }

    .highlight-card {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 16px;
      padding: 32px 24px;
      color: white;
      text-align: center;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: center;
      box-shadow: 0 15px 35px rgba(118, 75, 162, 0.3);
      transition: transform 0.3s ease;
    }

    .highlight-card:hover {
      transform: translateY(-5px);
    }

    .highlight-title {
      font-size: 1.1rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 1px;
      opacity: 0.9;
      margin-bottom: 12px;
    }

    .highlight-value {
      font-size: 3rem;
      font-weight: 800;
      line-height: 1.2;
      margin-bottom: 8px;
    }

    .highlight-subtitle {
      font-size: 1.2rem;
      font-weight: 500;
      opacity: 0.85;
      margin-bottom: 16px;
    }

    .highlight-rate {
      background: rgba(255, 255, 255, 0.2);
      backdrop-filter: blur(4px);
      padding: 6px 16px;
      border-radius: 20px;
      display: inline-block;
      align-self: center;
      font-weight: 600;
      font-size: 0.9rem;
    }

    .breakdown-card {
      background: rgba(255, 255, 255, 0.8);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-radius: 16px;
      border: 1px solid rgba(255, 255, 255, 0.5);
      padding: 24px 32px;
      height: 100%;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
    }

    .title-gradient {
      background: linear-gradient(135deg, #4a5568 0%, #2d3748 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      font-weight: 700;
      border-bottom: 2px solid #e2e8f0;
      padding-bottom: 12px;
    }

    .custom-dl {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .dl-row {
      display: flex;
      justify-content: space-between;
      font-size: 1.05rem;
      color: #4a5568;
    }

    .dl-row dt {
      font-weight: 500;
    }

    .dl-row dd {
      font-weight: 600;
      font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
    }

    .total-row {
      border-top: 1px dashed #cbd5e0;
      padding-top: 12px;
      margin-top: 4px;
      font-size: 1.2rem;
      font-weight: 700;
      color: #2d3748;
    }

    .text-red { color: #e53e3e; }
    .text-green { color: #38a169; }
  `]
})
export class TaxSummaryComponent {
  @Input() regime: TaxResult | null = null;
}
