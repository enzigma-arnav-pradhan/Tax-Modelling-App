import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration, ChartData } from 'chart.js';
import { TaxResult } from '../../models/tax-data.model';

@Component({
  selector: 'app-tax-charts',
  standalone: true,
  imports: [CommonModule, NgChartsModule],
  template: `
    <div class="glass-panel slds-p-around_large slds-m-bottom_x-large" *ngIf="regime">
      <div class="slds-text-heading_medium slds-m-bottom_large slds-text-align_center title-gradient">Income Distribution</div>
      
      <div class="chart-container">
        <canvas baseChart 
          [data]="doughnutChartData" 
          [options]="doughnutChartOptions" 
          [type]="'doughnut'">
        </canvas>
      </div>
    </div>
  `,
  styles: [`
    .glass-panel {
      background: rgba(255, 255, 255, 0.7);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-radius: 16px;
      border: 1px solid rgba(255, 255, 255, 0.4);
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
    }
    
    .title-gradient {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      font-weight: 700;
    }

    .chart-container {
      display: flex;
      justify-content: center;
      max-width: 500px;
      margin: 0 auto;
    }
  `]
})
export class TaxChartsComponent implements OnChanges {
  @Input() regime: TaxResult | null = null;

  public doughnutChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          font: {
            family: "'Inter', sans-serif",
            size: 14,
            weight: '600'
          },
          color: '#4a5568'
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleFont: { size: 14, family: "'Inter', sans-serif" },
        bodyFont: { size: 14, family: "'Inter', sans-serif" },
        padding: 12,
        cornerRadius: 8
      }
    },
    cutout: '65%'
  };

  public doughnutChartData: ChartData<'doughnut'> = {
    labels: ['Net Take-home Income', 'Standard Deduction', 'Tax Liability'],
    datasets: [
      { 
        data: [0, 0, 0], 
        backgroundColor: ['#4bca81', '#667eea', '#e53e3e'],
        borderWidth: 0,
        hoverOffset: 10
      }
    ]
  };

  ngOnChanges(): void {
    if (this.regime) {
      const netIncome = this.regime.grossIncome - this.regime.standardDeduction - this.regime.totalTaxLiability;
      
      this.doughnutChartData = {
        labels: ['Net Take-home Income', 'Standard Deduction', 'Tax Liability'],
        datasets: [
          { 
            data: [
              Math.max(0, netIncome), 
              this.regime.standardDeduction, 
              this.regime.totalTaxLiability
            ], 
            backgroundColor: ['#4bca81', '#667eea', '#e53e3e'],
            borderWidth: 0,
            hoverOffset: 10
          }
        ]
      };
    }
  }
}
