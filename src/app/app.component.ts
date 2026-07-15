import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { IndividualTaxComponent } from './features/individual-tax/individual-tax.component';
import { BusinessTaxComponent } from './features/business-tax/business-tax.component';
import { TaxComparisonComponent } from './features/tax-comparison/tax-comparison.component';
import { MethodologyComponent } from './features/methodology/methodology.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    DashboardComponent,
    IndividualTaxComponent,
    BusinessTaxComponent,
    TaxComparisonComponent,
    MethodologyComponent
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'India Tax Modelling App';
  activeView: string = 'dashboard'; // Default view

  setView(view: string) {
    this.activeView = view;
  }
}
