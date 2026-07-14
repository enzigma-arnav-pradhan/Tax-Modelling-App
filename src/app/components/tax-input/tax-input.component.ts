import { Component, EventEmitter, Output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { IncomeDetails, TaxpayerType } from '../../models/tax-data.model';

@Component({
  selector: 'app-tax-input',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="glass-panel slds-p-around_large slds-m-bottom_x-large">
      <div class="slds-text-heading_medium slds-m-bottom_medium title-gradient">Taxpayer Profile</div>
      <form [formGroup]="taxForm">
        
        <!-- Taxpayer Type Dropdown -->
        <div class="slds-form-element slds-m-bottom_medium">
          <label class="slds-form-element__label custom-label">Taxpayer Category</label>
          <div class="slds-form-element__control">
            <select class="slds-select custom-select" formControlName="taxpayerType">
              <option value="individual">Individual (New Regime Slabs)</option>
              <option value="llp_partnership">Partnership Firm / LLP (30% Flat)</option>
              <option value="company_115baa">Domestic Company (Sec 115BAA - 22% Flat)</option>
              <option value="company_standard">Domestic Company (Standard - 25% Flat)</option>
            </select>
          </div>
        </div>

        <div class="slds-text-heading_medium slds-m-bottom_medium title-gradient">Income Streams</div>

        <div class="slds-grid slds-gutters slds-wrap">
          <div class="slds-col slds-size_1-of-1">
            
            <!-- Salary Income (Only visible for Individuals) -->
            <div class="slds-form-element slds-m-bottom_small" *ngIf="showSalaryField">
              <label class="slds-form-element__label custom-label">Salary Income (Gross)</label>
              <div class="slds-form-element__control">
                <input type="number" class="slds-input custom-input" formControlName="salaryIncome" />
              </div>
            </div>

            <div class="slds-form-element slds-m-bottom_small">
              <label class="slds-form-element__label custom-label">Business / Professional Income</label>
              <div class="slds-form-element__control">
                <input type="number" class="slds-input custom-input" formControlName="businessIncome" />
              </div>
            </div>

            <div class="slds-form-element slds-m-bottom_small">
              <label class="slds-form-element__label custom-label">Rental Income</label>
              <div class="slds-form-element__control">
                <input type="number" class="slds-input custom-input" formControlName="rentalIncome" />
              </div>
            </div>

            <div class="slds-form-element slds-m-bottom_small">
              <label class="slds-form-element__label custom-label">Interest Income</label>
              <div class="slds-form-element__control">
                <input type="number" class="slds-input custom-input" formControlName="interestIncome" />
              </div>
            </div>

            <div class="slds-form-element slds-m-bottom_small">
              <label class="slds-form-element__label custom-label">Capital Gains</label>
              <div class="slds-form-element__control">
                <input type="number" class="slds-input custom-input" formControlName="capitalGains" />
              </div>
            </div>
            
            <div class="slds-m-top_large info-box" *ngIf="showSalaryField">
              <span class="slds-icon_container slds-icon-utility-info slds-m-right_x-small"></span>
              Note: Under the New Tax Regime, a standard deduction of ₹75,000 is automatically applied to Salary Income.
            </div>
          </div>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .glass-panel {
      background: rgba(255, 255, 255, 0.75);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-radius: 16px;
      border: 1px solid rgba(255, 255, 255, 0.4);
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
    }

    .title-gradient {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      font-weight: 700;
      letter-spacing: -0.5px;
      border-bottom: 1px solid rgba(0, 0, 0, 0.05);
      padding-bottom: 8px;
    }

    .custom-label {
      font-weight: 600;
      color: #4a5568;
      font-size: 0.82rem;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .custom-input {
      border-radius: 8px;
      border: 2px solid #e2e8f0;
      padding: 10px 16px;
      font-size: 1rem;
      transition: all 0.2s ease;
      background: rgba(255, 255, 255, 0.9);
      width: 100%;
    }

    .custom-select {
      border-radius: 8px;
      border: 2px solid #e2e8f0;
      padding: 10px 16px;
      font-size: 1rem;
      transition: all 0.2s ease;
      background: rgba(255, 255, 255, 0.9);
      width: 100%;
      height: auto !important;
      line-height: 1.5;
    }

    .custom-input:focus, .custom-select:focus {
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.2);
      outline: none;
    }

    .info-box {
      background: linear-gradient(to right, rgba(102, 126, 234, 0.08), rgba(118, 75, 162, 0.08));
      border-left: 4px solid #667eea;
      padding: 12px 16px;
      border-radius: 0 8px 8px 0;
      font-size: 0.85rem;
      color: #4a5568;
      font-weight: 500;
    }
  `]
})
export class TaxInputComponent implements OnInit {
  @Output() compute = new EventEmitter<IncomeDetails>();

  taxForm: FormGroup;
  showSalaryField = true;

  constructor(private fb: FormBuilder) {
    this.taxForm = this.fb.group({
      taxpayerType: ['individual'],
      financialYear: ['2024-25'],
      salaryIncome: [1200000],
      businessIncome: [0],
      rentalIncome: [0],
      interestIncome: [0],
      capitalGains: [0]
    });
  }

  ngOnInit() {
    this.compute.emit(this.taxForm.value);
    
    this.taxForm.valueChanges.subscribe(value => {
      this.showSalaryField = value.taxpayerType === 'individual';
      this.compute.emit(value);
    });
  }
}
