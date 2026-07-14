import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';
import { TaxResult } from '../../models/tax-data.model';

@Component({
  selector: 'app-tax-charts',
  standalone: true,
  imports: [CommonModule, NgChartsModule],
  template: `
    <div class="slds-grid slds-gutters slds-wrap slds-m-top_large" *ngIf="oldRegime && newRegime">
      <div class="slds-col slds-size_1-of-1 slds-medium-size_1-of-2 slds-m-bottom_medium">
        <div class="slds-box slds-theme_default">
          <div class="slds-text-heading_small slds-m-bottom_medium slds-text-align_center">Tax Liability Comparison</div>
          <div style="display: block;">
            <canvas baseChart 
              [data]="barChartData" 
              [options]="barChartOptions" 
              [type]="'bar'">
            </canvas>
          </div>
        </div>
      </div>
      
      <div class="slds-col slds-size_1-of-1 slds-medium-size_1-of-2 slds-m-bottom_medium">
        <div class="slds-box slds-theme_default">
          <div class="slds-text-heading_small slds-m-bottom_medium slds-text-align_center">Income Breakdown (Beneficial Regime)</div>
          <div style="display: block;">
            <canvas baseChart 
              [data]="doughnutChartData" 
              [options]="doughnutChartOptions" 
              [type]="'doughnut'">
            </canvas>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class TaxChartsComponent implements OnChanges {
  @Input() oldRegime: TaxResult | null = null;
  @Input() newRegime: TaxResult | null = null;

  public barChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    plugins: {
      legend: {
        display: true,
      }
    }
  };
  public barChartData: ChartData<'bar'> = {
    labels: ['Old Regime', 'New Regime'],
    datasets: [
      { data: [0, 0], label: 'Total Tax Liability', backgroundColor: ['#0070d2', '#4bca81'] }
    ]
  };

  public doughnutChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom',
      }
    }
  };
  public doughnutChartData: ChartData<'doughnut'> = {
    labels: ['Taxable Income', 'Deductions', 'Tax Liability'],
    datasets: [
      { data: [0, 0, 0], backgroundColor: ['#ffb75d', '#0070d2', '#d93e3e'] }
    ]
  };

  ngOnChanges(): void {
    if (this.oldRegime && this.newRegime) {
      this.barChartData = {
        labels: ['Old Regime', 'New Regime'],
        datasets: [
          { data: [this.oldRegime.totalTaxLiability, this.newRegime.totalTaxLiability], label: 'Total Tax Liability', backgroundColor: ['#0070d2', '#4bca81'] }
        ]
      };

      const beneficialRegime = this.oldRegime.totalTaxLiability <= this.newRegime.totalTaxLiability ? this.oldRegime : this.newRegime;
      
      this.doughnutChartData = {
        labels: ['Net Income (After Tax)', 'Deductions', 'Tax Liability'],
        datasets: [
          { 
            data: [
              beneficialRegime.grossIncome - beneficialRegime.totalDeductionsAllowed - beneficialRegime.totalTaxLiability, 
              beneficialRegime.totalDeductionsAllowed, 
              beneficialRegime.totalTaxLiability
            ], 
            backgroundColor: ['#4bca81', '#0070d2', '#d93e3e'] 
          }
        ]
      };
    }
  }
}
