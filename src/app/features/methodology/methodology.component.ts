import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-methodology',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="methodology-container slds-p-around_large">
      <div class="glass-panel slds-p-around_xx-large slds-m-bottom_large">
        <h1 class="slds-text-heading_large slds-m-bottom_medium title-gradient">Tax Methodology & Official Sources</h1>
        <p class="slds-text-body_regular slds-m-bottom_large subtitle-text">
          The India Tax Modelling App estimates tax liability based strictly on tax regulations for 
          <strong>Financial Year 2025–26 (Assessment Year 2026–27)</strong>, as introduced in the Union Budget 
          of India.
        </p>

        <!-- Slabs table or explanation summary -->
        <h2 class="section-title slds-m-bottom_small">Calculation Methodology</h2>
        <p class="slds-text-body_regular slds-m-bottom_medium paragraph-text">
          Taxes are computed locally inside the browser. Progressive taxes are evaluated by partitioning taxable income 
          slab-by-slab, applying the matching rate, and summing up the segment liabilities. Deductions (such as the standard 
          deduction of ₹75,000 under the new regime and ₹50,000 under the old regime) are automatically restricted to the 
          amount of eligible income.
        </p>
        
        <div class="slds-box alert-box slds-m-bottom_large">
          <strong>Review Information:</strong> Rules last reviewed and updated for AY 2026–27 on <strong>July 15, 2026</strong>.
        </div>

        <h2 class="section-title slds-m-bottom_small">Primary Official References</h2>
        <div class="slds-grid slds-gutters slds-wrap slds-m-bottom_large">
          <div class="slds-col slds-size_1-of-1 slds-medium-size_1-of-2 slds-m-bottom_medium" *ngFor="let ref of references">
            <div class="reference-card">
              <span class="ref-icon">🔗</span>
              <div class="ref-details">
                <h3 class="ref-title">{{ ref.title }}</h3>
                <p class="ref-entity">Entity: <strong>{{ ref.entity }}</strong> | AY: {{ ref.ay }}</p>
                <a [href]="ref.url" target="_blank" rel="noopener noreferrer" class="ref-link">Open Official Source &rarr;</a>
              </div>
            </div>
          </div>
        </div>

        <!-- Disclaimer Box -->
        <div class="slds-box disclaimer-box">
          <h3 class="disclaimer-title">⚠️ Legal & Professional Disclaimer</h3>
          <p class="disclaimer-text">
            This calculator provides estimates based on the information entered and selected provisions for FY 2025–26 / AY 2026–27. 
            It does not constitute tax, accounting or legal advice. Actual liability may differ because of special-rate income, 
            exemptions, deductions, brought-forward losses, residential status, tax treaties, entity eligibility conditions, 
            tax audits, rounding rules and subsequent legal changes. Consult a qualified Chartered Accountant or tax professional 
            before filing a return or making a financial decision.
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .methodology-container {
      animation: fadeIn 0.4s ease-out;
    }
    
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .glass-panel {
      background: white;
      border-radius: 20px;
      border: 1px solid #e2e8f0;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.02);
    }

    .title-gradient {
      background: linear-gradient(135deg, #1e293b 0%, #475569 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      font-weight: 800;
    }

    .subtitle-text {
      color: #64748b;
      font-size: 1.1rem;
      line-height: 1.6;
    }

    .section-title {
      font-size: 1.4rem;
      font-weight: 700;
      color: #1e293b;
      border-bottom: 2px solid #f1f5f9;
      padding-bottom: 8px;
    }

    .paragraph-text {
      color: #334155;
      line-height: 1.6;
    }

    .alert-box {
      background-color: #f0fdf4;
      border: 1px solid #bbf7d0;
      color: #166534;
      border-radius: 8px;
      padding: 12px 16px;
    }

    .reference-card {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 20px;
      display: flex;
      gap: 16px;
      height: 100%;
      transition: border-color 0.2s ease;
    }

    .reference-card:hover {
      border-color: #6366f1;
    }

    .ref-icon {
      font-size: 1.5rem;
    }

    .ref-title {
      font-size: 1rem;
      font-weight: 700;
      color: #1e293b;
    }

    .ref-entity {
      font-size: 0.85rem;
      color: #64748b;
      margin-top: 4px;
    }

    .ref-link {
      display: inline-block;
      margin-top: 10px;
      font-size: 0.85rem;
      color: #6366f1;
      font-weight: 600;
      text-decoration: none;
    }

    .ref-link:hover {
      text-decoration: underline;
    }

    .disclaimer-box {
      border: 1px solid #fed7d7;
      background-color: #fff5f5;
      border-radius: 12px;
      padding: 24px;
    }

    .disclaimer-title {
      font-weight: 700;
      color: #c53030;
      font-size: 1.1rem;
      margin-bottom: 8px;
    }

    .disclaimer-text {
      color: #9b2c2c;
      font-size: 0.9rem;
      line-height: 1.6;
    }
  `]
})
export class MethodologyComponent {
  references = [
    {
      title: 'Income Tax Department — Salaried Individuals for AY 2026–27',
      entity: 'Salaried Individuals',
      ay: '2026–27',
      url: 'https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1'
    },
    {
      title: 'Income Tax Department — Individuals with Business/Professional Income for AY 2026–27',
      entity: 'Individual Business/Profession',
      ay: '2026–27',
      url: 'https://www.incometax.gov.in/iec/foportal/help/individual-business-profession'
    },
    {
      title: 'Income Tax Department — Partnership Firm and LLP for AY 2026–27',
      entity: 'Partnership & LLP',
      ay: '2026–27',
      url: 'https://www.incometax.gov.in/iec/foportal/help/partnership-firm-llp'
    },
    {
      title: 'Income Tax Department — Domestic Company for AY 2026–27',
      entity: 'Domestic Company',
      ay: '2026–27',
      url: 'https://www.incometax.gov.in/iec/foportal/help/company/return-applicable'
    },
    {
      title: 'Government of India, Union Budget 2025–26, Budget Speech Source Document',
      entity: 'Union Budget speech and announcements',
      ay: '2026–27',
      url: 'https://www.indiabudget.gov.in/doc/bspeech/bs2025_26.pdf'
    }
  ];
}
