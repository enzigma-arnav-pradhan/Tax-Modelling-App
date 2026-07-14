import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaxResult } from '../../models/tax-data.model';

@Component({
  selector: 'app-tax-summary',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="summary-container" *ngIf="regime">
      <div class="slds-grid slds-gutters slds-wrap">
        
        <!-- Main Highlight -->
        <div class="slds-col slds-size_1-of-1 slds-large-size_1-of-3 slds-m-bottom_large">
          <div class="highlight-card">
            <div class="highlight-title">Total Tax Liability</div>
            <div class="highlight-value">{{ regime.totalTaxLiability | currency:'INR':'symbol':'1.0-0' }}</div>
            <div class="highlight-subtitle">
              {{ regime.monthlyTaxLiability | currency:'INR':'symbol':'1.0-0' }} / month
            </div>
            
            <div class="slds-m-top_large">
              <div class="highlight-rate">
                Effective Tax Rate: {{ regime.effectiveTaxRate | number:'1.2-2' }}%
              </div>
            </div>
            
            <div class="info-tooltip slds-m-top_medium">
              You pay approx. ₹{{ (regime.totalTaxLiability / 100).toFixed(0) }} in tax for every ₹100 earned.
            </div>
          </div>
        </div>

        <!-- Breakdown Details -->
        <div class="slds-col slds-size_1-of-1 slds-large-size_2-of-3 slds-m-bottom_large">
          <div class="breakdown-card">
            <div class="slds-text-heading_small slds-m-bottom_large title-gradient">Financial Summary</div>
            
            <dl class="custom-dl">
              <div class="dl-row">
                <dt>Gross Income</dt>
                <dd>{{ regime.grossIncome | currency:'INR':'symbol':'1.0-0' }}</dd>
              </div>
              <div class="dl-row text-red" *ngIf="regime.taxpayerType === 'individual'">
                <dt>Standard Deduction</dt>
                <dd>- {{ regime.standardDeduction | currency:'INR':'symbol':'1.0-0' }}</dd>
              </div>
              <div class="dl-row total-row">
                <dt>Taxable Income</dt>
                <dd>{{ regime.taxableIncome | currency:'INR':'symbol':'1.0-0' }}</dd>
              </div>
              
              <div class="dl-row slds-m-top_large">
                <dt>Base Tax on Income</dt>
                <dd>{{ regime.taxOnIncome + regime.rebate87A | currency:'INR':'symbol':'1.0-0' }}</dd>
              </div>
              <div class="dl-row text-green" *ngIf="regime.taxpayerType === 'individual'">
                <dt>
                  Rebate 87A 
                  <span *ngIf="regime.rebate87A === 0" class="mini-hint">(Income > 7L)</span>
                </dt>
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

      <!-- V4: Dynamic Calculation Explainer -->
      <div class="slds-grid slds-wrap slds-m-top_medium">
        <div class="slds-col slds-size_1-of-1">
          <div class="explainer-card">
            <div class="explainer-header title-gradient slds-m-bottom_medium">
              <span class="slds-m-right_x-small">📋</span> How did we get these numbers? (Step-by-Step)
            </div>
            <ul class="explainer-list">
              <li *ngIf="regime.explanation.length === 0">Enter details to see computation explanation.</li>
              <li *ngFor="let step of regime.explanation; let idx = index" class="explainer-step">
                <div class="step-num">{{ idx + 1 }}</div>
                <div class="step-text">{{ step }}</div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .highlight-card {
      background: linear-gradient(135deg, #1a202c 0%, #2d3748 100%);
      border-radius: 16px;
      padding: 32px 24px;
      color: white;
      text-align: center;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: center;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
    }

    .highlight-title {
      font-size: 1.05rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 1px;
      opacity: 0.8;
      margin-bottom: 12px;
      color: #a0aec0;
    }

    .highlight-value {
      font-size: 3rem;
      font-weight: 800;
      line-height: 1.2;
      margin-bottom: 8px;
      background: linear-gradient(to right, #667eea, #764ba2);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .highlight-subtitle {
      font-size: 1.2rem;
      font-weight: 500;
      opacity: 0.9;
    }

    .highlight-rate {
      display: inline-block;
      background: rgba(102, 126, 234, 0.15);
      border: 1px solid rgba(102, 126, 234, 0.4);
      padding: 8px 16px;
      border-radius: 20px;
      font-weight: 600;
      font-size: 0.95rem;
      color: #e2e8f0;
    }
    
    .info-tooltip {
      font-size: 0.85rem;
      color: #a0aec0;
      font-weight: 500;
    }

    .breakdown-card {
      background: white;
      border-radius: 16px;
      border: 1px solid rgba(0, 0, 0, 0.05);
      padding: 32px;
      height: 100%;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.02);
    }

    .title-gradient {
      font-weight: 800;
      color: #1a202c;
      border-bottom: 2px solid #e2e8f0;
      padding-bottom: 16px;
      font-size: 1.2rem;
    }

    .custom-dl {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .dl-row {
      display: flex;
      justify-content: space-between;
      font-size: 1.1rem;
      color: #4a5568;
    }

    .dl-row dt {
      font-weight: 500;
    }

    .dl-row dd {
      font-weight: 700;
      font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
    }

    .total-row {
      border-top: 2px dashed #cbd5e0;
      padding-top: 16px;
      margin-top: 8px;
      font-size: 1.25rem;
      font-weight: 800;
      color: #1a202c;
    }
    
    .mini-hint {
      font-size: 0.75rem;
      background: #edf2f7;
      padding: 2px 6px;
      border-radius: 4px;
      margin-left: 8px;
      font-weight: 600;
      color: #718096;
    }

    .explainer-card {
      background: white;
      border-radius: 16px;
      border: 1px solid rgba(0, 0, 0, 0.05);
      padding: 24px;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.02);
    }

    .explainer-header {
      font-size: 1.15rem;
      font-weight: 700;
    }

    .explainer-list {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .explainer-step {
      display: flex;
      align-items: flex-start;
      gap: 16px;
      background: #f7fafc;
      padding: 12px 16px;
      border-radius: 8px;
      border-left: 4px solid #667eea;
    }

    .step-num {
      background: #667eea;
      color: white;
      font-weight: 800;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.85rem;
      flex-shrink: 0;
    }

    .step-text {
      font-size: 0.95rem;
      color: #2d3748;
      line-height: 1.5;
      font-weight: 500;
    }

    .text-red { color: #e53e3e; }
    .text-green { color: #38a169; }
  `]
})
export class TaxSummaryComponent {
  @Input() regime: TaxResult | null = null;
}
