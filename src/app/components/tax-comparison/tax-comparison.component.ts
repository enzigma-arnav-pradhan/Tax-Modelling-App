import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaxResult } from '../../models/tax-data.model';

@Component({
  selector: 'app-tax-comparison',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="slds-grid slds-gutters slds-wrap slds-m-top_large">
      
      <!-- Old Regime Card -->
      <div class="slds-col slds-size_1-of-1 slds-medium-size_1-of-2 slds-m-bottom_medium">
        <article class="slds-card" [class.highlight]="oldRegime && newRegime && oldRegime.totalTaxLiability <= newRegime.totalTaxLiability">
          <div class="slds-card__header slds-grid">
            <header class="slds-media slds-media_center slds-has-flexi-truncate">
              <div class="slds-media__body">
                <h2 class="slds-card__header-title">
                  <span class="slds-text-heading_small">Old Tax Regime</span>
                </h2>
              </div>
            </header>
          </div>
          <div class="slds-card__body slds-card__body_inner" *ngIf="oldRegime">
            <dl class="slds-list_horizontal slds-wrap">
              <dt class="slds-item_label slds-text-color_weak slds-truncate" title="Gross Income">Gross Income:</dt>
              <dd class="slds-item_detail slds-truncate">{{ oldRegime.grossIncome | currency:'INR':'symbol':'1.0-0' }}</dd>
              
              <dt class="slds-item_label slds-text-color_weak slds-truncate" title="Deductions">Deductions Allowed:</dt>
              <dd class="slds-item_detail slds-truncate text-red">- {{ oldRegime.totalDeductionsAllowed | currency:'INR':'symbol':'1.0-0' }}</dd>
              
              <dt class="slds-item_label slds-text-color_weak slds-truncate slds-m-top_small slds-text-title_bold" title="Taxable Income">Taxable Income:</dt>
              <dd class="slds-item_detail slds-truncate slds-m-top_small slds-text-title_bold">{{ oldRegime.taxableIncome | currency:'INR':'symbol':'1.0-0' }}</dd>

              <hr class="slds-m-vertical_x-small" style="width: 100%;">

              <dt class="slds-item_label slds-text-color_weak slds-truncate" title="Tax on Income">Tax on Income:</dt>
              <dd class="slds-item_detail slds-truncate">{{ oldRegime.taxOnIncome | currency:'INR':'symbol':'1.0-0' }}</dd>

              <dt class="slds-item_label slds-text-color_weak slds-truncate" title="Rebate 87A">Rebate 87A:</dt>
              <dd class="slds-item_detail slds-truncate text-green">- {{ oldRegime.rebate87A | currency:'INR':'symbol':'1.0-0' }}</dd>

              <dt class="slds-item_label slds-text-color_weak slds-truncate" title="Surcharge">Surcharge:</dt>
              <dd class="slds-item_detail slds-truncate">{{ oldRegime.surcharge | currency:'INR':'symbol':'1.0-0' }}</dd>

              <dt class="slds-item_label slds-text-color_weak slds-truncate" title="Cess (4%)">Health & Ed. Cess (4%):</dt>
              <dd class="slds-item_detail slds-truncate">{{ oldRegime.cess | currency:'INR':'symbol':'1.0-0' }}</dd>
            </dl>
          </div>
          <footer class="slds-card__footer" style="background-color: #f3f3f3;" *ngIf="oldRegime">
            <div class="slds-text-heading_medium slds-text-align_center">
              Annual Tax: {{ oldRegime.totalTaxLiability | currency:'INR':'symbol':'1.0-0' }}
            </div>
            <div class="slds-text-body_small slds-text-align_center slds-m-top_x-small text-gray">
              Monthly: {{ oldRegime.monthlyTaxLiability | currency:'INR':'symbol':'1.0-0' }} | Effective Rate: {{ oldRegime.effectiveTaxRate | number:'1.2-2' }}%
            </div>
          </footer>
        </article>
      </div>

      <!-- New Regime Card -->
      <div class="slds-col slds-size_1-of-1 slds-medium-size_1-of-2 slds-m-bottom_medium">
        <article class="slds-card" [class.highlight]="oldRegime && newRegime && newRegime.totalTaxLiability < oldRegime.totalTaxLiability">
          <div class="slds-card__header slds-grid">
            <header class="slds-media slds-media_center slds-has-flexi-truncate">
              <div class="slds-media__body">
                <h2 class="slds-card__header-title">
                  <span class="slds-text-heading_small">New Tax Regime</span>
                </h2>
              </div>
            </header>
          </div>
          <div class="slds-card__body slds-card__body_inner" *ngIf="newRegime">
            <dl class="slds-list_horizontal slds-wrap">
              <dt class="slds-item_label slds-text-color_weak slds-truncate" title="Gross Income">Gross Income:</dt>
              <dd class="slds-item_detail slds-truncate">{{ newRegime.grossIncome | currency:'INR':'symbol':'1.0-0' }}</dd>
              
              <dt class="slds-item_label slds-text-color_weak slds-truncate" title="Deductions">Standard Deduction:</dt>
              <dd class="slds-item_detail slds-truncate text-red">- {{ newRegime.totalDeductionsAllowed | currency:'INR':'symbol':'1.0-0' }}</dd>
              
              <dt class="slds-item_label slds-text-color_weak slds-truncate slds-m-top_small slds-text-title_bold" title="Taxable Income">Taxable Income:</dt>
              <dd class="slds-item_detail slds-truncate slds-m-top_small slds-text-title_bold">{{ newRegime.taxableIncome | currency:'INR':'symbol':'1.0-0' }}</dd>

              <hr class="slds-m-vertical_x-small" style="width: 100%;">

              <dt class="slds-item_label slds-text-color_weak slds-truncate" title="Tax on Income">Tax on Income:</dt>
              <dd class="slds-item_detail slds-truncate">{{ newRegime.taxOnIncome | currency:'INR':'symbol':'1.0-0' }}</dd>

              <dt class="slds-item_label slds-text-color_weak slds-truncate" title="Rebate 87A">Rebate 87A:</dt>
              <dd class="slds-item_detail slds-truncate text-green">- {{ newRegime.rebate87A | currency:'INR':'symbol':'1.0-0' }}</dd>

              <dt class="slds-item_label slds-text-color_weak slds-truncate" title="Surcharge">Surcharge:</dt>
              <dd class="slds-item_detail slds-truncate">{{ newRegime.surcharge | currency:'INR':'symbol':'1.0-0' }}</dd>

              <dt class="slds-item_label slds-text-color_weak slds-truncate" title="Cess (4%)">Health & Ed. Cess (4%):</dt>
              <dd class="slds-item_detail slds-truncate">{{ newRegime.cess | currency:'INR':'symbol':'1.0-0' }}</dd>
            </dl>
          </div>
          <footer class="slds-card__footer" style="background-color: #f3f3f3;" *ngIf="newRegime">
            <div class="slds-text-heading_medium slds-text-align_center">
              Annual Tax: {{ newRegime.totalTaxLiability | currency:'INR':'symbol':'1.0-0' }}
            </div>
            <div class="slds-text-body_small slds-text-align_center slds-m-top_x-small text-gray">
              Monthly: {{ newRegime.monthlyTaxLiability | currency:'INR':'symbol':'1.0-0' }} | Effective Rate: {{ newRegime.effectiveTaxRate | number:'1.2-2' }}%
            </div>
          </footer>
        </article>
      </div>

    </div>
    
    <div *ngIf="oldRegime && newRegime" class="slds-box slds-theme_success slds-text-align_center slds-m-bottom_large slds-text-heading_small">
      <span *ngIf="oldRegime.totalTaxLiability <= newRegime.totalTaxLiability">
        <strong>Old Regime</strong> is more beneficial. You save {{ newRegime.totalTaxLiability - oldRegime.totalTaxLiability | currency:'INR':'symbol':'1.0-0' }}!
      </span>
      <span *ngIf="newRegime.totalTaxLiability < oldRegime.totalTaxLiability">
        <strong>New Regime</strong> is more beneficial. You save {{ oldRegime.totalTaxLiability - newRegime.totalTaxLiability | currency:'INR':'symbol':'1.0-0' }}!
      </span>
    </div>
  `,
  styles: [`
    .text-red { color: #d93e3e; }
    .text-green { color: #028048; }
    .text-gray { color: #706e6b; }
    .highlight { border: 2px solid #028048; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
  `]
})
export class TaxComparisonComponent {
  @Input() oldRegime: TaxResult | null = null;
  @Input() newRegime: TaxResult | null = null;
}
