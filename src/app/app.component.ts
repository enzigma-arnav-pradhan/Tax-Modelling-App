import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaxInputComponent } from './components/tax-input/tax-input.component';
import { TaxSummaryComponent } from './components/tax-summary/tax-summary.component';
import { TaxChartsComponent } from './components/tax-charts/tax-charts.component';
import { TaxCalculatorService } from './services/tax-calculator.service';
import { IncomeDetails, TaxResult } from './models/tax-data.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, TaxInputComponent, TaxSummaryComponent, TaxChartsComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'Tax Modelling App';
  
  taxResult: TaxResult | null = null;

  constructor(private taxService: TaxCalculatorService) {}

  onCompute(income: IncomeDetails) {
    this.taxResult = this.taxService.calculateTax(income);
  }
}
