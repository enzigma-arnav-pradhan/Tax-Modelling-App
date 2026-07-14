import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaxInputComponent } from './components/tax-input/tax-input.component';
import { TaxComparisonComponent } from './components/tax-comparison/tax-comparison.component';
import { TaxChartsComponent } from './components/tax-charts/tax-charts.component';
import { TaxCalculatorService } from './services/tax-calculator.service';
import { IncomeDetails, Deductions, TaxResult } from './models/tax-data.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, TaxInputComponent, TaxComparisonComponent, TaxChartsComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'Tax Modelling App';
  
  oldRegimeResult: TaxResult | null = null;
  newRegimeResult: TaxResult | null = null;

  constructor(private taxService: TaxCalculatorService) {}

  onCompute(data: {income: IncomeDetails, deductions: Deductions, fy: string}) {
    const results = this.taxService.calculateTax(data.income, data.deductions, data.fy);
    this.oldRegimeResult = results.oldRegime;
    this.newRegimeResult = results.newRegime;
  }
}
