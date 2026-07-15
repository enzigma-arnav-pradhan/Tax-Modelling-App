import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DisclaimerComponent } from '../../shared/components/disclaimer/disclaimer.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, DisclaimerComponent],
  template: `
    <div class="dashboard-container slds-p-around_large">
      <!-- Title Hero -->
      <div class="hero-card slds-p-around_xx-large slds-m-bottom_xx-large">
        <div class="hero-content">
          <h1 class="hero-title">India Tax Modelling App</h1>
          <p class="hero-subtitle">
            An advanced tool to estimate, compare, and analyze Indian income tax liabilities for 
            individuals, sole proprietors, firms, LLPs, and domestic companies.
          </p>
          <div class="year-badge slds-m-top_medium">
            <span class="badge-label">Active Period</span>
            <div class="badge-values">
              <div>Financial Year: <strong>2025–26</strong></div>
              <div>Assessment Year: <strong>2026–27</strong></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Links Grid -->
      <div class="slds-grid slds-gutters slds-wrap slds-m-bottom_xx-large">
        <!-- Individual Card -->
        <div class="slds-col slds-size_1-of-1 slds-medium-size_1-of-2 slds-m-bottom_large">
          <div class="nav-card individual-theme" (click)="navigateTo('individual')">
            <div class="card-icon">👤</div>
            <div class="card-body">
              <h2 class="card-title">Individual Tax Calculator</h2>
              <p class="card-desc">
                Calculate income tax for salaried employees, pensioners, self-employed professionals, and sole proprietors. 
                Compare Old and New regimes side-by-side.
              </p>
              <div class="card-action">Launch Calculator &rarr;</div>
            </div>
          </div>
        </div>

        <!-- Business Card -->
        <div class="slds-col slds-size_1-of-1 slds-medium-size_1-of-2 slds-m-bottom_large">
          <div class="nav-card business-theme" (click)="navigateTo('business')">
            <div class="card-icon">💼</div>
            <div class="card-body">
              <h2 class="card-title">Business Tax Calculator</h2>
              <p class="card-desc">
                Estimate tax liabilities for Partnership Firms, Limited Liability Partnerships (LLPs), and Domestic Companies 
                under standard rules and MAT/AMT provisions.
              </p>
              <div class="card-action">Launch Calculator &rarr;</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Overview Info Panel -->
      <div class="glass-panel slds-p-around_large slds-m-bottom_large">
        <h3 class="slds-text-heading_medium slds-m-bottom_small title-gradient">Key Highlights for AY 2026–27</h3>
        <ul class="highlight-list">
          <li>
            <strong>New Tax Slabs (Sec 115BAC):</strong> The income slabs under the New Regime have been updated, featuring 
            a ₹4,00,000 standard interval with rates from 0% to 30%.
          </li>
          <li>
            <strong>Rebate Section 87A:</strong> Full rebate up to ₹60,000 for resident individuals with taxable normal income up to ₹12,00,000 (New Regime).
          </li>
          <li>
            <strong>Increased Standard Deduction:</strong> A standard deduction of ₹75,000 is available for salaried employees and pensioners under the New Regime.
          </li>
          <li>
            <strong>Corporate Surcharges:</strong> Domestic companies opting for Section 115BAA/BAB are subject to a flat 10% surcharge with exemption from MAT.
          </li>
        </ul>
      </div>

      <!-- Notice Alert -->
      <div class="info-alert slds-m-bottom_large">
        <span class="alert-icon">ℹ️</span>
        <div class="alert-body">
          Special-rate income (like capital gains), exemptions, brought-forward losses, and entity-specific conditions 
          are calculated separately and can significantly change the final tax liability.
        </div>
      </div>

      <!-- Disclaimer -->
      <app-disclaimer></app-disclaimer>
    </div>
  `,
  styles: [`
    .dashboard-container {
      animation: fadeIn 0.4s ease-out;
    }
    
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .hero-card {
      background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
      border-radius: 20px;
      color: white;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
      position: relative;
      overflow: hidden;
    }

    .hero-card::after {
      content: '';
      position: absolute;
      top: -30%;
      right: -10%;
      width: 400px;
      height: 400px;
      background: radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, rgba(99, 102, 241, 0) 70%);
      border-radius: 50%;
    }

    .hero-title {
      font-size: 2.8rem;
      font-weight: 800;
      letter-spacing: -1px;
      line-height: 1.1;
      background: linear-gradient(to right, #ffffff, #cbd5e1);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .hero-subtitle {
      font-size: 1.25rem;
      margin-top: 12px;
      color: #94a3b8;
      max-width: 800px;
      line-height: 1.5;
    }

    .year-badge {
      display: inline-flex;
      align-items: center;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 12px;
      padding: 10px 16px;
      gap: 16px;
    }

    .badge-label {
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #6366f1;
      font-weight: 700;
      border-right: 1px solid rgba(255, 255, 255, 0.1);
      padding-right: 16px;
    }

    .badge-values {
      font-size: 0.9rem;
      color: #e2e8f0;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .nav-card {
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 20px;
      padding: 32px;
      display: flex;
      gap: 24px;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      height: 100%;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.02);
    }

    .nav-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 12px 20px rgba(0, 0, 0, 0.08);
      border-color: #6366f1;
    }

    .card-icon {
      font-size: 3rem;
      line-height: 1;
    }

    .card-title {
      font-size: 1.5rem;
      font-weight: 700;
      color: #1e293b;
    }

    .card-desc {
      color: #64748b;
      margin-top: 8px;
      line-height: 1.5;
      font-size: 0.95rem;
    }

    .card-action {
      margin-top: 16px;
      font-weight: 600;
      color: #6366f1;
      font-size: 0.9rem;
    }

    .glass-panel {
      background: rgba(255, 255, 255, 0.7);
      backdrop-filter: blur(10px);
      border-radius: 16px;
      border: 1px solid #e2e8f0;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.02);
    }

    .title-gradient {
      background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      font-weight: 700;
      margin-bottom: 16px;
    }

    .highlight-list {
      list-style-type: none;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .highlight-list li {
      font-size: 0.95rem;
      color: #334155;
      line-height: 1.5;
      padding-left: 20px;
      position: relative;
    }

    .highlight-list li::before {
      content: "•";
      position: absolute;
      left: 0;
      color: #6366f1;
      font-weight: bold;
      font-size: 1.2rem;
      line-height: 1;
    }

    .info-alert {
      display: flex;
      align-items: center;
      background-color: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 16px 20px;
      gap: 16px;
    }

    .alert-icon {
      font-size: 1.3rem;
    }

    .alert-body {
      font-size: 0.9rem;
      color: #475569;
      line-height: 1.4;
    }
  `]
})
export class DashboardComponent {
  @Output() viewChange = new EventEmitter<string>();

  navigateTo(view: string) {
    this.viewChange.emit(view);
  }
}
