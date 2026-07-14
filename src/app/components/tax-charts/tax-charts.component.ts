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
    <div *ngIf="regime" class="slds-grid slds-gutters slds-wrap">
      
      <!-- Slab Breakdown Bar Chart (Only for Individuals) -->
      <div class="slds-col slds-size_1-of-1 slds-m-bottom_x-large"
           [ngClass]="{'slds-large-size_1-of-2': regime.taxpayerType === 'individual', 'slds-hide': regime.taxpayerType !== 'individual'}">
        <div class="glass-panel slds-p-around_large" style="height: 100%;">
          <div class="slds-text-heading_medium slds-m-bottom_large title-gradient">Tax by Income Slab</div>
          <p class="slds-m-bottom_medium text-muted">A progressive breakdown of the tax you are paying in each slab bracket.</p>
          <div class="chart-container">
            <canvas baseChart 
              [data]="barChartData" 
              [options]="barChartOptions" 
              [type]="'bar'">
            </canvas>
          </div>
        </div>
      </div>

      <!-- Overall Income Distribution Doughnut Chart -->
      <div class="slds-col slds-size_1-of-1 slds-m-bottom_x-large"
           [ngClass]="{'slds-large-size_1-of-2': regime.taxpayerType === 'individual', 'slds-large-size_1-of-1': regime.taxpayerType !== 'individual'}">
        <div class="glass-panel slds-p-around_large" style="height: 100%;">
          <div class="slds-text-heading_medium slds-m-bottom_large title-gradient">Overall Income Distribution</div>
          <p class="slds-m-bottom_medium text-muted">Comparison of net take-home income vs standard deductions and total taxes paid.</p>
          <div class="chart-container doughnut-container">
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
  styles: [`
    .glass-panel {
      background: rgba(255, 255, 255, 0.75);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-radius: 16px;
      border: 1px solid rgba(255, 255, 255, 0.4);
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
      display: flex;
      flex-direction: column;
    }
    
    .title-gradient {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      font-weight: 700;
    }

    .text-muted {
      color: #718096;
      font-size: 0.95rem;
    }

    .chart-container {
      flex: 1;
      position: relative;
      min-height: 300px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .doughnut-container {
      max-width: 350px;
      margin: 0 auto;
    }
  `]
})
export class TaxChartsComponent implements OnChanges {
  @Input() regime: TaxResult | null = null;

  public doughnutChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom', labels: { font: { family: "'Inter', sans-serif" } } },
      tooltip: { padding: 12, cornerRadius: 8 }
    },
    cutout: '65%'
  };

  public barChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { padding: 12, cornerRadius: 8 }
    },
    scales: {
      y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } },
      x: { grid: { display: false } }
    }
  };

  public doughnutChartData: ChartData<'doughnut'> = { labels: [], datasets: [] };
  public barChartData: ChartData<'bar'> = { labels: [], datasets: [] };

  ngOnChanges(): void {
    if (this.regime) {
      // Setup Doughnut Chart
      const netIncome = this.regime.grossIncome - this.regime.standardDeduction - this.regime.totalTaxLiability;
      this.doughnutChartData = {
        labels: ['Net Take-home Income', 'Standard Deduction', 'Total Tax Paid'],
        datasets: [{ 
          data: [Math.max(0, netIncome), this.regime.standardDeduction, this.regime.totalTaxLiability], 
          backgroundColor: ['#4bca81', '#667eea', '#e53e3e'],
          borderWidth: 0,
          hoverOffset: 5
        }]
      };

      // Setup Bar Chart (progressive slab breakdown, only if Individual)
      if (this.regime.taxpayerType === 'individual' && this.regime.slabBreakdown) {
        this.barChartData = {
          labels: this.regime.slabBreakdown.map(s => s.label),
          datasets: [{
            label: 'Tax Amount (₹)',
            data: this.regime.slabBreakdown.map(s => s.amount),
            backgroundColor: 'rgba(102, 126, 234, 0.8)',
            borderColor: 'rgba(118, 75, 162, 1)',
            borderWidth: 1,
            borderRadius: 6
          }]
        };
      }
    }
  }
}
