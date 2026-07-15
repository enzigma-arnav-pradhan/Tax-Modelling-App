import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { IndividualTaxService } from '../../core/services/individual-tax.service';
import { IndividualTaxInput, IndividualTaxResult } from '../../core/models/tax.models';
import { SlabBreakdownComponent } from '../../shared/components/slab-breakdown/slab-breakdown.component';
import { DisclaimerComponent } from '../../shared/components/disclaimer/disclaimer.component';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration, ChartData } from 'chart.js';

@Component({
  selector: 'app-individual-tax',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SlabBreakdownComponent, DisclaimerComponent, NgChartsModule],
  template: `
    <div class="individual-container slds-p-around_large">
      <div class="slds-grid slds-gutters slds-wrap">
        
        <!-- Input Form Sidebar (Left) -->
        <div class="slds-col slds-size_1-of-1 slds-large-size_5-of-12 slds-m-bottom_large">
          <div class="glass-panel slds-p-around_large">
            <h2 class="form-title slds-m-bottom_medium title-gradient">Taxpayer Profile</h2>
            <form [formGroup]="taxForm">
              
              <!-- Personal Details -->
              <div class="slds-grid slds-gutters slds-wrap">
                <div class="slds-col slds-size_1-of-2 slds-m-bottom_small">
                  <label class="custom-label">Residential Status</label>
                  <select class="custom-select" formControlName="residentialStatus">
                    <option value="resident">Resident</option>
                    <option value="non_resident">Non-Resident</option>
                  </select>
                </div>
                <div class="slds-col slds-size_1-of-2 slds-m-bottom_small">
                  <label class="custom-label">Age Group</label>
                  <select class="custom-select" formControlName="ageCategory">
                    <option value="below_60">Below 60</option>
                    <option value="senior">60 to below 80</option>
                    <option value="super_senior">80 or above</option>
                  </select>
                </div>
              </div>

              <div class="slds-grid slds-gutters slds-wrap">
                <div class="slds-col slds-size_1-of-2 slds-m-bottom_small">
                  <label class="custom-label">Tax Regime</label>
                  <select class="custom-select" formControlName="taxRegime">
                    <option value="new">New Regime (Sec 115BAC)</option>
                    <option value="old">Old Regime</option>
                  </select>
                </div>
                <div class="slds-col slds-size_1-of-2 slds-m-bottom_small">
                  <label class="custom-label">Employment Type</label>
                  <select class="custom-select" formControlName="employmentType">
                    <option value="salaried">Salaried Employee</option>
                    <option value="pensioner">Pensioner</option>
                    <option value="self_employed">Self-employed Professional</option>
                    <option value="sole_proprietor">Sole Proprietor</option>
                    <option value="other">Other Individual</option>
                  </select>
                </div>
              </div>

              <!-- Income Streams -->
              <h2 class="form-title slds-m-vertical_medium title-gradient">Income Streams</h2>
              
              <div class="slds-form-element slds-m-bottom_small" *ngIf="showSalaryOrPension">
                <label class="custom-label">Gross Salary / Pension Income</label>
                <input type="number" class="custom-input" formControlName="grossSalary" min="0" />
              </div>

              <div class="slds-form-element slds-m-bottom_small">
                <label class="custom-label">Business or Professional Profits</label>
                <input type="number" class="custom-input" formControlName="businessIncome" min="0" />
              </div>

              <div class="slds-grid slds-gutters slds-wrap">
                <div class="slds-col slds-size_1-of-2 slds-m-bottom_small">
                  <label class="custom-label">Rental Income (Net)</label>
                  <input type="number" class="custom-input" formControlName="rentalIncome" min="0" />
                </div>
                <div class="slds-col slds-size_1-of-2 slds-m-bottom_small">
                  <label class="custom-label">Interest Income</label>
                  <input type="number" class="custom-input" formControlName="interestIncome" min="0" />
                </div>
              </div>

              <div class="slds-grid slds-gutters slds-wrap">
                <div class="slds-col slds-size_1-of-2 slds-m-bottom_small">
                  <label class="custom-label">Dividend Income</label>
                  <input type="number" class="custom-input" formControlName="dividendIncome" min="0" />
                </div>
                <div class="slds-col slds-size_1-of-2 slds-m-bottom_small">
                  <label class="custom-label">Other Incomes</label>
                  <input type="number" class="custom-input" formControlName="otherIncome" min="0" />
                </div>
              </div>

              <!-- Special Rate Income Panel -->
              <h2 class="form-title slds-m-vertical_medium title-gradient">Special-Rate Income</h2>
              <div class="slds-grid slds-gutters slds-wrap" formGroupName="specialRateIncome">
                <div class="slds-col slds-size_1-of-2 slds-m-bottom_small">
                  <label class="custom-label">LTCG (Long-Term Capital Gains)</label>
                  <input type="number" class="custom-input" formControlName="longTermCapitalGains" min="0" />
                  <span class="sub-hint">Taxed at 12.5%</span>
                </div>
                <div class="slds-col slds-size_1-of-2 slds-m-bottom_small">
                  <label class="custom-label">STCG (Short-Term Capital Gains)</label>
                  <input type="number" class="custom-input" formControlName="shortTermCapitalGains" min="0" />
                  <span class="sub-hint">Taxed at 20%</span>
                </div>
              </div>

              <!-- Deductions based on Regime -->
              <h2 class="form-title slds-m-vertical_medium title-gradient">Deductions & Exemptions</h2>
              
              <!-- New Regime Deductions -->
              <div *ngIf="taxForm.get('taxRegime')?.value === 'new'" formGroupName="deductionsNewRegime">
                <div class="slds-form-element slds-m-bottom_small">
                  <label class="custom-label">Sec 80CCD(2) (NPS Employer Contribution)</label>
                  <input type="number" class="custom-input" formControlName="section80CCD2" min="0" />
                </div>
                <div class="slds-form-element slds-m-bottom_small">
                  <label class="custom-label">Other Eligible New Regime Deductions</label>
                  <input type="number" class="custom-input" formControlName="otherDeductions" min="0" />
                </div>
              </div>

              <!-- Old Regime Deductions -->
              <div *ngIf="taxForm.get('taxRegime')?.value === 'old'" formGroupName="deductionsOldRegime">
                <div class="slds-grid slds-gutters slds-wrap">
                  <div class="slds-col slds-size_1-of-2 slds-m-bottom_small">
                    <label class="custom-label">Sec 80C (Max 1.5L)</label>
                    <input type="number" class="custom-input" formControlName="section80C" min="0" />
                  </div>
                  <div class="slds-col slds-size_1-of-2 slds-m-bottom_small">
                    <label class="custom-label">Sec 80D (Health Ins.)</label>
                    <input type="number" class="custom-input" formControlName="section80D" min="0" />
                  </div>
                </div>
                <div class="slds-grid slds-gutters slds-wrap">
                  <div class="slds-col slds-size_1-of-2 slds-m-bottom_small">
                    <label class="custom-label">Sec 24(b) (Home Loan Int.)</label>
                    <input type="number" class="custom-input" formControlName="section24b" min="0" />
                  </div>
                  <div class="slds-col slds-size_1-of-2 slds-m-bottom_small">
                    <label class="custom-label">Other Old Deductions</label>
                    <input type="number" class="custom-input" formControlName="other80Deductions" min="0" />
                  </div>
                </div>
              </div>

              <!-- Taxes Already Paid -->
              <h2 class="form-title slds-m-vertical_medium title-gradient">Prepaid Taxes</h2>
              <div class="slds-form-element slds-m-bottom_small">
                <label class="custom-label">TDS / TCS / Advance Tax Paid</label>
                <input type="number" class="custom-input" formControlName="taxPaid" min="0" />
              </div>

            </form>
          </div>
        </div>

        <!-- Result Content Panel (Right) -->
        <div class="slds-col slds-size_1-of-1 slds-large-size_7-of-12">
          <div class="results-dashboard" *ngIf="taxResult">
            
            <!-- Summary Core Metric Cards -->
            <div class="slds-grid slds-gutters slds-wrap">
              <div class="slds-col slds-size_1-of-1 slds-medium-size_1-of-2 slds-m-bottom_medium">
                <div class="metric-card tax-card">
                  <div class="metric-label">Estimated Tax Payable</div>
                  <div class="metric-value">{{ taxResult.grossTaxLiability | currency:'INR':'symbol':'1.0-0' }}</div>
                  <div class="metric-sub">{{ taxResult.averageMonthlyTax | currency:'INR':'symbol':'1.0-0' }} / month</div>
                </div>
              </div>
              <div class="slds-col slds-size_1-of-1 slds-medium-size_1-of-2 slds-m-bottom_medium">
                <div class="metric-card rate-card">
                  <div class="metric-label">Effective Tax Rate</div>
                  <div class="metric-value text-accent">{{ taxResult.effectiveTaxRate | number:'1.2-2' }}%</div>
                  <div class="metric-sub">Gross income after taxes: {{ taxResult.annualPostTaxIncome | currency:'INR':'symbol':'1.0-0' }}</div>
                </div>
              </div>
            </div>

            <!-- Detailed Breakdown Panel -->
            <div class="glass-panel slds-p-around_large slds-m-bottom_large">
              <h3 class="slds-text-heading_medium slds-m-bottom_medium title-gradient">Financial Summary</h3>
              <dl class="breakdown-list">
                <div class="breakdown-row">
                  <dt>Gross Total Income (Normal)</dt>
                  <dd>{{ taxResult.grossTotalIncome | currency:'INR':'symbol':'1.0-0' }}</dd>
                </div>
                <div class="breakdown-row text-red" *ngIf="taxResult.standardDeduction > 0">
                  <dt>Standard Deduction (applied)</dt>
                  <dd>-{{ taxResult.standardDeduction | currency:'INR':'symbol':'1.0-0' }}</dd>
                </div>
                <div class="breakdown-row text-red" *ngIf="taxResult.otherDeductions > 0">
                  <dt>Other Deductions & Exemptions</dt>
                  <dd>-{{ taxResult.otherDeductions | currency:'INR':'symbol':'1.0-0' }}</dd>
                </div>
                <div class="breakdown-row total-highlight">
                  <dt>Taxable Normal Income</dt>
                  <dd>{{ taxResult.taxableNormalIncome | currency:'INR':'symbol':'1.0-0' }}</dd>
                </div>
                <div class="breakdown-row" *ngIf="taxResult.specialRateIncome > 0">
                  <dt>Special-Rate Income</dt>
                  <dd>{{ taxResult.specialRateIncome | currency:'INR':'symbol':'1.0-0' }}</dd>
                </div>
                <div class="breakdown-row slds-m-top_small">
                  <dt>Base Tax (Normal + Special)</dt>
                  <dd>{{ taxResult.taxBeforeRebate | currency:'INR':'symbol':'1.0-0' }}</dd>
                </div>
                <div class="breakdown-row text-green" *ngIf="taxResult.rebate87A.amount > 0">
                  <dt>Section 87A Rebate <span *ngIf="taxResult.rebate87A.marginalRelief > 0">(with Marginal Relief)</span></dt>
                  <dd>-{{ taxResult.rebate87A.amount | currency:'INR':'symbol':'1.0-0' }}</dd>
                </div>
                <div class="breakdown-row" *ngIf="taxResult.surcharge.amount > 0">
                  <dt>Surcharge <span *ngIf="taxResult.surcharge.marginalRelief > 0">(with Marginal Relief)</span></dt>
                  <dd>+{{ taxResult.surcharge.amount | currency:'INR':'symbol':'1.0-0' }}</dd>
                </div>
                <div class="breakdown-row">
                  <dt>Health & Education Cess (4%)</dt>
                  <dd>+{{ taxResult.cess | currency:'INR':'symbol':'1.0-0' }}</dd>
                </div>
                <div class="breakdown-row gross-total">
                  <dt>Gross Tax Liability</dt>
                  <dd>{{ taxResult.grossTaxLiability | currency:'INR':'symbol':'1.0-0' }}</dd>
                </div>
                <div class="breakdown-row text-blue" *ngIf="taxResult.taxPaid > 0">
                  <dt>Prepaid Tax (TDS / Advance Tax)</dt>
                  <dd>-{{ taxResult.taxPaid | currency:'INR':'symbol':'1.0-0' }}</dd>
                </div>
                <div class="breakdown-row final-settlement">
                  <dt>{{ taxResult.netTaxPayable >= 0 ? 'Net Tax Payable' : 'Estimated Refund' }}</dt>
                  <dd [class.text-green]="taxResult.netTaxPayable < 0">
                    {{ (taxResult.netTaxPayable >= 0 ? taxResult.netTaxPayable : -taxResult.netTaxPayable) | currency:'INR':'symbol':'1.0-0' }}
                  </dd>
                </div>
              </dl>
            </div>

            <!-- Chart Visualizations -->
            <div class="glass-panel slds-p-around_large slds-m-bottom_large" *ngIf="showCharts">
              <h3 class="slds-text-heading_medium slds-m-bottom_medium title-gradient">Income Allocation</h3>
              <div class="chart-box">
                <canvas baseChart
                  [data]="doughnutChartData"
                  [options]="doughnutChartOptions"
                  [type]="'doughnut'">
                </canvas>
              </div>
            </div>

            <!-- Slab-by-slab progressive analysis -->
            <app-slab-breakdown [slabResult]="taxResult.slabBreakdown"></app-slab-breakdown>

            <!-- Explainer Box -->
            <div class="glass-panel slds-p-around_large slds-m-top_medium">
              <h3 class="slds-text-heading_medium slds-m-bottom_medium title-gradient">How this was calculated</h3>
              <ul class="explainer-list">
                <li *ngFor="let step of taxResult.explanation" class="explainer-step">
                  <span class="step-bullet">&bull;</span> {{ step }}
                </li>
              </ul>
            </div>

          </div>
        </div>

      </div>
    </div>
  `,
  styles: [`
    .individual-container {
      animation: fadeIn 0.4s ease-out;
    }
    
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .glass-panel {
      background: white;
      border-radius: 16px;
      border: 1px solid #e2e8f0;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.02);
    }

    .form-title {
      font-size: 1.15rem;
      font-weight: 700;
      letter-spacing: -0.5px;
      border-bottom: 2px solid #f1f5f9;
      padding-bottom: 6px;
    }

    .title-gradient {
      background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .custom-label {
      font-weight: 600;
      color: #475569;
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      display: block;
      margin-bottom: 4px;
    }

    .custom-select, .custom-input {
      width: 100%;
      border-radius: 8px;
      border: 2px solid #cbd5e1;
      padding: 8px 12px;
      font-size: 0.95rem;
      transition: all 0.2s ease;
      background-color: #f8fafc;
      height: 38px;
    }

    .custom-select:focus, .custom-input:focus {
      border-color: #6366f1;
      box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15);
      background-color: white;
      outline: none;
    }

    .sub-hint {
      font-size: 0.75rem;
      color: #64748b;
      display: block;
      margin-top: 2px;
    }

    .metric-card {
      background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
      color: white;
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
    }

    .rate-card {
      background: linear-gradient(135deg, #6366f1 0%, #4338ca 100%);
    }

    .metric-label {
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 1px;
      opacity: 0.8;
      font-weight: 600;
    }

    .metric-value {
      font-size: 2.2rem;
      font-weight: 800;
      line-height: 1.2;
      margin-top: 4px;
    }

    .metric-sub {
      font-size: 0.85rem;
      opacity: 0.9;
      margin-top: 6px;
    }

    .breakdown-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .breakdown-row {
      display: flex;
      justify-content: space-between;
      font-size: 0.95rem;
      color: #334155;
    }

    .breakdown-row dt {
      font-weight: 500;
    }

    .breakdown-row dd {
      font-weight: 600;
      font-family: monospace;
    }

    .total-highlight {
      border-top: 1px dashed #cbd5e1;
      border-bottom: 1px dashed #cbd5e1;
      padding: 8px 0;
      font-weight: 700;
      font-size: 1.05rem;
      color: #1e293b;
    }

    .gross-total {
      border-top: 1px solid #cbd5e1;
      padding-top: 8px;
      font-weight: 700;
      font-size: 1.1rem;
      color: #1e293b;
    }

    .final-settlement {
      border-top: 2px solid #6366f1;
      padding-top: 10px;
      font-weight: 800;
      font-size: 1.25rem;
      color: #1e293b;
    }

    .text-red { color: #dc2626; }
    .text-green { color: #16a34a; }
    .text-blue { color: #2563eb; }

    .chart-box {
      max-width: 250px;
      margin: 0 auto;
    }

    .explainer-list {
      list-style-type: none;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .explainer-step {
      font-size: 0.9rem;
      color: #475569;
      line-height: 1.4;
      display: flex;
      gap: 8px;
    }

    .step-bullet {
      color: #6366f1;
      font-weight: bold;
    }
  `]
})
export class IndividualTaxComponent implements OnInit {
  taxForm!: FormGroup;
  taxResult: IndividualTaxResult | null = null;
  showSalaryOrPension = true;
  showCharts = false;

  // Chart configuration
  public doughnutChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom', labels: { font: { family: "'Inter', sans-serif" } } }
    },
    cutout: '70%'
  };
  public doughnutChartData: ChartData<'doughnut'> = {
    labels: ['Net Take-Home', 'Tax Paid', 'Standard Deduction'],
    datasets: [{ data: [0, 0, 0] }]
  };

  constructor(
    private fb: FormBuilder,
    private individualTaxService: IndividualTaxService
  ) {}

  ngOnInit() {
    this.initForm();
    this.calculate();

    this.taxForm.valueChanges.subscribe(() => {
      this.calculate();
    });

    this.taxForm.get('employmentType')?.valueChanges.subscribe(type => {
      this.showSalaryOrPension = type === 'salaried' || type === 'pensioner';
      if (!this.showSalaryOrPension) {
        this.taxForm.get('grossSalary')?.setValue(0, { emitEvent: false });
        this.taxForm.get('pensionIncome')?.setValue(0, { emitEvent: false });
      }
    });
  }

  initForm() {
    this.taxForm = this.fb.group({
      financialYear: ['2025-26'],
      residentialStatus: ['resident'],
      ageCategory: ['below_60'],
      taxRegime: ['new'],
      employmentType: ['salaried'],
      grossSalary: [1200000],
      pensionIncome: [0],
      businessIncome: [0],
      rentalIncome: [0],
      interestIncome: [0],
      dividendIncome: [0],
      otherIncome: [0],
      deductionsOldRegime: this.fb.group({
        section80C: [150000],
        section80D: [25000],
        section24b: [0],
        other80Deductions: [0]
      }),
      deductionsNewRegime: this.fb.group({
        section80CCD2: [0],
        otherDeductions: [0]
      }),
      specialRateIncome: this.fb.group({
        longTermCapitalGains: [0],
        shortTermCapitalGains: [0],
        otherSpecialIncome: [0]
      }),
      taxPaid: [0]
    });
  }

  calculate() {
    const input: IndividualTaxInput = this.taxForm.value;
    
    // Ensure all numeric fields are sanitized
    const sanitizedInput: IndividualTaxInput = {
      ...input,
      grossSalary: input.grossSalary || 0,
      pensionIncome: input.pensionIncome || 0,
      businessIncome: input.businessIncome || 0,
      rentalIncome: input.rentalIncome || 0,
      interestIncome: input.interestIncome || 0,
      dividendIncome: input.dividendIncome || 0,
      otherIncome: input.otherIncome || 0,
      deductionsOldRegime: {
        section80C: input.deductionsOldRegime?.section80C || 0,
        section80D: input.deductionsOldRegime?.section80D || 0,
        section24b: input.deductionsOldRegime?.section24b || 0,
        other80Deductions: input.deductionsOldRegime?.other80Deductions || 0
      },
      deductionsNewRegime: {
        section80CCD2: input.deductionsNewRegime?.section80CCD2 || 0,
        otherDeductions: input.deductionsNewRegime?.otherDeductions || 0
      },
      specialRateIncome: {
        longTermCapitalGains: input.specialRateIncome?.longTermCapitalGains || 0,
        shortTermCapitalGains: input.specialRateIncome?.shortTermCapitalGains || 0,
        otherSpecialIncome: input.specialRateIncome?.otherSpecialIncome || 0
      },
      taxPaid: input.taxPaid || 0
    };

    this.taxResult = this.individualTaxService.calculateTax(sanitizedInput);
    this.updateCharts();
  }

  updateCharts() {
    if (this.taxResult) {
      const netTakeHome = this.taxResult.grossTotalIncome + this.taxResult.specialRateIncome - this.taxResult.grossTaxLiability;
      this.doughnutChartData = {
        labels: ['Net Take-Home', 'Tax Liability', 'Standard Deduction'],
        datasets: [{
          data: [
            Math.max(0, netTakeHome), 
            this.taxResult.grossTaxLiability, 
            this.taxResult.standardDeduction
          ],
          backgroundColor: ['#10b981', '#ef4444', '#6366f1'],
          borderWidth: 0
        }]
      };
      this.showCharts = (this.taxResult.grossTotalIncome + this.taxResult.specialRateIncome) > 0;
    }
  }
}
