import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { IncomeDetails, Deductions } from '../../models/tax-data.model';

@Component({
  selector: 'app-tax-input',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="slds-box slds-theme_default slds-m-bottom_medium">
      <div class="slds-text-heading_medium slds-m-bottom_medium">Tax Inputs</div>
      <form [formGroup]="taxForm" (ngSubmit)="calculate()">
        
        <!-- FY Selector -->
        <div class="slds-form-element slds-m-bottom_small">
          <label class="slds-form-element__label" for="fy">Financial Year</label>
          <div class="slds-form-element__control">
            <div class="slds-select_container">
              <select class="slds-select" id="fy" formControlName="fy">
                <option value="2024-25">FY 2024-25 (Budget 2024)</option>
                <option value="2023-24">FY 2023-24</option>
              </select>
            </div>
          </div>
        </div>

        <div class="slds-grid slds-gutters slds-wrap">
          <!-- Income Section -->
          <div class="slds-col slds-size_1-of-1 slds-medium-size_1-of-2">
            <div class="slds-text-title_caps slds-m-bottom_small slds-m-top_medium">Income Details</div>
            
            <div class="slds-form-element slds-m-bottom_x-small" formGroupName="income">
              <label class="slds-form-element__label">Salary Income (Gross)</label>
              <div class="slds-form-element__control">
                <input type="number" class="slds-input" formControlName="salaryIncome" />
              </div>
            </div>

            <div class="slds-form-element slds-m-bottom_x-small" formGroupName="income">
              <label class="slds-form-element__label">Business / Professional Income</label>
              <div class="slds-form-element__control">
                <input type="number" class="slds-input" formControlName="businessIncome" />
              </div>
            </div>

            <div class="slds-form-element slds-m-bottom_x-small" formGroupName="income">
              <label class="slds-form-element__label">Rental Income</label>
              <div class="slds-form-element__control">
                <input type="number" class="slds-input" formControlName="rentalIncome" />
              </div>
            </div>

            <div class="slds-form-element slds-m-bottom_x-small" formGroupName="income">
              <label class="slds-form-element__label">Interest Income</label>
              <div class="slds-form-element__control">
                <input type="number" class="slds-input" formControlName="interestIncome" />
              </div>
            </div>

            <div class="slds-form-element slds-m-bottom_x-small" formGroupName="income">
              <label class="slds-form-element__label">Capital Gains</label>
              <div class="slds-form-element__control">
                <input type="number" class="slds-input" formControlName="capitalGains" />
              </div>
            </div>
          </div>

          <!-- Deductions Section -->
          <div class="slds-col slds-size_1-of-1 slds-medium-size_1-of-2">
            <div class="slds-text-title_caps slds-m-bottom_small slds-m-top_medium">Deductions (Chapter VI-A)</div>
            
            <div class="slds-form-element slds-m-bottom_x-small" formGroupName="deductions">
              <label class="slds-form-element__label">Section 80C (LIC, PPF, EPF, etc.)</label>
              <div class="slds-form-element__control">
                <input type="number" class="slds-input" formControlName="section80C" />
              </div>
            </div>

            <div class="slds-form-element slds-m-bottom_x-small" formGroupName="deductions">
              <label class="slds-form-element__label">Section 80D (Health Insurance)</label>
              <div class="slds-form-element__control">
                <input type="number" class="slds-input" formControlName="section80D" />
              </div>
            </div>

            <div class="slds-form-element slds-m-bottom_x-small" formGroupName="deductions">
              <label class="slds-form-element__label">Other Deductions (80E, 80G, etc.)</label>
              <div class="slds-form-element__control">
                <input type="number" class="slds-input" formControlName="otherDeductions" />
              </div>
            </div>
          </div>
        </div>

        <div class="slds-m-top_medium">
          <button type="submit" class="slds-button slds-button_brand">Calculate Tax</button>
        </div>
      </form>
    </div>
  `,
  styles: []
})
export class TaxInputComponent {
  @Output() compute = new EventEmitter<{income: IncomeDetails, deductions: Deductions, fy: string}>();

  taxForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.taxForm = this.fb.group({
      fy: ['2024-25'],
      income: this.fb.group({
        salaryIncome: [1200000],
        businessIncome: [0],
        rentalIncome: [0],
        interestIncome: [0],
        capitalGains: [0]
      }),
      deductions: this.fb.group({
        section80C: [150000],
        section80D: [0],
        otherDeductions: [0]
      })
    });
  }

  calculate() {
    this.compute.emit(this.taxForm.value);
  }
}
