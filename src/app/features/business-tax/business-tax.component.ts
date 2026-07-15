import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { BusinessTaxService } from '../../core/services/business-tax.service';
import { BusinessTaxInput, BusinessTaxResult, IndividualTaxInput, IndividualTaxResult } from '../../core/models/tax.models';
import { IndividualTaxService } from '../../core/services/individual-tax.service';
import { DisclaimerComponent } from '../../shared/components/disclaimer/disclaimer.component';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration, ChartData } from 'chart.js';

@Component({
  selector: 'app-business-tax',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DisclaimerComponent, NgChartsModule],
  template: `
    <div class="business-container slds-p-around_large">
      <div class="slds-grid slds-gutters slds-wrap">
        
        <!-- Input Form Sidebar (Left) -->
        <div class="slds-col slds-size_1-of-1 slds-large-size_5-of-12 slds-m-bottom_large">
          <div class="glass-panel slds-p-around_large">
            <h2 class="form-title slds-m-bottom_medium title-gradient">Business Profile</h2>
            <form [formGroup]="businessForm">
              
              <!-- Legal Structure -->
              <div class="slds-form-element slds-m-bottom_small">
                <label class="custom-label">Legal Structure</label>
                <select class="custom-select" formControlName="entityType">
                  <option value="sole_proprietor">Sole Proprietorship</option>
                  <option value="individual_professional">Individual Professional</option>
                  <option value="partnership_firm">Partnership Firm</option>
                  <option value="llp">Limited Liability Partnership (LLP)</option>
                  <option value="domestic_company">Domestic Company</option>
                </select>
              </div>

              <!-- Extra inputs for Sole Proprietor / Professional -->
              <div class="owner-panel slds-m-bottom_medium" *ngIf="isSoleProprietor">
                <h3 class="slds-text-title_caps slds-m-bottom_x-small" style="font-weight: 700; color: #4f46e5;">Individual Owner Details</h3>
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
                <div class="slds-form-element">
                  <label class="custom-label">Tax Regime</label>
                  <select class="custom-select" formControlName="taxRegime">
                    <option value="new">New Regime (Default - Sec 115BAC)</option>
                    <option value="old">Old Regime</option>
                  </select>
                </div>
                <div class="info-note slds-m-top_small">
                  Note: A sole proprietorship/professional is taxed in the hands of the individual owner using normal slab rates. 
                  Opting out of the default new regime and later re-entering it involves Form 10-IEA and restrictions on switching.
                </div>
              </div>

              <!-- Extra inputs for Company -->
              <div class="company-panel slds-m-bottom_medium" *ngIf="isCompany">
                <label class="custom-label">Tax Regime / Company Section</label>
                <select class="custom-select" formControlName="companyRegime">
                  <option value="standard_30">Regular Company @ 30%</option>
                  <option value="turnover_25">Turnover-based Regular @ 25% (Turnover ≤ ₹400 Cr)</option>
                  <option value="sec_115ba">Section 115BA @ 25%</option>
                  <option value="sec_115baa">Section 115BAA @ 22% (Opted flat concessional rate)</option>
                  <option value="sec_115bab">Section 115BAB @ 15% (Mfg setup after Oct 2019)</option>
                </select>
                <div class="info-note slds-m-top_small">
                  Concessional sections (115BAA/BAB) require confirmation of eligibility and have restrictions on standard 
                  tax deductions. They are exempt from MAT.
                </div>
              </div>

              <!-- Financial Inputs -->
              <h2 class="form-title slds-m-vertical_medium title-gradient">Revenue & Receipts</h2>
              <div class="slds-form-element slds-m-bottom_small">
                <label class="custom-label">Gross Revenue / Sales / Receipts</label>
                <input type="number" class="custom-input" formControlName="revenue" min="0" />
              </div>
              <div class="slds-form-element slds-m-bottom_small">
                <label class="custom-label">Other Taxable Business Incomes</label>
                <input type="number" class="custom-input" formControlName="otherIncome" min="0" />
              </div>

              <h2 class="form-title slds-m-vertical_medium title-gradient">Business Expenses</h2>
              <div class="slds-grid slds-gutters slds-wrap">
                <div class="slds-col slds-size_1-of-2 slds-m-bottom_small">
                  <label class="custom-label">Operating Expenses</label>
                  <input type="number" class="custom-input" formControlName="operatingExpenses" min="0" />
                </div>
                <div class="slds-col slds-size_1-of-2 slds-m-bottom_small">
                  <label class="custom-label">Employee Benefits</label>
                  <input type="number" class="custom-input" formControlName="employeeExpenses" min="0" />
                </div>
              </div>
              
              <div class="slds-grid slds-gutters slds-wrap">
                <div class="slds-col slds-size_1-of-2 slds-m-bottom_small">
                  <label class="custom-label">Rent & Rates</label>
                  <input type="number" class="custom-input" formControlName="rent" min="0" />
                </div>
                <div class="slds-col slds-size_1-of-2 slds-m-bottom_small">
                  <label class="custom-label">Interest Expense</label>
                  <input type="number" class="custom-input" formControlName="interestExpense" min="0" />
                </div>
              </div>

              <div class="slds-grid slds-gutters slds-wrap">
                <div class="slds-col slds-size_1-of-2 slds-m-bottom_small">
                  <label class="custom-label">Depreciation (as per Tax Act)</label>
                  <input type="number" class="custom-input" formControlName="depreciation" min="0" />
                </div>
                <div class="slds-col slds-size_1-of-2 slds-m-bottom_small">
                  <label class="custom-label">Other Expenses</label>
                  <input type="number" class="custom-input" formControlName="otherExpenses" min="0" />
                </div>
              </div>

              <!-- Adjustments & Losses -->
              <h2 class="form-title slds-m-vertical_medium title-gradient">Adjustments & Offsets</h2>
              <div class="slds-grid slds-gutters slds-wrap">
                <div class="slds-col slds-size_1-of-2 slds-m-bottom_small">
                  <label class="custom-label">Disallowable Expenses</label>
                  <input type="number" class="custom-input" formControlName="disallowableExpenses" min="0" />
                </div>
                <div class="slds-col slds-size_1-of-2 slds-m-bottom_small">
                  <label class="custom-label">Eligible Deductions</label>
                  <input type="number" class="custom-input" formControlName="eligibleDeductions" min="0" />
                </div>
              </div>
              
              <div class="slds-grid slds-gutters slds-wrap">
                <div class="slds-col slds-size_1-of-2 slds-m-bottom_small">
                  <label class="custom-label">Brought-Forward Loss</label>
                  <input type="number" class="custom-input" formControlName="broughtForwardLoss" min="0" />
                </div>
                <div class="slds-col slds-size_1-of-2 slds-m-bottom_small">
                  <label class="custom-label">Unabsorbed Depreciation</label>
                  <input type="number" class="custom-input" formControlName="unabsorbedDepreciation" min="0" />
                </div>
              </div>

              <div class="slds-form-element slds-m-bottom_small" *ngIf="isCompany || isFirmOrLlp">
                <label class="custom-label">Book Profit (MAT/AMT baseline)</label>
                <input type="number" class="custom-input" formControlName="bookProfit" min="0" />
              </div>

              <!-- Tax Paid -->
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
          
          <!-- Individual Owner Slabs result (if Sole Proprietorship / Professional) -->
          <div *ngIf="isSoleProprietor && indResult" class="results-dashboard">
            <div class="slds-box slds-theme_info slds-m-bottom_medium" style="background-color: #eff6ff; border-color: #bfdbfe;">
              <span style="font-weight: 700; color: #1e40af;">Sole Proprietorship Taxation Notice:</span>
              <p style="color: #1e3a8a; font-size: 0.9rem;" class="slds-m-top_xx-small">
                A sole proprietorship/professional is NOT taxed as a corporate entity. The business profit 
                (₹{{ businessTaxResult?.taxableProfit?.toLocaleString('en-IN') }}) is added directly to the owner's 
                other incomes and taxed using individual slab rates.
              </p>
            </div>
            
            <div class="slds-grid slds-gutters slds-wrap">
              <div class="slds-col slds-size_1-of-1 slds-medium-size_1-of-2 slds-m-bottom_medium">
                <div class="metric-card tax-card">
                  <div class="metric-label">Estimated Owner Tax Payable</div>
                  <div class="metric-value">{{ indResult.grossTaxLiability | currency:'INR':'symbol':'1.0-0' }}</div>
                  <div class="metric-sub">{{ indResult.averageMonthlyTax | currency:'INR':'symbol':'1.0-0' }} / month</div>
                </div>
              </div>
              <div class="slds-col slds-size_1-of-1 slds-medium-size_1-of-2 slds-m-bottom_medium">
                <div class="metric-card rate-card">
                  <div class="metric-label">Effective Owner Tax Rate</div>
                  <div class="metric-value text-accent">{{ indResult.effectiveTaxRate | number:'1.2-2' }}%</div>
                  <div class="metric-sub">Effective rate on business profit.</div>
                </div>
              </div>
            </div>

            <!-- Individual tax explanation/summary details -->
            <div class="glass-panel slds-p-around_large slds-m-bottom_large">
              <h3 class="slds-text-heading_medium slds-m-bottom_medium title-gradient">Business Income Details</h3>
              <dl class="breakdown-list">
                <div class="breakdown-row">
                  <dt>Business Gross Profits (Taxable)</dt>
                  <dd>{{ businessTaxResult?.taxableProfit | currency:'INR':'symbol':'1.0-0' }}</dd>
                </div>
                <div class="breakdown-row total-highlight">
                  <dt>Aggregate Taxable Income</dt>
                  <dd>{{ indResult.taxableNormalIncome | currency:'INR':'symbol':'1.0-0' }}</dd>
                </div>
                <div class="breakdown-row slds-m-top_small">
                  <dt>Tax on Slabs before Rebate</dt>
                  <dd>{{ indResult.taxBeforeRebate | currency:'INR':'symbol':'1.0-0' }}</dd>
                </div>
                <div class="breakdown-row text-green" *ngIf="indResult.rebate87A.amount > 0">
                  <dt>Section 87A Rebate</dt>
                  <dd>-{{ indResult.rebate87A.amount | currency:'INR':'symbol':'1.0-0' }}</dd>
                </div>
                <div class="breakdown-row" *ngIf="indResult.surcharge.amount > 0">
                  <dt>Surcharge</dt>
                  <dd>+{{ indResult.surcharge.amount | currency:'INR':'symbol':'1.0-0' }}</dd>
                </div>
                <div class="breakdown-row">
                  <dt>Cess (4%)</dt>
                  <dd>+{{ indResult.cess | currency:'INR':'symbol':'1.0-0' }}</dd>
                </div>
                <div class="breakdown-row final-settlement">
                  <dt>Gross Owner Tax Liability</dt>
                  <dd>{{ indResult.grossTaxLiability | currency:'INR':'symbol':'1.0-0' }}</dd>
                </div>
              </dl>
            </div>
            
            <div class="glass-panel slds-p-around_large slds-m-bottom_large">
              <h3 class="slds-text-heading_medium slds-m-bottom_medium title-gradient">Step-by-Step Business Calculation</h3>
              <ul class="explainer-list">
                <li *ngFor="let step of businessTaxResult?.explanation" class="explainer-step">
                  <span class="step-bullet">&bull;</span> {{ step }}
                </li>
              </ul>
            </div>

            <div class="glass-panel slds-p-around_large">
              <h3 class="slds-text-heading_medium slds-m-bottom_medium title-gradient">Step-by-Step Slab Calculation</h3>
              <ul class="explainer-list">
                <li *ngFor="let step of indResult.explanation" class="explainer-step">
                  <span class="step-bullet">&bull;</span> {{ step }}
                </li>
              </ul>
            </div>
          </div>

          <!-- Business Entity Results (LLP, Firm, Corporate) -->
          <div *ngIf="!isSoleProprietor && businessTaxResult" class="results-dashboard">
            <div class="slds-grid slds-gutters slds-wrap">
              <div class="slds-col slds-size_1-of-1 slds-medium-size_1-of-2 slds-m-bottom_medium">
                <div class="metric-card tax-card">
                  <div class="metric-label">Estimated Entity Tax Payable</div>
                  <div class="metric-value">{{ businessTaxResult.finalEstimatedTaxLiability | currency:'INR':'symbol':'1.0-0' }}</div>
                  <div class="metric-sub">
                    Taxpayer category: <strong>{{ businessTaxResult.entityType === 'llp' ? 'LLP' : (businessTaxResult.entityType === 'partnership_firm' ? 'Partnership Firm' : 'Domestic Company') }}</strong>
                  </div>
                </div>
              </div>
              <div class="slds-col slds-size_1-of-1 slds-medium-size_1-of-2 slds-m-bottom_medium">
                <div class="metric-card rate-card">
                  <div class="metric-label">Effective Corporate Tax Rate</div>
                  <div class="metric-value text-accent">{{ businessTaxResult.effectiveTaxRateOnTaxable | number:'1.2-2' }}%</div>
                  <div class="metric-sub">On accounting profit: {{ businessTaxResult.effectiveTaxRateOnAccounting | number:'1.2-2' }}%</div>
                </div>
              </div>
            </div>

            <!-- Detailed corporate breakdown -->
            <div class="glass-panel slds-p-around_large slds-m-bottom_large">
              <h3 class="slds-text-heading_medium slds-m-bottom_medium title-gradient">Business Tax Summary</h3>
              <dl class="breakdown-list">
                <div class="breakdown-row">
                  <dt>Revenue & Other Income</dt>
                  <dd>{{ (businessTaxResult.revenue + businessTaxResult.otherIncome) | currency:'INR':'symbol':'1.0-0' }}</dd>
                </div>
                <div class="breakdown-row text-red">
                  <dt>Total Allowable Expenses</dt>
                  <dd>-{{ businessTaxResult.totalExpenses | currency:'INR':'symbol':'1.0-0' }}</dd>
                </div>
                <div class="breakdown-row total-highlight">
                  <dt>Accounting Profit</dt>
                  <dd>{{ businessTaxResult.accountingProfit | currency:'INR':'symbol':'1.0-0' }}</dd>
                </div>
                <div class="breakdown-row slds-m-top_small">
                  <dt>Base Tax (on Taxable Profit)</dt>
                  <dd>{{ businessTaxResult.baseTax | currency:'INR':'symbol':'1.0-0' }}</dd>
                </div>
                <div class="breakdown-row" *ngIf="businessTaxResult.surcharge.amount > 0">
                  <dt>Surcharge <span *ngIf="businessTaxResult.surcharge.marginalRelief > 0">(with Marginal Relief)</span></dt>
                  <dd>+{{ businessTaxResult.surcharge.amount | currency:'INR':'symbol':'1.0-0' }}</dd>
                </div>
                <div class="breakdown-row">
                  <dt>Health & Education Cess (4%)</dt>
                  <dd>+{{ businessTaxResult.cess | currency:'INR':'symbol':'1.0-0' }}</dd>
                </div>
                <div class="breakdown-row gross-total">
                  <dt>Normal Tax Liability</dt>
                  <dd>{{ businessTaxResult.normalTaxLiability | currency:'INR':'symbol':'1.0-0' }}</dd>
                </div>
                <div class="breakdown-row text-blue" *ngIf="businessTaxResult.matOrAmtLiability > 0">
                  <dt>{{ businessTaxResult.entityType === 'domestic_company' ? 'Minimum Alternate Tax (MAT)' : 'Alternative Minimum Tax (AMT)' }}</dt>
                  <dd>{{ businessTaxResult.matOrAmtLiability | currency:'INR':'symbol':'1.0-0' }}</dd>
                </div>
                <div class="breakdown-row final-settlement">
                  <dt>Final Tax Liability</dt>
                  <dd [class.text-red]="businessTaxResult.matOrAmtApplied">
                    {{ businessTaxResult.finalEstimatedTaxLiability | currency:'INR':'symbol':'1.0-0' }}
                  </dd>
                </div>
              </dl>
            </div>

            <!-- Charts for businesses -->
            <div class="glass-panel slds-p-around_large slds-m-bottom_large" *ngIf="showCharts">
              <h3 class="slds-text-heading_medium slds-m-bottom_medium title-gradient">Business Income Allocation</h3>
              <div class="chart-box">
                <canvas baseChart
                  [data]="doughnutChartData"
                  [options]="doughnutChartOptions"
                  [type]="'doughnut'">
                </canvas>
              </div>
            </div>

            <!-- Step by step calculations -->
            <div class="glass-panel slds-p-around_large">
              <h3 class="slds-text-heading_medium slds-m-bottom_medium title-gradient">How this was calculated</h3>
              <ul class="explainer-list">
                <li *ngFor="let step of businessTaxResult.explanation" class="explainer-step">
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
    .business-container {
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

    .info-note {
      font-size: 0.78rem;
      color: #4b5563;
      background-color: #f3f4f6;
      padding: 10px 12px;
      border-radius: 8px;
      border-left: 3px solid #6366f1;
      line-height: 1.4;
    }

    .owner-panel, .company-panel {
      background-color: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 16px;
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
export class BusinessTaxComponent implements OnInit {
  businessForm!: FormGroup;
  businessTaxResult: BusinessTaxResult | null = null;
  indResult: IndividualTaxResult | null = null;
  isSoleProprietor = true;
  isCompany = false;
  isFirmOrLlp = false;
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
    labels: ['Net Post-tax Profit', 'Tax Liability', 'Expenses'],
    datasets: [{ data: [0, 0, 0] }]
  };

  constructor(
    private fb: FormBuilder,
    private businessTaxService: BusinessTaxService,
    private individualTaxService: IndividualTaxService
  ) {}

  ngOnInit() {
    this.initForm();
    this.calculate();

    this.businessForm.valueChanges.subscribe(() => {
      this.calculate();
    });

    this.businessForm.get('entityType')?.valueChanges.subscribe(type => {
      this.isSoleProprietor = type === 'sole_proprietor' || type === 'individual_professional';
      this.isCompany = type === 'domestic_company';
      this.isFirmOrLlp = type === 'partnership_firm' || type === 'llp';
    });
  }

  initForm() {
    this.businessForm = this.fb.group({
      entityType: ['sole_proprietor'],
      financialYear: ['2025-26'],
      residentialStatus: ['resident'],
      ageCategory: ['below_60'],
      taxRegime: ['new'],
      companyRegime: ['turnover_25'],
      revenue: [1500000],
      otherIncome: [0],
      operatingExpenses: [300000],
      employeeExpenses: [200000],
      rent: [50000],
      interestExpense: [0],
      depreciation: [50000],
      otherExpenses: [0],
      disallowableExpenses: [0],
      eligibleDeductions: [0],
      broughtForwardLoss: [0],
      unabsorbedDepreciation: [0],
      bookProfit: [0],
      taxPaid: [0]
    });
  }

  calculate() {
    const input: BusinessTaxInput = this.businessForm.value;

    const sanitizedInput: BusinessTaxInput = {
      ...input,
      revenue: input.revenue || 0,
      otherIncome: input.otherIncome || 0,
      operatingExpenses: input.operatingExpenses || 0,
      employeeExpenses: input.employeeExpenses || 0,
      rent: input.rent || 0,
      interestExpense: input.interestExpense || 0,
      depreciation: input.depreciation || 0,
      otherExpenses: input.otherExpenses || 0,
      disallowableExpenses: input.disallowableExpenses || 0,
      eligibleDeductions: input.eligibleDeductions || 0,
      broughtForwardLoss: input.broughtForwardLoss || 0,
      unabsorbedDepreciation: input.unabsorbedDepreciation || 0,
      bookProfit: input.bookProfit || 0,
      taxPaid: input.taxPaid || 0
    };

    // Calculate core business profit & details
    this.businessTaxResult = this.businessTaxService.calculateBusinessTax(sanitizedInput);

    if (this.isSoleProprietor) {
      // Create individual simulation based on business taxable profit
      const indInput: IndividualTaxInput = {
        financialYear: input.financialYear,
        residentialStatus: (input as any).residentialStatus,
        ageCategory: (input as any).ageCategory,
        taxRegime: (input as any).taxRegime,
        employmentType: 'self_employed',
        grossSalary: 0,
        pensionIncome: 0,
        businessIncome: this.businessTaxResult.taxableProfit, // add business profits here
        rentalIncome: 0,
        interestIncome: 0,
        dividendIncome: 0,
        otherIncome: 0,
        deductionsOldRegime: {
          section80C: 0,
          section80D: 0,
          section24b: 0,
          other80Deductions: 0
        },
        deductionsNewRegime: {
          section80CCD2: 0,
          otherDeductions: 0
        },
        specialRateIncome: {
          longTermCapitalGains: 0,
          shortTermCapitalGains: 0,
          otherSpecialIncome: 0
        },
        taxPaid: input.taxPaid || 0
      };

      this.indResult = this.individualTaxService.calculateTax(indInput);
      this.businessTaxResult.finalEstimatedTaxLiability = this.indResult.grossTaxLiability;
      this.businessTaxResult.netTaxPayable = this.indResult.netTaxPayable;
      this.businessTaxResult.effectiveTaxRateOnTaxable = this.indResult.effectiveTaxRate;
      this.businessTaxResult.effectiveTaxRateOnAccounting = this.businessTaxResult.accountingProfit > 0 
        ? (this.indResult.grossTaxLiability / this.businessTaxResult.accountingProfit) * 100 : 0;
      this.businessTaxResult.estimatedPostTaxProfit = this.businessTaxResult.accountingProfit - this.indResult.grossTaxLiability;
    }

    this.updateCharts();
  }

  updateCharts() {
    if (this.businessTaxResult) {
      const netProfit = Math.max(0, this.businessTaxResult.estimatedPostTaxProfit);
      const tax = this.businessTaxResult.finalEstimatedTaxLiability;
      const expenses = this.businessTaxResult.totalExpenses;

      this.doughnutChartData = {
        labels: ['Net Profit', 'Taxes Paid', 'Expenses'],
        datasets: [{
          data: [netProfit, tax, expenses],
          backgroundColor: ['#10b981', '#ef4444', '#f59e0b'],
          borderWidth: 0
        }]
      };
      this.showCharts = (this.businessTaxResult.revenue + this.businessTaxResult.otherIncome) > 0;
    }
  }
}
