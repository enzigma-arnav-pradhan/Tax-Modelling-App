import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TaxComparisonService } from '../../core/services/tax-comparison.service';
import { IndividualTaxService } from '../../core/services/individual-tax.service';
import { BusinessTaxService } from '../../core/services/business-tax.service';
import { IndividualTaxInput, BusinessTaxInput, IndividualTaxResult, BusinessTaxResult } from '../../core/models/tax.models';
import { DisclaimerComponent } from '../../shared/components/disclaimer/disclaimer.component';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration, ChartData } from 'chart.js';

@Component({
  selector: 'app-tax-comparison',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DisclaimerComponent, NgChartsModule],
  template: `
    <div class="comparison-container slds-p-around_large">
      <!-- Selector Tabs -->
      <div class="tabs-container slds-m-bottom_large">
        <ul class="slds-sub-tabs">
          <li [class.slds-active]="activeTab === 'individual'" (click)="setTab('individual')">
            <span>👤 Individual Regime Comparison (Old vs New)</span>
          </li>
          <li [class.slds-active]="activeTab === 'business_structure'" (click)="setTab('business_structure')">
            <span>🏢 Business Structure Comparison</span>
          </li>
          <li [class.slds-active]="activeTab === 'corporate_regime'" (click)="setTab('corporate_regime')">
            <span>📊 Corporate Regimes (Regular vs 115BAA)</span>
          </li>
        </ul>
      </div>

      <!-- Tab 1: Individual Regime Comparison -->
      <div *ngIf="activeTab === 'individual'" class="tab-content">
        <div class="slds-grid slds-gutters slds-wrap">
          <div class="slds-col slds-size_1-of-1 slds-large-size_4-of-12 slds-m-bottom_medium">
            <div class="glass-panel slds-p-around_large">
              <h3 class="form-title title-gradient slds-m-bottom_medium">Comparison Inputs</h3>
              <form [formGroup]="indForm">
                <div class="slds-form-element slds-m-bottom_small">
                  <label class="custom-label">Gross Salary / Pension Income</label>
                  <input type="number" class="custom-input" formControlName="grossSalary" />
                </div>
                <div class="slds-form-element slds-m-bottom_small">
                  <label class="custom-label">Business / Professional Profit</label>
                  <input type="number" class="custom-input" formControlName="businessIncome" />
                </div>
                <div class="slds-form-element slds-m-bottom_small">
                  <label class="custom-label">Other Incomes (Interest, Rental, etc.)</label>
                  <input type="number" class="custom-input" formControlName="otherIncome" />
                </div>
                <div class="slds-form-element slds-m-bottom_small">
                  <label class="custom-label">Section 80C Deduction (Old Regime)</label>
                  <input type="number" class="custom-input" formControlName="section80C" />
                </div>
                <div class="slds-form-element slds-m-bottom_small">
                  <label class="custom-label">Section 80D / Other Deductions (Old Regime)</label>
                  <input type="number" class="custom-input" formControlName="section80D" />
                </div>
              </form>
            </div>
          </div>

          <div class="slds-col slds-size_1-of-1 slds-large-size_8-of-12" *ngIf="indCompareResult">
            <!-- Recommendation Box -->
            <div class="slds-box recommendation-alert slds-m-bottom_medium"
                 [ngClass]="{
                   'new-better': indCompareResult.recommendedRegime === 'new',
                   'old-better': indCompareResult.recommendedRegime === 'old',
                   'equal': indCompareResult.recommendedRegime === 'equal'
                 }">
              <div class="rec-title">
                📢 Estimated Recommendation
              </div>
              <p class="rec-text" *ngIf="indCompareResult.recommendedRegime === 'new'">
                Based solely on the information entered, the estimated tax is lower under the <strong>New Tax Regime (Section 115BAC)</strong> by <strong>{{ indCompareResult.difference | currency:'INR':'symbol':'1.0-0' }}</strong>.
              </p>
              <p class="rec-text" *ngIf="indCompareResult.recommendedRegime === 'old'">
                Based solely on the information entered, the estimated tax is lower under the <strong>Old Tax Regime</strong> by <strong>{{ indCompareResult.difference | currency:'INR':'symbol':'1.0-0' }}</strong>.
              </p>
              <p class="rec-text" *ngIf="indCompareResult.recommendedRegime === 'equal'">
                Both Old and New regimes yield equal tax liabilities for the information entered.
              </p>
            </div>

            <!-- Break-even notice -->
            <div class="slds-box break-even-box slds-m-bottom_medium" *ngIf="indCompareResult.breakEvenDeduction !== null">
              💡 <strong>Regime Break-Even analysis:</strong> You need a total deduction of at least
              <strong>{{ indCompareResult.breakEvenDeduction | currency:'INR':'symbol':'1.0-0' }}</strong> (excluding standard deduction) 
              under the Old Regime to match the New Regime's tax liability of {{ indCompareResult.newResult.grossTaxLiability | currency:'INR':'symbol':'1.0-0' }}.
            </div>

            <!-- Comparison Table -->
            <div class="glass-panel slds-p-around_large slds-m-bottom_large">
              <h3 class="slds-text-heading_medium slds-m-bottom_medium title-gradient">Side-by-Side Regime Breakdown</h3>
              <table class="slds-table slds-table_bordered slds-table_col-bordered slds-no-row-hover">
                <thead>
                  <tr class="slds-line-height_reset">
                    <th>Metric</th>
                    <th>Old Regime</th>
                    <th>New Regime</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Gross Total Income</td>
                    <td>{{ indCompareResult.oldResult.grossTotalIncome | currency:'INR':'symbol':'1.0-0' }}</td>
                    <td>{{ indCompareResult.newResult.grossTotalIncome | currency:'INR':'symbol':'1.0-0' }}</td>
                  </tr>
                  <tr class="text-red">
                    <td>Standard Deduction Applied</td>
                    <td>-{{ indCompareResult.oldResult.standardDeduction | currency:'INR':'symbol':'1.0-0' }}</td>
                    <td>-{{ indCompareResult.newResult.standardDeduction | currency:'INR':'symbol':'1.0-0' }}</td>
                  </tr>
                  <tr class="text-red">
                    <td>Other Deductions Applied</td>
                    <td>-{{ indCompareResult.oldResult.otherDeductions | currency:'INR':'symbol':'1.0-0' }}</td>
                    <td>-{{ indCompareResult.newResult.otherDeductions | currency:'INR':'symbol':'1.0-0' }}</td>
                  </tr>
                  <tr class="total-row">
                    <td><strong>Taxable Normal Income</strong></td>
                    <td><strong>{{ indCompareResult.oldResult.taxableNormalIncome | currency:'INR':'symbol':'1.0-0' }}</strong></td>
                    <td><strong>{{ indCompareResult.newResult.taxableNormalIncome | currency:'INR':'symbol':'1.0-0' }}</strong></td>
                  </tr>
                  <tr>
                    <td>Tax on Slab (Base)</td>
                    <td>{{ indCompareResult.oldResult.baseTaxOnNormalIncome | currency:'INR':'symbol':'1.0-0' }}</td>
                    <td>{{ indCompareResult.newResult.baseTaxOnNormalIncome | currency:'INR':'symbol':'1.0-0' }}</td>
                  </tr>
                  <tr class="text-green">
                    <td>Section 87A Rebate</td>
                    <td>-{{ indCompareResult.oldResult.rebate87A.amount | currency:'INR':'symbol':'1.0-0' }}</td>
                    <td>-{{ indCompareResult.newResult.rebate87A.amount | currency:'INR':'symbol':'1.0-0' }}</td>
                  </tr>
                  <tr>
                    <td>Surcharge</td>
                    <td>{{ indCompareResult.oldResult.surcharge.amount | currency:'INR':'symbol':'1.0-0' }}</td>
                    <td>{{ indCompareResult.newResult.surcharge.amount | currency:'INR':'symbol':'1.0-0' }}</td>
                  </tr>
                  <tr>
                    <td>Health & Cess (4%)</td>
                    <td>{{ indCompareResult.oldResult.cess | currency:'INR':'symbol':'1.0-0' }}</td>
                    <td>{{ indCompareResult.newResult.cess | currency:'INR':'symbol':'1.0-0' }}</td>
                  </tr>
                  <tr class="final-row">
                    <td><strong>Gross Tax Liability</strong></td>
                    <td class="text-highlight"><strong>{{ indCompareResult.oldResult.grossTaxLiability | currency:'INR':'symbol':'1.0-0' }}</strong></td>
                    <td class="text-highlight"><strong>{{ indCompareResult.newResult.grossTaxLiability | currency:'INR':'symbol':'1.0-0' }}</strong></td>
                  </tr>
                  <tr>
                    <td>Effective Tax Rate</td>
                    <td><strong>{{ indCompareResult.oldResult.effectiveTaxRate | number:'1.2-2' }}%</strong></td>
                    <td><strong>{{ indCompareResult.newResult.effectiveTaxRate | number:'1.2-2' }}%</strong></td>
                  </tr>
                  <tr class="text-green">
                    <td>Annual Post-Tax Income</td>
                    <td>{{ indCompareResult.oldResult.annualPostTaxIncome | currency:'INR':'symbol':'1.0-0' }}</td>
                    <td>{{ indCompareResult.newResult.annualPostTaxIncome | currency:'INR':'symbol':'1.0-0' }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Regime comparison chart -->
            <div class="glass-panel slds-p-around_large slds-m-bottom_large" *ngIf="showCharts">
              <h3 class="slds-text-heading_medium slds-m-bottom_medium title-gradient">Tax Liability Comparison</h3>
              <div class="chart-box">
                <canvas baseChart
                  [data]="regimeChartData"
                  [options]="barChartOptions"
                  [type]="'bar'">
                </canvas>
              </div>
            </div>

          </div>
        </div>
      </div>

      <!-- Tab 2: Business Structure Comparison -->
      <div *ngIf="activeTab === 'business_structure'" class="tab-content">
        <div class="slds-grid slds-gutters slds-wrap">
          <div class="slds-col slds-size_1-of-1 slds-large-size_4-of-12 slds-m-bottom_medium">
            <div class="glass-panel slds-p-around_large">
              <h3 class="form-title title-gradient slds-m-bottom_medium">Business Parameters</h3>
              <form [formGroup]="structForm">
                <div class="slds-form-element slds-m-bottom_small">
                  <label class="custom-label">Taxable Business Profits</label>
                  <input type="number" class="custom-input" formControlName="taxableProfit" />
                </div>
              </form>
            </div>
            
            <div class="slds-box disclaimer-box slds-m-top_medium">
              <span class="warning-header">⚠️ Warning: Legal Choice Impact</span>
              <p class="warning-text slds-m-top_xx-small">
                Entity choice (Proprietorship vs. Partnership vs. Domestic Company) affects legal liability, 
                regulatory compliance, statutory reporting, audit thresholds, profit distribution mechanisms, 
                and corporate tax rates beyond this simplified income tax model. Consult a qualified professional 
                before finalizing legal structures.
              </p>
            </div>
          </div>

          <div class="slds-col slds-size_1-of-1 slds-large-size_8-of-12" *ngIf="structCompareResult">
            <!-- Summary metrics -->
            <div class="glass-panel slds-p-around_large slds-m-bottom_large">
              <h3 class="slds-text-heading_medium slds-m-bottom_medium title-gradient">Structure Comparison Results</h3>
              <table class="slds-table slds-table_bordered slds-table_col-bordered slds-no-row-hover">
                <thead>
                  <tr class="slds-line-height_reset">
                    <th>Legal Structure</th>
                    <th>Base Tax Rate</th>
                    <th>Base Tax</th>
                    <th>Surcharge</th>
                    <th>Cess (4%)</th>
                    <th>Final Tax</th>
                    <th>Effective Rate</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Sole Proprietorship</strong> (New Slabs)</td>
                    <td>Progressive</td>
                    <td>{{ structCompareResult.prop.baseTax | currency:'INR':'symbol':'1.0-0' }}</td>
                    <td>{{ structCompareResult.prop.surcharge | currency:'INR':'symbol':'1.0-0' }}</td>
                    <td>{{ structCompareResult.prop.cess | currency:'INR':'symbol':'1.0-0' }}</td>
                    <td class="total-row"><strong>{{ structCompareResult.prop.total | currency:'INR':'symbol':'1.0-0' }}</strong></td>
                    <td><strong>{{ structCompareResult.prop.rate | number:'1.2-2' }}%</strong></td>
                  </tr>
                  <tr>
                    <td><strong>Partnership / LLP</strong></td>
                    <td>30% Flat</td>
                    <td>{{ structCompareResult.llp.baseTax | currency:'INR':'symbol':'1.0-0' }}</td>
                    <td>{{ structCompareResult.llp.surcharge | currency:'INR':'symbol':'1.0-0' }}</td>
                    <td>{{ structCompareResult.llp.cess | currency:'INR':'symbol':'1.0-0' }}</td>
                    <td class="total-row"><strong>{{ structCompareResult.llp.total | currency:'INR':'symbol':'1.0-0' }}</strong></td>
                    <td><strong>{{ structCompareResult.llp.rate | number:'1.2-2' }}%</strong></td>
                  </tr>
                  <tr>
                    <td><strong>Domestic Company</strong> (Sec 115BAA)</td>
                    <td>22% Flat</td>
                    <td>{{ structCompareResult.corp.baseTax | currency:'INR':'symbol':'1.0-0' }}</td>
                    <td>{{ structCompareResult.corp.surcharge | currency:'INR':'symbol':'1.0-0' }}</td>
                    <td>{{ structCompareResult.corp.cess | currency:'INR':'symbol':'1.0-0' }}</td>
                    <td class="total-row"><strong>{{ structCompareResult.corp.total | currency:'INR':'symbol':'1.0-0' }}</strong></td>
                    <td><strong>{{ structCompareResult.corp.rate | number:'1.2-2' }}%</strong></td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Structure comparison chart -->
            <div class="glass-panel slds-p-around_large slds-m-bottom_large" *ngIf="showCharts">
              <h3 class="slds-text-heading_medium slds-m-bottom_medium title-gradient">Tax Slabs by Legal Entity</h3>
              <div class="chart-box">
                <canvas baseChart
                  [data]="structChartData"
                  [options]="barChartOptions"
                  [type]="'bar'">
                </canvas>
              </div>
            </div>

          </div>
        </div>
      </div>

      <!-- Tab 3: Corporate Regimes -->
      <div *ngIf="activeTab === 'corporate_regime'" class="tab-content">
        <div class="slds-grid slds-gutters slds-wrap">
          <div class="slds-col slds-size_1-of-1 slds-large-size_4-of-12 slds-m-bottom_medium">
            <div class="glass-panel slds-p-around_large">
              <h3 class="form-title title-gradient slds-m-bottom_medium">Corporate Parameters</h3>
              <form [formGroup]="corpForm">
                <div class="slds-form-element slds-m-bottom_small">
                  <label class="custom-label">Company Taxable Profits</label>
                  <input type="number" class="custom-input" formControlName="taxableProfit" />
                </div>
                <div class="slds-form-element slds-m-bottom_small">
                  <label class="custom-label">Book Profit (MAT/AMT baseline)</label>
                  <input type="number" class="custom-input" formControlName="bookProfit" />
                </div>
              </form>
            </div>
          </div>

          <div class="slds-col slds-size_1-of-1 slds-large-size_8-of-12" *ngIf="corpCompareResult">
            <!-- MAT Notice -->
            <div class="slds-box recommendation-alert equal slds-m-bottom_medium">
              💼 <strong>Minimum Alternate Tax (MAT) Comparison Notice:</strong> Companies opting for Section 115BAA 
              are exempt from MAT. Standard corporate tax regimes are compared side-by-side with MAT (15%), applying 
              whichever is higher.
            </div>

            <!-- Comparison Table -->
            <div class="glass-panel slds-p-around_large slds-m-bottom_large">
              <h3 class="slds-text-heading_medium slds-m-bottom_medium title-gradient">Regular Company vs Section 115BAA</h3>
              <table class="slds-table slds-table_bordered slds-table_col-bordered slds-no-row-hover">
                <thead>
                  <tr class="slds-line-height_reset">
                    <th>Calculation Component</th>
                    <th>Regular Company (Turnover ≤ 400Cr)</th>
                    <th>Section 115BAA (Concessional)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Base Tax Rate</td>
                    <td>25%</td>
                    <td>22%</td>
                  </tr>
                  <tr>
                    <td>Base Tax Liability</td>
                    <td>{{ corpCompareResult.reg.baseTax | currency:'INR':'symbol':'1.0-0' }}</td>
                    <td>{{ corpCompareResult.con.baseTax | currency:'INR':'symbol':'1.0-0' }}</td>
                  </tr>
                  <tr>
                    <td>Surcharge Rate</td>
                    <td>{{ (corpCompareResult.reg.surchargeRate * 100).toFixed(0) }}% (threshold-based)</td>
                    <td>10% flat</td>
                  </tr>
                  <tr>
                    <td>Surcharge Amount</td>
                    <td>{{ corpCompareResult.reg.surcharge | currency:'INR':'symbol':'1.0-0' }}</td>
                    <td>{{ corpCompareResult.con.surcharge | currency:'INR':'symbol':'1.0-0' }}</td>
                  </tr>
                  <tr>
                    <td>Cess (4%)</td>
                    <td>{{ corpCompareResult.reg.cess | currency:'INR':'symbol':'1.0-0' }}</td>
                    <td>{{ corpCompareResult.con.cess | currency:'INR':'symbol':'1.0-0' }}</td>
                  </tr>
                  <tr class="total-row">
                    <td><strong>Normal Corporate Tax</strong></td>
                    <td><strong>{{ corpCompareResult.reg.normalTotal | currency:'INR':'symbol':'1.0-0' }}</strong></td>
                    <td><strong>{{ corpCompareResult.con.normalTotal | currency:'INR':'symbol':'1.0-0' }}</strong></td>
                  </tr>
                  <tr>
                    <td>Minimum Alternate Tax (MAT)</td>
                    <td>{{ corpCompareResult.reg.mat | currency:'INR':'symbol':'1.0-0' }} (applicable)</td>
                    <td>₹0 (exempt)</td>
                  </tr>
                  <tr class="final-row">
                    <td><strong>Final Estimated Corporate Tax</strong></td>
                    <td class="text-highlight"><strong>{{ corpCompareResult.reg.final | currency:'INR':'symbol':'1.0-0' }}</strong></td>
                    <td class="text-highlight"><strong>{{ corpCompareResult.con.final | currency:'INR':'symbol':'1.0-0' }}</strong></td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- corporate chart comparison -->
            <div class="glass-panel slds-p-around_large slds-m-bottom_large" *ngIf="showCharts">
              <h3 class="slds-text-heading_medium slds-m-bottom_medium title-gradient">Corporate Regime Comparison</h3>
              <div class="chart-box">
                <canvas baseChart
                  [data]="corpChartData"
                  [options]="barChartOptions"
                  [type]="'bar'">
                </canvas>
              </div>
            </div>

          </div>
        </div>
      </div>

      <!-- Disclaimer -->
      <app-disclaimer></app-disclaimer>
    </div>
  `,
  styles: [`
    .comparison-container {
      animation: fadeIn 0.4s ease-out;
    }
    
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .tabs-container {
      border-bottom: 2px solid #e2e8f0;
    }

    .slds-sub-tabs {
      list-style-type: none;
      padding: 0;
      margin: 0;
      display: flex;
      gap: 20px;
    }

    .slds-sub-tabs li {
      padding: 12px 16px;
      font-weight: 600;
      color: #64748b;
      cursor: pointer;
      border-bottom: 3px solid transparent;
      transition: all 0.2s ease;
      font-size: 0.95rem;
    }

    .slds-sub-tabs li:hover {
      color: #4f46e5;
    }

    .slds-sub-tabs li.slds-active {
      color: #4f46e5;
      border-bottom-color: #4f46e5;
    }

    .glass-panel {
      background: white;
      border-radius: 16px;
      border: 1px solid #e2e8f0;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.02);
    }

    .form-title {
      font-size: 1.1rem;
      font-weight: 700;
      letter-spacing: -0.5px;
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

    .recommendation-alert {
      border-radius: 12px;
      padding: 16px 20px;
    }

    .new-better {
      background-color: #f0fdf4;
      border: 1px solid #bbf7d0;
      color: #166534;
    }

    .old-better {
      background-color: #eff6ff;
      border: 1px solid #bfdbfe;
      color: #1e40af;
    }

    .equal {
      background-color: #f8fafc;
      border: 1px solid #cbd5e1;
      color: #475569;
    }

    .rec-title {
      font-weight: 700;
      font-size: 1.05rem;
    }

    .rec-text {
      font-size: 0.95rem;
      margin-top: 4px;
      line-height: 1.4;
    }

    .break-even-box {
      background-color: #fffbeb;
      border: 1px solid #fef3c7;
      color: #92400e;
      border-radius: 12px;
      padding: 16px;
      font-size: 0.9rem;
      line-height: 1.5;
    }

    .disclaimer-box {
      border: 1px solid #fca5a5;
      background-color: #fef2f2;
      border-radius: 12px;
      padding: 20px;
    }

    .warning-header {
      font-weight: 700;
      color: #b91c1c;
      font-size: 0.95rem;
    }

    .warning-text {
      color: #991b1b;
      font-size: 0.85rem;
      line-height: 1.4;
    }

    .text-red { color: #dc2626; }
    .text-green { color: #16a34a; }
    .text-blue { color: #2563eb; }

    .chart-box {
      max-width: 500px;
      height: 300px;
      margin: 0 auto;
    }

    .total-row {
      background-color: #f8fafc;
    }

    .final-row {
      background-color: #f1f5f9;
      font-size: 1.05rem;
    }

    .text-highlight {
      color: #4f46e5;
    }
  `]
})
export class TaxComparisonComponent implements OnInit {
  activeTab = 'individual';
  indForm!: FormGroup;
  structForm!: FormGroup;
  corpForm!: FormGroup;
  showCharts = false;

  indCompareResult: any = null;
  structCompareResult: any = null;
  corpCompareResult: any = null;

  // Chart configs
  public barChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom', labels: { font: { family: "'Inter', sans-serif" } } }
    },
    scales: {
      y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } }
    }
  };

  regimeChartData: ChartData<'bar'> = { labels: [], datasets: [] };
  structChartData: ChartData<'bar'> = { labels: [], datasets: [] };
  corpChartData: ChartData<'bar'> = { labels: [], datasets: [] };

  constructor(
    private fb: FormBuilder,
    private taxComparisonService: TaxComparisonService,
    private individualTaxService: IndividualTaxService,
    private businessTaxService: BusinessTaxService
  ) {}

  ngOnInit() {
    this.initForms();
    this.calculateAll();

    this.indForm.valueChanges.subscribe(() => this.calculateIndividualCompare());
    this.structForm.valueChanges.subscribe(() => this.calculateStructureCompare());
    this.corpForm.valueChanges.subscribe(() => this.calculateCorporateCompare());
  }

  initForms() {
    this.indForm = this.fb.group({
      grossSalary: [1200000],
      businessIncome: [0],
      otherIncome: [0],
      section80C: [150000],
      section80D: [25000]
    });

    this.structForm = this.fb.group({
      taxableProfit: [1500000]
    });

    this.corpForm = this.fb.group({
      taxableProfit: [1500000],
      bookProfit: [1800000]
    });
  }

  setTab(tab: string) {
    this.activeTab = tab;
    this.calculateAll();
  }

  calculateAll() {
    if (this.activeTab === 'individual') {
      this.calculateIndividualCompare();
    } else if (this.activeTab === 'business_structure') {
      this.calculateStructureCompare();
    } else if (this.activeTab === 'corporate_regime') {
      this.calculateCorporateCompare();
    }
  }

  calculateIndividualCompare() {
    const val = this.indForm.value;
    const input: IndividualTaxInput = {
      financialYear: '2025-26',
      residentialStatus: 'resident',
      ageCategory: 'below_60',
      taxRegime: 'compare',
      employmentType: 'salaried',
      grossSalary: val.grossSalary || 0,
      pensionIncome: 0,
      businessIncome: val.businessIncome || 0,
      rentalIncome: 0,
      interestIncome: val.otherIncome || 0,
      dividendIncome: 0,
      otherIncome: 0,
      deductionsOldRegime: {
        section80C: val.section80C || 0,
        section80D: val.section80D || 0,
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
      taxPaid: 0
    };

    this.indCompareResult = this.taxComparisonService.compareRegimes(input);

    this.regimeChartData = {
      labels: ['Old Tax Regime', 'New Tax Regime'],
      datasets: [
        {
          label: 'Total Estimated Tax (₹)',
          data: [
            this.indCompareResult.oldResult.grossTaxLiability,
            this.indCompareResult.newResult.grossTaxLiability
          ],
          backgroundColor: ['#ef4444', '#10b981'],
          borderRadius: 8
        }
      ]
    };
    this.showCharts = true;
  }

  calculateStructureCompare() {
    const val = this.structForm.value;
    const profit = val.taxableProfit || 0;

    // Proprietorship calculation using standard individual services
    const propInput: IndividualTaxInput = {
      financialYear: '2025-26',
      residentialStatus: 'resident',
      ageCategory: 'below_60',
      taxRegime: 'new',
      employmentType: 'self_employed',
      grossSalary: 0,
      pensionIncome: 0,
      businessIncome: profit,
      rentalIncome: 0,
      interestIncome: 0,
      dividendIncome: 0,
      otherIncome: 0,
      deductionsOldRegime: { section80C: 0, section80D: 0, section24b: 0, other80Deductions: 0 },
      deductionsNewRegime: { section80CCD2: 0, otherDeductions: 0 },
      specialRateIncome: { longTermCapitalGains: 0, shortTermCapitalGains: 0, otherSpecialIncome: 0 },
      taxPaid: 0
    };
    const propResult = this.individualTaxService.calculateTax(propInput);

    // Firm/LLP calculations
    const firmInput: BusinessTaxInput = {
      entityType: 'partnership_firm',
      financialYear: '2025-26',
      revenue: profit,
      otherIncome: 0,
      operatingExpenses: 0,
      employeeExpenses: 0,
      rent: 0,
      interestExpense: 0,
      depreciation: 0,
      otherExpenses: 0,
      disallowableExpenses: 0,
      eligibleDeductions: 0,
      broughtForwardLoss: 0,
      unabsorbedDepreciation: 0,
      bookProfit: profit,
      companyRegime: 'standard_30',
      taxPaid: 0
    };
    const firmResult = this.businessTaxService.calculateBusinessTax(firmInput);

    // Domestic Company Sec 115BAA
    const corpInput: BusinessTaxInput = {
      entityType: 'domestic_company',
      financialYear: '2025-26',
      revenue: profit,
      otherIncome: 0,
      operatingExpenses: 0,
      employeeExpenses: 0,
      rent: 0,
      interestExpense: 0,
      depreciation: 0,
      otherExpenses: 0,
      disallowableExpenses: 0,
      eligibleDeductions: 0,
      broughtForwardLoss: 0,
      unabsorbedDepreciation: 0,
      bookProfit: profit,
      companyRegime: 'sec_115baa',
      taxPaid: 0
    };
    const corpResult = this.businessTaxService.calculateBusinessTax(corpInput);

    this.structCompareResult = {
      prop: {
        baseTax: propResult.baseTaxOnNormalIncome,
        surcharge: propResult.surcharge.amount,
        cess: propResult.cess,
        total: propResult.grossTaxLiability,
        rate: propResult.effectiveTaxRate
      },
      llp: {
        baseTax: firmResult.baseTax,
        surcharge: firmResult.surcharge.amount,
        cess: firmResult.cess,
        total: firmResult.finalEstimatedTaxLiability,
        rate: firmResult.effectiveTaxRateOnTaxable
      },
      corp: {
        baseTax: corpResult.baseTax,
        surcharge: corpResult.surcharge.amount,
        cess: corpResult.cess,
        total: corpResult.finalEstimatedTaxLiability,
        rate: corpResult.effectiveTaxRateOnTaxable
      }
    };

    this.structChartData = {
      labels: ['Proprietorship', 'Partnership / LLP', 'Sec 115BAA Company'],
      datasets: [
        {
          label: 'Total Estimated Tax (₹)',
          data: [
            this.structCompareResult.prop.total,
            this.structCompareResult.llp.total,
            this.structCompareResult.corp.total
          ],
          backgroundColor: ['#6366f1', '#f59e0b', '#10b981'],
          borderRadius: 8
        }
      ]
    };
    this.showCharts = true;
  }

  calculateCorporateCompare() {
    const val = this.corpForm.value;
    const profit = val.taxableProfit || 0;
    const bookProfit = val.bookProfit || profit;

    // Regular Company standard rate
    const regInput: BusinessTaxInput = {
      entityType: 'domestic_company',
      financialYear: '2025-26',
      revenue: profit,
      otherIncome: 0,
      operatingExpenses: 0,
      employeeExpenses: 0,
      rent: 0,
      interestExpense: 0,
      depreciation: 0,
      otherExpenses: 0,
      disallowableExpenses: 0,
      eligibleDeductions: 0,
      broughtForwardLoss: 0,
      unabsorbedDepreciation: 0,
      bookProfit: bookProfit,
      companyRegime: 'turnover_25', // Assuming <=400Cr turnover
      taxPaid: 0
    };
    const regResult = this.businessTaxService.calculateBusinessTax(regInput);

    // Section 115BAA company
    const conInput: BusinessTaxInput = {
      entityType: 'domestic_company',
      financialYear: '2025-26',
      revenue: profit,
      otherIncome: 0,
      operatingExpenses: 0,
      employeeExpenses: 0,
      rent: 0,
      interestExpense: 0,
      depreciation: 0,
      otherExpenses: 0,
      disallowableExpenses: 0,
      eligibleDeductions: 0,
      broughtForwardLoss: 0,
      unabsorbedDepreciation: 0,
      bookProfit: bookProfit,
      companyRegime: 'sec_115baa',
      taxPaid: 0
    };
    const conResult = this.businessTaxService.calculateBusinessTax(conInput);

    this.corpCompareResult = {
      reg: {
        baseTax: regResult.baseTax,
        surcharge: regResult.surcharge.amount,
        surchargeRate: regResult.surcharge.rate,
        cess: regResult.cess,
        normalTotal: regResult.normalTaxLiability,
        mat: regResult.matOrAmtLiability,
        final: regResult.finalEstimatedTaxLiability
      },
      con: {
        baseTax: conResult.baseTax,
        surcharge: conResult.surcharge.amount,
        cess: conResult.cess,
        normalTotal: conResult.normalTaxLiability,
        final: conResult.finalEstimatedTaxLiability
      }
    };

    this.corpChartData = {
      labels: ['Regular Company (MAT comparative)', 'Sec 115BAA Concessional'],
      datasets: [
        {
          label: 'Total Corporate Tax (₹)',
          data: [
            this.corpCompareResult.reg.final,
            this.corpCompareResult.con.final
          ],
          backgroundColor: ['#f59e0b', '#10b981'],
          borderRadius: 8
        }
      ]
    };
    this.showCharts = true;
  }
}
